package com.cloudvault.api.controller;

import com.cloudvault.api.service.S3StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileController {

    private final S3StorageService s3StorageService;

    @GetMapping("/presign-upload")
    @PreAuthorize("hasAuthority('SCOPE_folder.write')")
    public ResponseEntity<?> getPresignedUploadUrl(@RequestParam String filename, @RequestParam String contentType) {
        // In a real application, objectKey would involve folder paths based on user/org
        String objectKey = UUID.randomUUID().toString() + "-" + filename;
        String url = s3StorageService.generatePreSignedUploadUrl(objectKey, contentType);
        return ResponseEntity.ok(Map.of("url", url, "objectKey", objectKey));
    }

    @GetMapping("/presign-download")
    @PreAuthorize("hasAuthority('SCOPE_folder.read')")
    public ResponseEntity<?> getPresignedDownloadUrl(@RequestParam String objectKey) {
        // Validation of permissions for this specific file would happen here
        String url = s3StorageService.generatePreSignedDownloadUrl(objectKey);
        return ResponseEntity.ok(Map.of("url", url));
    }
}
