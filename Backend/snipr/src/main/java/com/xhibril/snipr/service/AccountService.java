package com.xhibril.snipr.service;

import com.xhibril.snipr.dto.account.*;
import com.xhibril.snipr.dto.api.ApiResponse;
import com.xhibril.snipr.model.Folder;
import com.xhibril.snipr.model.Snippet;
import com.xhibril.snipr.model.UpdateEmail;
import com.xhibril.snipr.model.User;
import com.xhibril.snipr.repository.FolderRepository;
import com.xhibril.snipr.repository.SnippetRepository;
import com.xhibril.snipr.repository.UpdateEmailRepository;
import com.xhibril.snipr.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.apache.coyote.Response;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class AccountService {


    private final UserRepository userRepo;
    private final UpdateEmailRepository updateEmailRepo;
    private final SnippetRepository snippetRepo;
    private final FolderRepository folderRepo;
    private final EmailService emailService;

    public AccountService(UserRepository userRepo,
                          UpdateEmailRepository updateEmailRepo,
                          EmailService emailService,
                          SnippetRepository snippetRepo,
                          FolderRepository folderRepo) {
        this.userRepo = userRepo;
        this.updateEmailRepo = updateEmailRepo;
        this.emailService = emailService;
        this.snippetRepo = snippetRepo;
        this.folderRepo = folderRepo;
    }


    public ResponseEntity<Void> logout(HttpServletRequest req) {
        HttpSession session = req.getSession();
        session.invalidate();
        return ResponseEntity.ok().build();

    }


    public ResponseEntity<ApiResponse> updateUsername(Long userId, UpdateUsernameRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        User user = userOpt.get();

        if (!user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Incorrect password"));
        }

        user.setUsername(request.getUsername());
        userRepo.save(user);
        return ResponseEntity.ok().body(new ApiResponse("Username successfully updated"));
    }


    public ResponseEntity<ApiResponse> updatePassword(Long userId, UpdatePasswordRequest request) {

        Optional<User> userOpt = userRepo.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(new ApiResponse("Account not found"));
        }

        User user = userOpt.get();

        if (!user.getPassword().equals(request.getOldPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Incorrect password"));
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Passwords do not match"));
        }


        if (request.getNewPassword().equals(user.getPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Password cannot be same as old"));
        }


        user.setPassword(request.getNewPassword());
        userRepo.save(user);
        return ResponseEntity.ok().body(new ApiResponse("Password successfully changed"));
    }


    @Transactional
    public ResponseEntity<UpdateEmailResponse> updateEmailRequest(Long userId, UpdateEmailRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Invalid request"));
        }

        User user = userOpt.get();
        String pendingEmail = request.getPendingEmail().trim().toLowerCase();

        if (user.getEmail().equalsIgnoreCase(pendingEmail)) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("That is already your current email"));
        }

        if (userRepo.existsByEmailIgnoreCase(pendingEmail)) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("This email is already registered"));
        }

        if (!user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse(("Incorrect password")));
        }

        boolean hasPendingRequest = updateEmailRepo.existsByUser(user);
        // remove existing requests
        if (hasPendingRequest) {
            updateEmailRepo.deleteAllByUser(user);
            updateEmailRepo.flush();
        }

        UpdateEmail updateEmail = new UpdateEmail();

        SecureRandom random = new SecureRandom();
        String code = String.valueOf(100000 + random.nextInt(900000));
        emailService.sendVerificationCode(pendingEmail, code);

        updateEmail.setPendingEmail(pendingEmail);
        updateEmail.setVerificationCode(code);
        updateEmail.setUser(user);
        updateEmail.setExpiresAt(Instant.now().plusSeconds(600));
        updateEmail.setAttemptsRemaining(5);

        updateEmailRepo.save(updateEmail);
        return ResponseEntity.ok().body(new UpdateEmailResponse("Verification code sent"));
    }


    @Transactional
    public ResponseEntity<UpdateEmailResponse> updateEmailVerify(Long userId, UpdateEmailRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Invalid request"));
        }

        User user = userOpt.get();

        Optional<UpdateEmail> updateEmailOpt = updateEmailRepo.findByUser(user);

        if (updateEmailOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Invalid request"));
        }

        UpdateEmail updateEmail = updateEmailOpt.get();

        if (updateEmail.getVerificationCode() == null) {
            return ResponseEntity.badRequest()
                    .body(new UpdateEmailResponse("Invalid request"));
        }

        Instant current = Instant.now();

        // code expired
        if (!current.isBefore(updateEmail.getExpiresAt())) {
            return ResponseEntity.badRequest()
                    .body(new UpdateEmailResponse("Code has expired"));
        }
        // too many attempts
        if (updateEmail.getAttemptsRemaining() <= 0) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse(
                    "Too many incorrect attempts. Please request a new code."));
        }

        // code is incorrect
        if (!updateEmail.getVerificationCode().equals(request.getCode())) {
            Integer currentAttemptsRemaining = updateEmail.getAttemptsRemaining() - 1;
            updateEmail.setAttemptsRemaining(currentAttemptsRemaining);
            updateEmailRepo.save(updateEmail);
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Code is incorrect"));
        }


        String resetToken = UUID.randomUUID().toString();
        Instant resetTokenExpiration = Instant.now().plusSeconds(600);

        updateEmail.setVerificationCode(null);
        updateEmail.setResetToken(resetToken);
        updateEmail.setResetTokenExpiration(resetTokenExpiration);

        updateEmailRepo.save(updateEmail);
        UpdateEmailResponse response = new UpdateEmailResponse();

        response.setResetToken(resetToken);
        return ResponseEntity.ok().body(response);
    }


    @Transactional
    public ResponseEntity<UpdateEmailResponse> updateEmailChange(Long userId, UpdateEmailRequest request) {
        Optional<User> userOpt = userRepo.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Invalid request"));
        }

        User user = userOpt.get();
        Optional<UpdateEmail> updateEmailOpt = updateEmailRepo.findByUser(user);

        if (updateEmailOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Invalid request"));
        }

        UpdateEmail updateEmail = updateEmailOpt.get();

        Instant current = Instant.now();
        // reset token expired

        if (!current.isBefore(updateEmail.getResetTokenExpiration())) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse("Email reset has expired"));
        }

        // token has expired
        if (!updateEmail.getResetToken().equals(request.getResetToken())) {
            return ResponseEntity.badRequest().body(new UpdateEmailResponse(
                    "Verification session is invalid or has expired. Please start again."));
        }
        user.setEmail(request.getPendingEmail());
        userRepo.save(user);
        updateEmailRepo.deleteAllByUser(user);

        return ResponseEntity.ok().body(new UpdateEmailResponse("Email successfully changed"));
    }


    @Transactional
    public ResponseEntity<ApiResponse> deleteAccount(Long userId, DeleteAccountRequest request, HttpServletRequest req) {
        Optional<User> userOpt = userRepo.findById(userId);


        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new ApiResponse("Invalid request"));
        }

        User user = userOpt.get();

        if (!user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.badRequest().body(new ApiResponse("Password is incorrect"));
        }
        String email = user.getEmail();

        snippetRepo.deleteAllByUser(user);
        folderRepo.deleteAllByUser(user);
        userRepo.delete(user);

        HttpSession session = req.getSession();
        session.invalidate();

        String json = emailService.createBody("Your account has been deleted", email);
        emailService.sendEmail(json);


        return ResponseEntity.ok().body(new ApiResponse("Account successfully deleted"));

    }



    // export folder w all its subfolders n files
    private ExportData.ExportedFolder exportFolder(Long userId, Folder folder, Map<Long, List<ExportData.ExportedFile>> folderFilesMap){
        List<ExportData.ExportedFolder> subFolders = new ArrayList<>();

        for(Folder sub : folderRepo.findByUserIdAndParentIdAndIsDeletedFalse(userId, folder.getId())){
            subFolders.add(exportFolder(userId, sub, folderFilesMap));
        }

        return new ExportData.ExportedFolder(
                folder.getName(), folder.getIsPinned(),
                folderFilesMap.get(folder.getId()), subFolders);
    }


    public ResponseEntity<ApiResponse> exportUserData(Long userId, ExportDataRequest request) throws IOException {
        Optional<User> userOpt = userRepo.findById(userId);

        if(userOpt.isEmpty()){
            return ResponseEntity.badRequest().body(new ApiResponse("Something went wrong, please try again"));
        }

            User user = userOpt.get();

            if (!user.getPassword().equals(request.getPassword())) {
                return ResponseEntity.badRequest().body(new ApiResponse("Incorrect password"));
            }

            if(user.getLastExport() != null){
                if(!user.getLastExport().isAfter(Instant.now().plus(Duration.ofHours(24)))){
                    return ResponseEntity.badRequest()
                            .body(new ApiResponse("You can only export your data once per day."));                }
            }


            List<Folder> folders = folderRepo.findByUserIdAndIsDeletedFalse(userId);
            List<Snippet> snippets = snippetRepo.findByUserIdAndIsDeletedFalse(userId);

            Map<Long, List<ExportData.ExportedFile>> folderFilesMap  = new HashMap<>();
            List<ExportData.ExportedFile> exportedRootFiles = new ArrayList<>();


            for (Snippet snippet : snippets) {
                ExportData.ExportedFile es = new ExportData.ExportedFile(
                        snippet.getName(), snippet.getTitle(), snippet.getBody(), snippet.getTags(), snippet.getIsPinned()
                );
                if (snippet.getParent() == null) {
                    exportedRootFiles.add(es);
                } else {
                    // if folder id exists as a key add exported file, otherwise create new array
                    folderFilesMap.computeIfAbsent(snippet.getParent().getId(), key -> new ArrayList<>()).add(es);
                }
            }


            List<ExportData.ExportedFolder> exportedFolders = folders.stream()
                    .map(folder -> exportFolder(userId, folder, folderFilesMap))
                    .toList();



            ExportData.ExportedAccount exportedAccount = new ExportData.ExportedAccount(user.getUsername(), user.getEmail());

            ExportData.ExportedData exportedData = new ExportData.ExportedData(
                    exportedAccount, exportedFolders, exportedRootFiles
            );


                ObjectMapper mapper = new ObjectMapper();
                String json = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(exportedData);


                ByteArrayOutputStream bytes = new ByteArrayOutputStream(); // temp file in ram

                // create a zip writing stream that stores the zip archive in bytes (ram)
                try (ZipOutputStream zip = new ZipOutputStream(bytes)) {

                    //  create a new file inside the zip archive and starts writing to that file
                    zip.putNextEntry(new ZipEntry("data.json"));

                    //  converts json string into bytes (utf 8) and writes those bytes into data.json
                    zip.write(json.getBytes(StandardCharsets.UTF_8));
                    zip.closeEntry();
                }

                byte[] zipFile = bytes.toByteArray();

                // turn into base 64 so its safe for json
                String encodedZipFile = Base64.getEncoder().encodeToString(zipFile);


                Map<String, Object> body = new HashMap<>();
                Map<String, Object> attachmentBody = new HashMap<>();


                body.put("api_key", System.getenv("EMAIL_API_KEY"));
                body.put("to", new String[]{user.getEmail()});
                body.put("sender", System.getenv("FROM_EMAIL"));
                body.put("subject", "Your data");

                body.put("html_body", "Your data export is attached.");
                attachmentBody.put("filename", "export.zip");
                attachmentBody.put("fileblob", encodedZipFile);
                attachmentBody.put("mimetype", "application/zip");

                body.put("attachments", List.of(attachmentBody));


                emailService.sendEmail(mapper.writerWithDefaultPrettyPrinter().writeValueAsString(body));

                user.setLastExport(Instant.now());
                userRepo.save(user);

                return ResponseEntity.ok().body(new ApiResponse("Your data export will be sent to your email shortly"));
    }
}
