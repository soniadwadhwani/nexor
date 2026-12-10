package com.nexor.app;

import com.nexor.app.Requests.AccountRequest;
import com.nexor.app.Requests.ContactRequest;
import com.nexor.app.Requests.InvestmentRequest;
import com.nexor.app.Requests.LoanRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Receives the contact, loan, investment and account forms.
 * Each request is validated, emailed to the staff inbox (see MailService) and answered with a reference ID.
 * Nothing is stored.
 */
@RestController
@RequestMapping("/api")
public class SubmissionController {

    private final MailService mail;
    private final ObjectMapper json;

    public SubmissionController(MailService mail, ObjectMapper json) {
        this.mail = mail;
        this.json = json;
    }

    @PostMapping("/contact")
    public Receipt contact(@Valid @RequestBody ContactRequest r) {
        return submit("New contact message", r, "Thanks, " + firstName(r.fullName()) + ". We will reply within 1 business day.", null);
    }

    @PostMapping("/enquiries/loan")
    public Receipt loan(@Valid @RequestBody LoanRequest r) {
        return submit("New loan enquiry", r, "Thanks, " + firstName(r.fullName()) + ". An advisor will call you about your " + r.loanType().toLowerCase() + " loan enquiry.",
                "Indicative interest range: 8.5% to 16% a year. This is not an approval.");
    }

    @PostMapping("/enquiries/investment")
    public Receipt investment(@Valid @RequestBody InvestmentRequest r) {
        return submit("New investment enquiry", r, "Thanks, " + firstName(r.fullName()) + ". An advisor will review your enquiry before anything is suggested.",
                "Indicative risk category: " + riskCategory(r) + ". This is not a recommendation until an advisor reviews it.");
    }

    @PostMapping("/applications/account")
    public Receipt account(@Valid @RequestBody AccountRequest r) {
        return submit("New account application", r, "Thanks, " + firstName(r.fullName()) + ". We have received your application.",
                "This does not open an account yet. An advisor will contact you to continue.");
    }

    /** Adds up the two questionnaire answers (1-3 each) and the time horizon (1-3). */
    private static String riskCategory(InvestmentRequest r) {
        int horizonPoints = switch (r.horizon()) {
            case "1–3 years" -> 1;
            case "3–5 years" -> 2;
            default -> 3;
        };
        int score = Integer.parseInt(r.riskReaction()) + Integer.parseInt(r.riskGoal()) + horizonPoints;
        return score <= 4 ? "Conservative" : score <= 6 ? "Moderate" : "Aggressive";
    }

    /** Creates the reference ID (not stored anywhere), emails the submission to staff, and builds the reply. */
    private Receipt submit(String subject, Record form, String message, String detail) {
        String id = "NX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        @SuppressWarnings("unchecked")
        Map<String, Object> fields = json.convertValue(form, Map.class); // the form as an ordered field -> value map
        fields.computeIfPresent("pan", (name, pan) -> maskPan(pan.toString())); // staff never receive the full PAN
        mail.sendToStaff(subject, id, fields);
        return new Receipt(id, message, detail);
    }

    private static String maskPan(String pan) {
        return pan.substring(0, 2) + "••••••" + pan.substring(pan.length() - 2);
    }

    private static String firstName(String fullName) {
        return fullName.trim().split("\\s+")[0];
    }
}
