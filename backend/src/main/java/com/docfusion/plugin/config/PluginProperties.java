package com.docfusion.plugin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.nio.file.Path;

@Component
@ConfigurationProperties(prefix = "docfusion.plugin")
public class PluginProperties {

    private Path directory = Path.of(System.getProperty("user.home"), ".docfusion", "plugins");
    private boolean sandboxEnabled = true;
    private int maxPlugins = 50;
    private long jarScanIntervalMs = 30000;

    public Path getDirectory() { return directory; }
    public void setDirectory(Path directory) { this.directory = directory; }
    public boolean isSandboxEnabled() { return sandboxEnabled; }
    public void setSandboxEnabled(boolean sandboxEnabled) { this.sandboxEnabled = sandboxEnabled; }
    public int getMaxPlugins() { return maxPlugins; }
    public void setMaxPlugins(int maxPlugins) { this.maxPlugins = maxPlugins; }
    public long getJarScanIntervalMs() { return jarScanIntervalMs; }
    public void setJarScanIntervalMs(long jarScanIntervalMs) { this.jarScanIntervalMs = jarScanIntervalMs; }
}
