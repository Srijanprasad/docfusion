package com.docfusion.exception;

import com.fasterxml.jackson.annotation.JsonFormat;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.List;

public class ApiError {

    private HttpStatus status;
    private int statusCode;
    private String errorCode;
    private String message;
    private String debugMessage;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant timestamp;

    private String path;
    private List<ValidationError> validationErrors;

    public HttpStatus getStatus() { return status; }
    public int getStatusCode() { return statusCode; }
    public String getErrorCode() { return errorCode; }
    public String getMessage() { return message; }
    public String getDebugMessage() { return debugMessage; }
    public Instant getTimestamp() { return timestamp; }
    public String getPath() { return path; }
    public List<ValidationError> getValidationErrors() { return validationErrors; }

    public static ApiErrorBuilder builder() { return new ApiErrorBuilder(); }

    public static class ApiErrorBuilder {
        private HttpStatus status;
        private int statusCode;
        private String errorCode;
        private String message;
        private String debugMessage;
        private Instant timestamp;
        private String path;
        private List<ValidationError> validationErrors;

        ApiErrorBuilder() {}

        public ApiErrorBuilder status(HttpStatus status) { this.status = status; return this; }
        public ApiErrorBuilder statusCode(int statusCode) { this.statusCode = statusCode; return this; }
        public ApiErrorBuilder errorCode(String errorCode) { this.errorCode = errorCode; return this; }
        public ApiErrorBuilder message(String message) { this.message = message; return this; }
        public ApiErrorBuilder debugMessage(String debugMessage) { this.debugMessage = debugMessage; return this; }
        public ApiErrorBuilder timestamp(Instant timestamp) { this.timestamp = timestamp; return this; }
        public ApiErrorBuilder path(String path) { this.path = path; return this; }
        public ApiErrorBuilder validationErrors(List<ValidationError> validationErrors) { this.validationErrors = validationErrors; return this; }

        public ApiError build() {
            ApiError error = new ApiError();
            error.status = status;
            error.statusCode = statusCode;
            error.errorCode = errorCode;
            error.message = message;
            error.debugMessage = debugMessage;
            error.timestamp = timestamp;
            error.path = path;
            error.validationErrors = validationErrors;
            return error;
        }
    }

    public static class ValidationError {
        private String field;
        private String message;
        private String rejectedValue;

        public String getField() { return field; }
        public String getMessage() { return message; }
        public String getRejectedValue() { return rejectedValue; }

        public static ValidationErrorBuilder builder() { return new ValidationErrorBuilder(); }

        public static class ValidationErrorBuilder {
            private String field;
            private String message;
            private String rejectedValue;

            ValidationErrorBuilder() {}

            public ValidationErrorBuilder field(String field) { this.field = field; return this; }
            public ValidationErrorBuilder message(String message) { this.message = message; return this; }
            public ValidationErrorBuilder rejectedValue(String rejectedValue) { this.rejectedValue = rejectedValue; return this; }

            public ValidationError build() {
                ValidationError error = new ValidationError();
                error.field = field;
                error.message = message;
                error.rejectedValue = rejectedValue;
                return error;
            }
        }
    }
}
