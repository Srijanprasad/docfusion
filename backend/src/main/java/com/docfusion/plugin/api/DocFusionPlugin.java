package com.docfusion.plugin.api;

import java.util.Map;

public interface DocFusionPlugin {

    String getName();

    String getVersion();

    void initialize(PluginContext context);

    void activate();

    void deactivate();

    void shutdown();

    default Map<String, Object> getInfo() {
        return Map.of(
            "name", getName(),
            "version", getVersion()
        );
    }
}
