package com.docfusion.repository;

import com.docfusion.entity.SignatureEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SignatureRepository extends JpaRepository<SignatureEntity, UUID>,
        JpaSpecificationExecutor<SignatureEntity> {

    List<SignatureEntity> findByUserId(String userId);

    List<SignatureEntity> findByDocumentId(String documentId);
}
