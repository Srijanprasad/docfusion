package com.docfusion.repository;

import com.docfusion.entity.Annotation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AnnotationRepository extends JpaRepository<Annotation, UUID> {

    List<Annotation> findByDocumentIdAndHiddenFalse(String documentId);

    List<Annotation> findByDocumentIdAndPageNumberAndHiddenFalse(String documentId, Integer pageNumber);

    List<Annotation> findByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    List<Annotation> findByDocumentIdAndStatus(String documentId, String status);

    long countByDocumentId(String documentId);

    long countByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    void deleteByDocumentId(String documentId);
}
