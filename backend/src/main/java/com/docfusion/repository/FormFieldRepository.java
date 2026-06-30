package com.docfusion.repository;

import com.docfusion.entity.FormFieldEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FormFieldRepository extends JpaRepository<FormFieldEntity, UUID>,
        JpaSpecificationExecutor<FormFieldEntity> {

    List<FormFieldEntity> findByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    List<FormFieldEntity> findByDocumentId(String documentId);

    void deleteByDocumentId(String documentId);
}
