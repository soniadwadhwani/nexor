package com.nexor.app;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/** Turns every error into the same JSON shape: { "message": "...", "errors": { "field": "..." } }. */
@RestControllerAdvice
public class ApiExceptionHandler {

    public record ErrorBody(String message, Map<String, String> errors) {}

    /** A form failed validation: report the first problem for each field. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorBody> invalid(MethodArgumentNotValidException e) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fe : e.getBindingResult().getFieldErrors()) {
            String field = "adult".equals(fe.getField()) ? "dob" : fe.getField(); // the age rule belongs to the dob field
            errors.putIfAbsent(field, fe.getDefaultMessage());
        }
        return ResponseEntity.badRequest().body(new ErrorBody("Please fix the highlighted fields.", errors));
    }

    /** Errors thrown on purpose by the controllers (wrong password, missing API key ...). */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorBody> status(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(new ErrorBody(e.getReason(), Map.of()));
    }

    /** Broken or missing JSON, or a field with the wrong type (for example a date written as text). */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorBody> unreadable(HttpMessageNotReadableException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorBody("The request could not be read. Check the values and try again.", Map.of()));
    }
}
