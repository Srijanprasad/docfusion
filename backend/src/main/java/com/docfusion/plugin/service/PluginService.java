package com.docfusion.plugin.service;

import com.docfusion.plugin.api.DocFusionPlugin;
import com.docfusion.plugin.api.PluginContext;
import com.docfusion.plugin.config.PluginProperties;
import com.docfusion.plugin.entity.PluginInfo;
import com.docfusion.plugin.entity.PluginInfo.PluginStatus;
import com.docfusion.plugin.repository.PluginRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.jar.JarEntry;
import java.util.jar.JarFile;

@Service
@Transactional
public class PluginService {

    private final PluginRepository pluginRepository;
    private final PluginProperties pluginProperties;
    private final ObjectMapper objectMapper;
    private final Map<String, DocFusionPlugin> activePlugins = new ConcurrentHashMap<>();
    private final Map<String, URLClassLoader> pluginLoaders = new ConcurrentHashMap<>();

    public PluginService(PluginRepository pluginRepository,
                         PluginProperties pluginProperties,
                         ObjectMapper objectMapper) {
        this.pluginRepository = pluginRepository;
        this.pluginProperties = pluginProperties;
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(pluginProperties.getDirectory());
            scanForPlugins();
        } catch (IOException e) {
            throw new RuntimeException("Failed to initialize plugin directory", e);
        }
    }

    public List<PluginInfo> getAllPlugins() {
        return pluginRepository.findByStatusNot(PluginStatus.UNINSTALLED);
    }

    public List<PluginInfo> getEnabledPlugins() {
        return pluginRepository.findByStatus(PluginStatus.ENABLED);
    }

    public Optional<PluginInfo> getPlugin(UUID id) {
        return pluginRepository.findById(id);
    }

    public Optional<PluginInfo> getPluginByName(String name) {
        return pluginRepository.findByName(name);
    }

    public PluginInfo installPlugin(String name, String version, String description,
                                    String author, String jarPath, String entryPoint,
                                    String permissions, String configSchema) {
        if (pluginRepository.existsByName(name)) {
            throw new RuntimeException("Plugin already installed: " + name);
        }

        PluginInfo plugin = new PluginInfo();
        plugin.setName(name);
        plugin.setVersion(version);
        plugin.setDescription(description);
        plugin.setAuthor(author);
        plugin.setJarPath(jarPath);
        plugin.setEntryPoint(entryPoint);
        plugin.setPermissions(permissions);
        plugin.setConfigSchema(configSchema);
        plugin.setStatus(PluginStatus.INSTALLED);
        plugin.setInstalledAt(Instant.now());
        return pluginRepository.save(plugin);
    }

    public PluginInfo enablePlugin(UUID id) {
        PluginInfo plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));

        if (plugin.getStatus() == PluginStatus.ENABLED) {
            return plugin;
        }

        try {
            loadAndActivatePlugin(plugin);
            plugin.setStatus(PluginStatus.ENABLED);
            plugin.setErrorMessage(null);
            plugin.setEnabledAt(Instant.now());
            plugin.setUpdatedAt(Instant.now());
        } catch (Exception e) {
            plugin.setStatus(PluginStatus.ERROR);
            plugin.setErrorMessage(e.getMessage());
            plugin.setUpdatedAt(Instant.now());
        }

        return pluginRepository.save(plugin);
    }

    public PluginInfo disablePlugin(UUID id) {
        PluginInfo plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));

        deactivatePlugin(plugin.getName());
        plugin.setStatus(PluginStatus.DISABLED);
        plugin.setUpdatedAt(Instant.now());
        return pluginRepository.save(plugin);
    }

    public PluginInfo uninstallPlugin(UUID id) {
        PluginInfo plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));

        deactivatePlugin(plugin.getName());
        plugin.setStatus(PluginStatus.UNINSTALLED);
        plugin.setUpdatedAt(Instant.now());
        PluginInfo saved = pluginRepository.save(plugin);

        cleanupPluginJar(plugin);
        return saved;
    }

    public PluginInfo updateConfiguration(UUID id, Map<String, Object> config) {
        PluginInfo plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));

        try {
            plugin.setConfiguration(objectMapper.writeValueAsString(config));
            plugin.setUpdatedAt(Instant.now());
        } catch (IOException e) {
            throw new RuntimeException("Failed to serialize config", e);
        }
        return pluginRepository.save(plugin);
    }

    public Map<String, Object> getConfiguration(UUID id) {
        PluginInfo plugin = pluginRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plugin not found: " + id));

        if (plugin.getConfiguration() == null) {
            return Map.of();
        }
        try {
            return objectMapper.readValue(plugin.getConfiguration(),
                    new TypeReference<Map<String, Object>>() {});
        } catch (IOException e) {
            return Map.of();
        }
    }

    public void scanForPlugins() {
        Path pluginDir = pluginProperties.getDirectory();
        if (!Files.exists(pluginDir)) {
            return;
        }

        try (DirectoryStream<Path> stream = Files.newDirectoryStream(pluginDir, "*.jar")) {
            for (Path jarPath : stream) {
                String fileName = jarPath.getFileName().toString();
                String pluginName = fileName.replace(".jar", "");

                if (!pluginRepository.existsByName(pluginName)) {
                    registerPluginFromJar(jarPath, pluginName);
                }
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to scan for plugins", e);
        }
    }

    public DocFusionPlugin getActivePlugin(String name) {
        return activePlugins.get(name);
    }

    public boolean isPluginActive(String name) {
        return activePlugins.containsKey(name);
    }

    public Map<String, DocFusionPlugin> getActivePlugins() {
        return Collections.unmodifiableMap(activePlugins);
    }

    private void loadAndActivatePlugin(PluginInfo plugin) throws Exception {
        if (plugin.getJarPath() == null) {
            throw new RuntimeException("Plugin jar path not set for: " + plugin.getName());
        }

        Path jarPath = Path.of(plugin.getJarPath());
        if (!Files.exists(jarPath)) {
            throw new RuntimeException("Plugin jar not found: " + jarPath);
        }

        URLClassLoader classLoader = new URLClassLoader(
                new URL[]{jarPath.toUri().toURL()},
                Thread.currentThread().getContextClassLoader()
        );

        String entryPoint = plugin.getEntryPoint();
        if (entryPoint == null || entryPoint.isBlank()) {
            throw new RuntimeException("Plugin entry point not specified");
        }

        Class<?> pluginClass = classLoader.loadClass(entryPoint);
        if (!DocFusionPlugin.class.isAssignableFrom(pluginClass)) {
            throw new RuntimeException("Plugin class does not implement DocFusionPlugin interface");
        }

        DocFusionPlugin instance = (DocFusionPlugin) pluginClass.getDeclaredConstructor().newInstance();

        PluginContext context = createPluginContext(plugin);
        instance.initialize(context);
        instance.activate();

        activePlugins.put(plugin.getName(), instance);
        pluginLoaders.put(plugin.getName(), classLoader);
    }

    private void deactivatePlugin(String name) {
        DocFusionPlugin plugin = activePlugins.remove(name);
        if (plugin != null) {
            try {
                plugin.deactivate();
                plugin.shutdown();
            } catch (Exception ignored) { }
        }

        URLClassLoader classLoader = pluginLoaders.remove(name);
        if (classLoader != null) {
            try {
                classLoader.close();
            } catch (IOException ignored) { }
        }
    }

    private PluginContext createPluginContext(PluginInfo plugin) {
        return new PluginContext() {
            private final Path dataDir = pluginProperties.getDirectory()
                    .resolve(plugin.getName());

            {
                try {
                    Files.createDirectories(dataDir);
                } catch (IOException ignored) { }
            }

            @Override
            public String getPluginId() { return plugin.getName(); }

            @Override
            public Path getDataDirectory() { return dataDir; }

            @Override
            public String getConfigValue(String key) {
                return getConfigValue(key, null);
            }

            @Override
            public String getConfigValue(String key, String defaultValue) {
                Map<String, Object> config = getConfiguration(plugin.getId());
                Object value = config.get(key);
                return value != null ? value.toString() : defaultValue;
            }

            @Override
            public Map<String, String> getAllConfig() {
                Map<String, Object> config = getConfiguration(plugin.getId());
                Map<String, String> result = new HashMap<>();
                config.forEach((k, v) -> result.put(k, v != null ? v.toString() : null));
                return result;
            }

            @Override
            public void log(String message) {
                System.out.println("[Plugin:" + plugin.getName() + "] " + message);
            }

            @Override
            public void logError(String message, Throwable error) {
                System.err.println("[Plugin:" + plugin.getName() + "] ERROR: " + message);
                error.printStackTrace();
            }
        };
    }

    private void registerPluginFromJar(Path jarPath, String pluginName) {
        try (JarFile jarFile = new JarFile(jarPath.toFile())) {
            JarEntry pluginEntry = jarFile.getJarEntry("plugin.json");
            if (pluginEntry == null) {
                return;
            }

            Map<String, Object> metadata = objectMapper.readValue(
                    jarFile.getInputStream(pluginEntry),
                    new TypeReference<Map<String, Object>>() {}
            );

            PluginInfo plugin = new PluginInfo();
            plugin.setName((String) metadata.getOrDefault("name", pluginName));
            plugin.setVersion((String) metadata.getOrDefault("version", "1.0.0"));
            plugin.setDescription((String) metadata.get("description"));
            plugin.setAuthor((String) metadata.get("author"));
            plugin.setEntryPoint((String) metadata.get("entryPoint"));
            plugin.setPermissions((String) metadata.get("permissions"));
            plugin.setJarPath(jarPath.toAbsolutePath().toString());
            plugin.setStatus(PluginStatus.INSTALLED);
            plugin.setInstalledAt(Instant.now());

            if (metadata.containsKey("configSchema")) {
                plugin.setConfigSchema(objectMapper.writeValueAsString(metadata.get("configSchema")));
            }

            pluginRepository.save(plugin);
        } catch (IOException ignored) { }
    }

    private void cleanupPluginJar(PluginInfo plugin) {
        if (plugin.getJarPath() != null) {
            try {
                Files.deleteIfExists(Path.of(plugin.getJarPath()));
            } catch (IOException ignored) { }
        }
    }
}
