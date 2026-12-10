package com.nexor.app;

import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.HtmlUtils;

/**
 * Emails each submission to the staff inbox through the Resend API.
 * The Resend key stays on the server (read from .env.local), never in the browser.
 */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);
    private static final String TEST_SENDER = "NEXOR <onboarding@resend.dev>"; // Resend's shared sender; only delivers to your own Resend email

    private final RestClient resend = RestClient.create("https://api.resend.com");
    private final String apiKey;
    private final String staffEmail;
    private final String from;

    public MailService(@Value("${resend.api-key}") String apiKey,
                       @Value("${resend.to}") String staffEmail,
                       @Value("${resend.from}") String from) {
        this.apiKey = apiKey;
        this.staffEmail = staffEmail;
        this.from = from.isBlank() ? TEST_SENDER : from;
    }

    /** Sends one email listing the reference ID and every submitted field. */
    public void sendToStaff(String subject, String referenceId, Map<String, Object> fields) {
        if (apiKey.isBlank() || staffEmail.isBlank()) {
            log.warn("Staff email is not configured.");
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "We couldn’t send your details. Your entries are still here. Please try again later.");
        }

        StringBuilder html = new StringBuilder("<h2>" + HtmlUtils.htmlEscape(subject) + "</h2>")
                .append("<p>Reference ID: <b>").append(referenceId).append("</b></p><table cellpadding=\"4\">");
        fields.forEach((name, value) -> html.append("<tr><td><b>").append(HtmlUtils.htmlEscape(name))
                .append("</b></td><td>").append(HtmlUtils.htmlEscape(String.valueOf(value))).append("</td></tr>"));
        html.append("</table>");

        try {
            resend.post()
                    .uri("/emails")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("from", from, "to", List.of(staffEmail), "subject", subject + " [" + referenceId + "]", "html", html.toString()))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            log.error("Resend rejected the email: {}", e.getMessage()); // the console shows the real reason
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "We could not send your details just now. Please try again.");
        }
    }
}
