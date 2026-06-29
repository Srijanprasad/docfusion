package com.docfusion.sync.dto;

import java.util.List;

public class SyncBatchRequest {

    private List<SyncOperation> operations;

    public List<SyncOperation> getOperations() { return operations; }
    public void setOperations(List<SyncOperation> operations) { this.operations = operations; }

    public static class SyncOperation {
        private String entityType;
        private String entityId;
        private String operation;
        private String payload;
        private long clientVersion;

        public String getEntityType() { return entityType; }
        public void setEntityType(String entityType) { this.entityType = entityType; }
        public String getEntityId() { return entityId; }
        public void setEntityId(String entityId) { this.entityId = entityId; }
        public String getOperation() { return operation; }
        public void setOperation(String operation) { this.operation = operation; }
        public String getPayload() { return payload; }
        public void setPayload(String payload) { this.payload = payload; }
        public long getClientVersion() { return clientVersion; }
        public void setClientVersion(long clientVersion) { this.clientVersion = clientVersion; }
    }
}
