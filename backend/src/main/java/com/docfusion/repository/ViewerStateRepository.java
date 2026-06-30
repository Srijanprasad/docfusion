package com.docfusion.repository;

import com.docfusion.entity.ViewerStateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ViewerStateRepository extends JpaRepository<ViewerStateEntity, UUID>,
        JpaSpecificationExecutor<ViewerStateEntity> {

    Optional<ViewerStateEntity> findByUserIdAndDocumentId(String userId, String documentId);

    void deleteByDocumentId(String documentId);
}
