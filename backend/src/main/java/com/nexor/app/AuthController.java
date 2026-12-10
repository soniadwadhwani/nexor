package com.nexor.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.FileAlreadyExistsException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.Locale;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String DEMO_EMAIL = "demo@nexor.in";
    private final Path directory;
    private final ObjectMapper json;
    private final SecureRandom random = new SecureRandom();

    public AuthController(ObjectMapper json, @Value("${nexor.accounts-dir:.nexor-accounts}") String directory) {
        this.json = json;
        this.directory = Path.of(directory);
    }

    public record LoginRequest(@NotBlank @Size(max = 254) String id, @NotBlank @Size(max = 256) String password) {}
    public record SignupRequest(@NotBlank @Size(max = 60) String fullName,
                                @Email @NotBlank @Size(max = 254) String email,
                                @NotBlank @Size(min = 8, max = 256) String password) {}
    public record LoginReply(String name) {}
    public record Account(String name, byte[] salt, byte[] hash) {}

    private Path path(String email) throws GeneralSecurityException {
        byte[] digest = MessageDigest.getInstance("SHA-256").digest(email.getBytes(StandardCharsets.UTF_8));
        return directory.resolve(HexFormat.of().formatHex(digest) + ".json");
    }

    private byte[] hash(String password, byte[] salt) throws GeneralSecurityException {
        PBEKeySpec key = new PBEKeySpec(password.toCharArray(), salt, 600000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(key).getEncoded();
        } finally {
            key.clearPassword();
        }
    }

    @PostMapping("/signup")
    public LoginReply signup(@Valid @RequestBody SignupRequest request) throws IOException, GeneralSecurityException {
        String email = request.email().strip().toLowerCase(Locale.ROOT);
        Path target = path(email);
        if (DEMO_EMAIL.equals(email) || Files.exists(target)) throw existingAccount();
        Files.createDirectories(directory);
        byte[] salt = new byte[16];
        random.nextBytes(salt);
        Account account = new Account(request.fullName().strip(), salt, hash(request.password(), salt));
        Path temporary = Files.createTempFile(directory, "signup-", ".tmp");
        try {
            json.writeValue(temporary.toFile(), account);
            // Publish the completed record only once, even for simultaneous signups.
            Files.createLink(target, temporary);
        } catch (FileAlreadyExistsException e) {
            throw existingAccount();
        } finally {
            Files.deleteIfExists(temporary);
        }
        return new LoginReply(account.name());
    }

    private ResponseStatusException existingAccount() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "This email already has a NEXOR login.");
    }

    @PostMapping("/login")
    public LoginReply login(@Valid @RequestBody LoginRequest request) throws IOException, GeneralSecurityException {
        String email = request.id().strip().toLowerCase(Locale.ROOT);
        if (DEMO_EMAIL.equals(email)) {
            if ("Nexor@123".equals(request.password())) return new LoginReply("Demo Customer");
        } else {
            Path file = path(email);
            if (!Files.exists(file)) throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "No NEXOR login exists for this email. Choose Sign up to create one.");
            Account account = json.readValue(file.toFile(), Account.class);
            if (MessageDigest.isEqual(hash(request.password(), account.salt()), account.hash())) {
                return new LoginReply(account.name());
            }
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect password.");
    }
}
