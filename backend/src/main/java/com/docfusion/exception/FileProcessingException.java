package com.docfusion.exception;

public class FileProcessingException extends RuntimeException {

    private final String fileName;
    private final String errorCode;

    public FileProcessingException(String message, String fileName, String errorCode) {
        super(message);
        this.fileName = fileName;
        this.errorCode = errorCode;
    }

    public FileProcessingException(String message, String fileName, String errorCode, Throwable cause) {
        super(message, cause);
        this.fileName = fileName;
        this.errorCode = errorCode;
    }

    public String getFileName() { return fileName; }
    public String getErrorCode() { return errorCode; }
}
