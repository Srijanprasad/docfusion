package com.docfusion.plugin.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "plugins")
public class PluginInfo {

    public enum PluginStatus {
        INSTALLED, ENABLED, DISABLED, ERROR, UNINSTALLED
    }

    @Id
    @Column(name = "id", nullable = false, length = 36)
    private UUID id = UUID.randomUUID();

    @Column(name = "name", nullable = false, unique = true, length = 100)
    private String name;

    @Column(name = "version", nullable = false, length = 20)
    private String version;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "author", length = 100)
    private String author;

    @Column(name = "plugin_class", length = 255)
    private String pluginClass;

    @Column(name = "entry_point", length = 255)
    private String entryPoint;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private PluginStatus status = PluginStatus.INSTALLED;

    @Column(name = "permissions", length = 1000)
    private String permissions;

    @Lob
    @Column(name = "config_schema", columnDefinition = "TEXT")
    private String configSchema;

    @Lob
    @Column(name = "configuration", columnDefinition = "TEXT")
    private String configuration;

    @Column(name = "jar_path", length = 500)
    private String jarPath;

    @Column(name = "requires")
    private String requires;

    @Column(name = "icon", length = 50)
    private String icon;

    @Column(name = "homepage", length = 255)
    private String homepage;

    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    @Column(name = "installed_at", nullable = false)
    private Instant installedAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "enabled_at")
    private Instant enabledAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }
    public String getPluginClass() { return pluginClass; }
    public void setPluginClass(String pluginClass) { this.pluginClass = pluginClass; }
    public String getEntryPoint() { return entryPoint; }
    public void setEntryPoint(String entryPoint) { this.entryPoint = entryPoint; }
    public PluginStatus getStatus() { return status; }
    public void setStatus(PluginStatus status) { this.status = status; }
    public String getPermissions() { return permissions; }
    public void setPermissions(String permissions) { this.permissions = permissions; }
    public String getConfigSchema() { return configSchema; }
    public void setConfigSchema(String configSchema) { this.configSchema = configSchema; }
    public String getConfiguration() { return configuration; }
    public void setConfiguration(String configuration) { this.configuration = configuration; }
    public String getJarPath() { return jarPath; }
    public void setJarPath(String jarPath) { this.jarPath = jarPath; }
    public String getRequires() { return requires; }
    public void setRequires(String requires) { this.requires = requires; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getHomepage() { return homepage; }
    public void setHomepage(String homepage) { this.homepage = homepage; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public Instant getInstalledAt() { return installedAt; }
    public void setInstalledAt(Instant installedAt) { this.installedAt = installedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public Instant getEnabledAt() { return enabledAt; }
    public void setEnabledAt(Instant enabledAt) { this.enabledAt = enabledAt; }
}
