package com.docfusion.config;

import com.docfusion.config.properties.StorageProperties;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Configuration
@RequiredArgsConstructor
public class StorageConfig {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(StorageConfig.class);

    private final StorageProperties storageProperties;

    @PostConstruct
    public void initializeStorageDirectories() {
        createDirectory(storageProperties.getBasePath());
        createDirectory(storageProperties.getDocuments());
        createDirectory(storageProperties.getTemp());
        createDirectory(storageProperties.getThumbnails());
        createDirectory(storageProperties.getExports());
        createDirectory(storageProperties.getBackups());
        createDirectory(storageProperties.getConverterTempDir());
        createDirectory(storageProperties.getOcrDataPath());
        createDirectory(Path.of(storageProperties.getBasePath(), "logs"));
        log.info("Storage directories initialized at: {}", storageProperties.getBasePath());
    }

    private void createDirectory(String path) {
        createDirectory(Path.of(path));
    }

    private void createDirectory(Path path) {
        try {
            Files.createDirectories(path);
            log.debug("Created directory: {}", path);
        } catch (IOException e) {
            log.error("Failed to create directory: {}", path, e);
            throw new RuntimeException("Failed to initialize storage directory: " + path, e);
        }
    }
}
