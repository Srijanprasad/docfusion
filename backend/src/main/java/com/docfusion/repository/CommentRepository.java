package com.docfusion.repository;

import com.docfusion.entity.CommentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CommentRepository extends JpaRepository<CommentEntity, UUID>,
        JpaSpecificationExecutor<CommentEntity> {

    List<CommentEntity> findByDocumentId(String documentId);

    List<CommentEntity> findByDocumentIdAndPageNumber(String documentId, Integer pageNumber);

    List<CommentEntity> findByParentId(String parentId);

    long countByDocumentId(String documentId);
}
