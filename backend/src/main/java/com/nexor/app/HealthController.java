package com.nexor.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.core.env.Environment;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
    public record Check(String name, String status, String detail) {}
    public record Report(Instant checkedAt, List<Check> checks) {}
    private final Environment env;
    private final ObjectMapper json;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    private Report cached;

    public HealthController(Environment env, ObjectMapper json) {
        this.env = env;
        this.json = json;
    }

    @GetMapping("/api/health")
    public synchronized Report health() {
        if (cached == null || cached.checkedAt().plusSeconds(30).isBefore(Instant.now())) {
            String groqKey = List.of("groq.api-key", "GROQ_API_KEY_BACKUP1", "GROQ_API_KEY_BACKUP2", "GROQ_API_KEY_BACKUP3")
                    .stream().map(name -> env.getProperty(name, "").strip()).filter(value -> !value.isEmpty())
                    .findFirst().orElse("");
            cached = new Report(Instant.now(), List.of(
                    new Check("API", "Available", "Spring Boot answered GET /api/health."),
                    probe("Groq", "https://api.groq.com/openai/v1/models", groqKey),
                    probe("Resend", "https://api.resend.com/domains?limit=1", env.getProperty("resend.api-key", "").strip())));
        }
        return cached;
    }

    private Check probe(String name, String url, String key) {
        if (key.isEmpty()) return new Check(name, "Unavailable", "Missing backend API key. Check the environment and redeploy.");
        try {
            var request = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(4))
                    .header("Authorization", "Bearer " + key).GET().build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            int status = response.statusCode();
            if (status != 200) {
                String reason = switch (status) {
                    case 401 -> "Authentication failed. Check the backend API key.";
                    case 403 -> "Read access denied. Check key permissions.";
                    case 429 -> "Provider rate limit reached. Retry later.";
                    default -> "Provider request failed. Check provider status and backend configuration.";
                };
                if (name.equals("Resend") && status == 403) {
                    return new Check(name, "Unverified", "HTTP 403 on domain lookup. Sending-only keys may have no read access. Delivery was not tested.");
                }
                return new Check(name, "Unavailable", "HTTP " + status + ". " + reason);
            }
            JsonNode data = json.readTree(response.body()).path("data");
            if (!data.isArray()) return new Check(name, "Unverified", "HTTP 200 with an unexpected provider response.");
            if (name.equals("Groq")) {
                for (JsonNode model : data) {
                    if (model.path("id").asText().equals(env.getProperty("groq.model")))
                        return new Check(name, "Available", "Authenticated model lookup succeeded. The configured model is listed.");
                }
                return new Check(name, "Unavailable", "HTTP 200, but the configured GROQ_MODEL is missing from the model list.");
            }
            if (env.getProperty("resend.to", "").isBlank()) return new Check(name, "Unavailable", "Resend answered, but STAFF_EMAIL is missing.");
            return new Check(name, "Available", "Authenticated domain lookup succeeded. No test email was sent.");
        } catch (HttpTimeoutException e) {
            return new Check(name, "Unavailable", "Provider request timed out. Check network access and retry.");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return new Check(name, "Unverified", "Provider check interrupted. Retry shortly.");
        } catch (IOException | IllegalArgumentException e) {
            return new Check(name, "Unavailable", "Connection or response error (" + e.getClass().getSimpleName() + "). Check backend configuration and provider connectivity.");
        }
    }
}
