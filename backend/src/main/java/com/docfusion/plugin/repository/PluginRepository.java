package com.docfusion.plugin.repository;

import com.docfusion.plugin.entity.PluginInfo;
import com.docfusion.plugin.entity.PluginInfo.PluginStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PluginRepository extends JpaRepository<PluginInfo, UUID> {
    Optional<PluginInfo> findByName(String name);
    List<PluginInfo> findByStatus(PluginStatus status);
    List<PluginInfo> findByStatusNot(PluginStatus status);
    boolean existsByName(String name);
}
