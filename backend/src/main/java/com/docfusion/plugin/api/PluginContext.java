package com.docfusion.plugin.api;

import java.nio.file.Path;
import java.util.Map;

public interface PluginContext {

    String getPluginId();

    Path getDataDirectory();

    String getConfigValue(String key);

    String getConfigValue(String key, String defaultValue);

    Map<String, String> getAllConfig();

    void log(String message);

    void logError(String message, Throwable error);
}
