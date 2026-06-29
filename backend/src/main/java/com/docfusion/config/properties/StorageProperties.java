package com.docfusion.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "docfusion.storage")
public class StorageProperties {

    private String basePath;
    private String documents;
    private String temp;
    private String thumbnails;
    private String exports;
    private String backups;

    public String getConverterTempDir() {
        return basePath + "/converter";
    }

    public String getOcrDataPath() {
        return basePath + "/tessdata";
    }
    public String getBasePath() { return basePath; }
    public void setBasePath(String basePath) { this.basePath = basePath; }
    public String getDocuments() { return documents; }
    public void setDocuments(String documents) { this.documents = documents; }
    public String getTemp() { return temp; }
    public void setTemp(String temp) { this.temp = temp; }
    public String getThumbnails() { return thumbnails; }
    public void setThumbnails(String thumbnails) { this.thumbnails = thumbnails; }
    public String getExports() { return exports; }
    public void setExports(String exports) { this.exports = exports; }
    public String getBackups() { return backups; }
    public void setBackups(String backups) { this.backups = backups; }

}
