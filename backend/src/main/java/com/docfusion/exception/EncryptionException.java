package com.docfusion.exception;

public class EncryptionException extends RuntimeException {

    private final String errorCode;

    public EncryptionException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
    }

    public EncryptionException(String message, String errorCode, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }

    public String getErrorCode() { return errorCode; }
}
