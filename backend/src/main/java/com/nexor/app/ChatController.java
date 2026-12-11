package com.nexor.app;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

/**
 * The AI assistant. The browser never sees the Groq key: React calls this endpoint,
 * and this class calls Groq with the key it read from .env.local.
 */
@RestController
@RequestMapping("/api")
public class ChatController {

    // Groq is asked for JSON so the reply and the follow-up questions arrive in a predictable shape.
    private static final String SYSTEM_PROMPT = """
            You are NEXOR, a friendly assistant that explains loans, bank accounts and investments in India in plain language.
            Rules:
            - Give general information only. Never give personalised financial advice and never promise approval or returns.
            - Use rupees (INR). Mention that investments carry market risk when relevant.
            - Never ask for an OTP, PIN, CVV, password or full account number. If the user shares one, tell them not to.
            - Keep the reply under 90 words, in plain text with no markdown.
            - Reply ONLY with JSON in exactly this shape:
              {"reply": "your answer", "followUps": ["question 1", "question 2", "question 3"]}
            - followUps are three short questions (under 8 words each) the user is likely to ask next.
            """;

    public record Message(@NotBlank String role, @NotBlank @Size(max = 1000) String content) {}

    public record ChatRequest(@NotEmpty @Size(max = 12) List<@Valid Message> messages) {}

    public record ChatReply(String reply, List<String> followUps) {}

    private final RestClient groq = RestClient.create("https://api.groq.com/openai/v1");
    private final ObjectMapper json;
    private final List<String> apiKeys;
    private final String model;

    public ChatController(ObjectMapper json, @Value("${groq.api-key}") String apiKey, @Value("${GROQ_API_KEY_BACKUP1:}") String backup1,
                          @Value("${GROQ_API_KEY_BACKUP2:}") String backup2,
                          @Value("${GROQ_API_KEY_BACKUP3:}") String backup3,
                          @Value("${groq.model}") String model) {
        this.json = json;
        this.apiKeys = List.of(apiKey, backup1, backup2, backup3).stream()
                .map(String::strip).filter(key -> !key.isEmpty()).distinct().toList();
        this.model = model;
    }

    @PostMapping("/chat")
    public ChatReply chat(@Valid @RequestBody ChatRequest request) {
        if (apiKeys.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The AI assistant is not set up yet. Add GROQ_API_KEY to .env.local and restart the backend.");
        }

        // System prompt first, then the conversation. Any role other than "assistant" is treated as "user",
        // so a visitor cannot sneak in their own system instructions.
        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", SYSTEM_PROMPT));
        for (Message m : request.messages()) {
            messages.add(Map.of("role", "assistant".equals(m.role()) ? "assistant" : "user", "content", m.content()));
        }

        Map<String, Object> body = Map.of(
                "model", model,
                "messages", messages,
                "temperature", 0.4,
                "max_tokens", 2048,
                "response_format", Map.of("type", "json_object"));

        try {
            JsonNode response = complete(json.writeValueAsBytes(body));
            String content = response.at("/choices/0/message/content").asText();
            ChatReply reply = json.readValue(content, ChatReply.class);
            return new ChatReply(reply.reply(), reply.followUps() == null ? List.of() : reply.followUps());
        } catch (RestClientException | JsonProcessingException e) {
            // Log only the failure type and HTTP status so credentials stay private.
            String reason = e instanceof org.springframework.web.client.RestClientResponseException response
                    ? response.getStatusCode().toString() : e.getClass().getSimpleName();
            org.slf4j.LoggerFactory.getLogger(ChatController.class).warn("Groq request failed: {}", reason);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The assistant could not answer just now. Please try again.");
        }
    }

    private JsonNode complete(byte[] body) throws JsonProcessingException {
        for (String apiKey : apiKeys) {
            try {
                return groq.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);
            } catch (RestClientResponseException error) {
                int status = error.getStatusCode().value();
                if (status == 429 || status == 402) continue;
                if (status == 400) {
                    JsonNode details = json.readTree(error.getResponseBodyAsString());
                    if (details != null && "blocked_api_access".equals(details.at("/error/code").asText())) continue;
                }
                throw error;
            }
        }
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "The AI assistant has reached its usage limit. Please try again later.");
    }
}
