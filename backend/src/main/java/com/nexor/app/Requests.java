package com.nexor.app;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * Request bodies for every form. The rules are the same ones the React app checks in
 * utils/validators.js: the browser gives quick feedback, but the server never trusts the browser.
 */
public final class Requests {
    private Requests() {}

    // Patterns and messages are shared, so each rule is written only once.
    static final String NAME = "^[A-Za-z][A-Za-z '’-]{1,59}$";
    static final String EMAIL = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
    static final String MOBILE = "^(\\+91)?[6-9][0-9]{9}$";
    static final String PAN = "^[A-Z]{5}[0-9]{4}[A-Z]$";
    static final String PIN = "^[1-9][0-9]{5}$";
    static final String CITY = "^[A-Za-z][A-Za-z .'-]{1,49}$";

    static final String NAME_MSG = "Enter 2 to 60 letters; spaces, apostrophes and hyphens are fine.";
    static final String EMAIL_MSG = "Enter an email address in the form name@example.com.";
    static final String MOBILE_MSG = "Enter a 10-digit Indian mobile number, for example 98765 43210.";
    static final String PAN_MSG = "Enter PAN as 5 letters, 4 digits, 1 letter, for example ABCDE1234F.";
    static final String AMOUNT_MSG = "Enter an amount between ₹10,000 and ₹5,00,00,000.";
    static final String CHOOSE = "Choose an option.";
    static final String REQUIRED = "Please fill in this field.";
    static final String TICK = "Tick this box to continue.";

    public record ContactRequest(
            @NotBlank(message = "Please enter your full name.") @Pattern(regexp = NAME, message = NAME_MSG) String fullName,
            @NotBlank(message = EMAIL_MSG) @Pattern(regexp = EMAIL, message = EMAIL_MSG) String email,
            @NotBlank(message = MOBILE_MSG) @Pattern(regexp = MOBILE, message = MOBILE_MSG) String mobile,
            @NotBlank(message = "Choose a topic so we can route your message.") String topic,
            @NotBlank(message = "Tell us a little more (at least 10 characters).")
            @Size(min = 10, max = 500, message = "Tell us a little more (10 to 500 characters).") String message,
            @AssertTrue(message = "Tick this box so we can respond to you.") boolean consent) {}

    public record LoanRequest(
            @Size(max = 90) String provider, @Size(max = 90) String product,
            @NotBlank(message = "Please enter your full name.") @Pattern(regexp = NAME, message = NAME_MSG) String fullName,
            @NotBlank(message = MOBILE_MSG) @Pattern(regexp = MOBILE, message = MOBILE_MSG) String mobile,
            @NotBlank(message = CHOOSE) String loanType,
            @NotNull(message = AMOUNT_MSG) @Min(value = 10000, message = AMOUNT_MSG) @Max(value = 50000000, message = AMOUNT_MSG) Long amount,
            @NotBlank(message = CHOOSE) String tenure,
            @NotBlank(message = CHOOSE) String incomeRange,
            @NotBlank(message = CHOOSE) String employment,
            @NotBlank(message = REQUIRED) @Pattern(regexp = CITY, message = "Enter a valid city name.") String city,
            @NotBlank(message = CHOOSE) String contactTime,
            @Size(max = 300, message = "Keep notes under 300 characters.") String notes, // optional
            @AssertTrue(message = "Tick this box so we can respond to you.") boolean consent) {}

    public record InvestmentRequest(
            @Size(max = 90) String provider, @Size(max = 90) String product,
            @NotBlank(message = "Please enter your full name.") @Pattern(regexp = NAME, message = NAME_MSG) String fullName,
            @NotBlank(message = MOBILE_MSG) @Pattern(regexp = MOBILE, message = MOBILE_MSG) String mobile,
            @NotBlank(message = CHOOSE) String goal,
            @NotNull(message = AMOUNT_MSG) @Min(value = 10000, message = AMOUNT_MSG) @Max(value = 50000000, message = AMOUNT_MSG) Long amount,
            @Min(value = 500, message = "Enter at least ₹500 a month.") @Max(value = 5000000, message = "Enter at most ₹50,00,000 a month.") Long monthly, // optional
            @NotBlank(message = CHOOSE) String horizon,
            @NotBlank(message = CHOOSE) String experience,
            @NotBlank(message = CHOOSE) String contactTime,
            @NotBlank(message = CHOOSE) @Pattern(regexp = "^[123]$", message = CHOOSE) String riskReaction,
            @NotBlank(message = CHOOSE) @Pattern(regexp = "^[123]$", message = CHOOSE) String riskGoal,
            @AssertTrue(message = "Tick this box so we can respond to you.") boolean consent,
            @AssertTrue(message = "Tick this box to confirm you understand the risk.") boolean riskAck) {}

    public record AccountRequest(
            @Size(max = 90) String provider, @Size(max = 90) String product,
            @NotBlank(message = CHOOSE) String accountType,
            @NotBlank(message = CHOOSE) String purpose,
            @NotBlank(message = "Please enter your full name.") @Pattern(regexp = NAME, message = NAME_MSG) String fullName,
            @NotNull(message = REQUIRED) @Past(message = "Enter a valid date of birth.") LocalDate dob,
            @NotBlank(message = MOBILE_MSG) @Pattern(regexp = MOBILE, message = MOBILE_MSG) String mobile,
            @NotBlank(message = EMAIL_MSG) @Pattern(regexp = EMAIL, message = EMAIL_MSG) String email,
            @NotBlank(message = REQUIRED) @Size(max = 200, message = "Keep the address under 200 characters.") String address,
            @NotBlank(message = REQUIRED) @Pattern(regexp = CITY, message = "Enter a valid city name.") String city,
            @NotBlank(message = "Enter a 6-digit PIN code.") @Pattern(regexp = PIN, message = "Enter a 6-digit PIN code.") String pin,
            @NotBlank(message = PAN_MSG) @Pattern(regexp = PAN, message = PAN_MSG) String pan,
            @NotBlank(message = CHOOSE) String occupation,
            @NotBlank(message = CHOOSE) String incomeRange,
            @NotBlank(message = CHOOSE) String sourceOfFunds,
            @Size(max = 60, message = "Keep the nominee name under 60 characters.") String nominee, // optional
            @AssertTrue(message = TICK) boolean terms,
            @AssertTrue(message = TICK) boolean privacy,
            boolean marketing) {

        /** Validated as the property "adult"; ApiExceptionHandler reports it on the dob field. */
        @JsonIgnore // keep this helper out of the JSON copy that is emailed to staff
        @AssertTrue(message = "You must be 18 or older to open an account.")
        public boolean isAdult() {
            return dob == null || !dob.isAfter(LocalDate.now().minusYears(18));
        }
    }
}
