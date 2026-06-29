package com.docfusion.plugin.controller;

import com.docfusion.plugin.entity.PluginInfo;
import com.docfusion.plugin.service.PluginService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/plugins")
public class PluginController {

    private final PluginService pluginService;

    public PluginController(PluginService pluginService) {
        this.pluginService = pluginService;
    }

    @GetMapping
    public ResponseEntity<List<PluginInfo>> getAllPlugins() {
        return ResponseEntity.ok(pluginService.getAllPlugins());
    }

    @GetMapping("/enabled")
    public ResponseEntity<List<PluginInfo>> getEnabledPlugins() {
        return ResponseEntity.ok(pluginService.getEnabledPlugins());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PluginInfo> getPlugin(@PathVariable UUID id) {
        return pluginService.getPlugin(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<PluginInfo> installPlugin(@RequestBody InstallPluginRequest request) {
        PluginInfo plugin = pluginService.installPlugin(
                request.getName(),
                request.getVersion(),
                request.getDescription(),
                request.getAuthor(),
                request.getJarPath(),
                request.getEntryPoint(),
                request.getPermissions(),
                request.getConfigSchema()
        );
        return ResponseEntity.ok(plugin);
    }

    @PostMapping("/{id}/enable")
    public ResponseEntity<PluginInfo> enablePlugin(@PathVariable UUID id) {
        return ResponseEntity.ok(pluginService.enablePlugin(id));
    }

    @PostMapping("/{id}/disable")
    public ResponseEntity<PluginInfo> disablePlugin(@PathVariable UUID id) {
        return ResponseEntity.ok(pluginService.disablePlugin(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> uninstallPlugin(@PathVariable UUID id) {
        pluginService.uninstallPlugin(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/config")
    public ResponseEntity<Map<String, Object>> getConfiguration(@PathVariable UUID id) {
        return ResponseEntity.ok(pluginService.getConfiguration(id));
    }

    @PutMapping("/{id}/config")
    public ResponseEntity<PluginInfo> updateConfiguration(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> config) {
        return ResponseEntity.ok(pluginService.updateConfiguration(id, config));
    }

    @PostMapping("/scan")
    public ResponseEntity<Void> scanForPlugins() {
        pluginService.scanForPlugins();
        return ResponseEntity.ok().build();
    }

    @GetMapping("/active")
    public ResponseEntity<Map<String, String>> getActivePlugins() {
        Map<String, String> active = new java.util.LinkedHashMap<>();
        pluginService.getActivePlugins().forEach((name, p) ->
                active.put(name, p.getVersion()));
        return ResponseEntity.ok(active);
    }

    public static class InstallPluginRequest {
        private String name;
        private String version;
        private String description;
        private String author;
        private String jarPath;
        private String entryPoint;
        private String permissions;
        private String configSchema;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getVersion() { return version; }
        public void setVersion(String version) { this.version = version; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
        public String getJarPath() { return jarPath; }
        public void setJarPath(String jarPath) { this.jarPath = jarPath; }
        public String getEntryPoint() { return entryPoint; }
        public void setEntryPoint(String entryPoint) { this.entryPoint = entryPoint; }
        public String getPermissions() { return permissions; }
        public void setPermissions(String permissions) { this.permissions = permissions; }
        public String getConfigSchema() { return configSchema; }
        public void setConfigSchema(String configSchema) { this.configSchema = configSchema; }
    }
}
