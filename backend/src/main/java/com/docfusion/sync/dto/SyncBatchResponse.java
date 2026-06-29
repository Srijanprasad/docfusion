package com.docfusion.sync.dto;

import com.docfusion.sync.entity.SyncQueue;

import java.util.List;

public class SyncBatchResponse {

    private List<SyncQueueDto> results;
    private int totalProcessed;
    private int succeeded;
    private int failed;
    private int conflicts;
    private String serverVersion;

    public List<SyncQueueDto> getResults() { return results; }
    public void setResults(List<SyncQueueDto> results) { this.results = results; }
    public int getTotalProcessed() { return totalProcessed; }
    public void setTotalProcessed(int totalProcessed) { this.totalProcessed = totalProcessed; }
    public int getSucceeded() { return succeeded; }
    public void setSucceeded(int succeeded) { this.succeeded = succeeded; }
    public int getFailed() { return failed; }
    public void setFailed(int failed) { this.failed = failed; }
    public int getConflicts() { return conflicts; }
    public void setConflicts(int conflicts) { this.conflicts = conflicts; }
    public String getServerVersion() { return serverVersion; }
    public void setServerVersion(String serverVersion) { this.serverVersion = serverVersion; }
}
