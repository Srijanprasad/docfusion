package com.docfusion.exception;

import com.docfusion.exception.ApiError.ValidationError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Object> handleResourceNotFoundException(
            ResourceNotFoundException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND",
                request.getRequestURI(), ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<Object> handleBusinessException(
            BusinessException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, ex.getHttpStatus(), ex.getErrorCode(),
                request.getRequestURI(), ex.getMessage());
    }

    @ExceptionHandler(FileProcessingException.class)
    public ResponseEntity<Object> handleFileProcessingException(
            FileProcessingException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.UNPROCESSABLE_ENTITY, ex.getErrorCode(),
                request.getRequestURI(), ex.getMessage());
    }

    @ExceptionHandler(EncryptionException.class)
    public ResponseEntity<Object> handleEncryptionException(
            EncryptionException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.INTERNAL_SERVER_ERROR, ex.getErrorCode(),
                request.getRequestURI(), ex.getMessage());
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Object> handleBadCredentialsException(
            BadCredentialsException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                request.getRequestURI(), "Invalid username or password");
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Object> handleAuthenticationException(
            AuthenticationException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED",
                request.getRequestURI(), "Authentication failed");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Object> handleAccessDeniedException(
            AccessDeniedException ex, HttpServletRequest request) {
        return buildErrorResponse(ex, HttpStatus.FORBIDDEN, "ACCESS_DENIED",
                request.getRequestURI(), "Access denied");
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Object> handleConstraintViolationException(
            ConstraintViolationException ex, HttpServletRequest request) {
        List<ValidationError> errors = new ArrayList<>();
        ex.getConstraintViolations().forEach(violation -> {
            String field = violation.getPropertyPath().toString();
            String message = violation.getMessage();
            Object rejectedValue = violation.getInvalidValue();
            errors.add(ValidationError.builder()
                    .field(field)
                    .message(message)
                    .rejectedValue(rejectedValue != null ? rejectedValue.toString() : null)
                    .build());
        });
        return buildValidationErrorResponse(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR",
                request.getRequestURI(), "Validation failed", errors);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleAllUncaughtException(
            Exception ex, HttpServletRequest request) {
        log.error("Unhandled exception occurred", ex);
        return buildErrorResponse(ex, HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR",
                request.getRequestURI(), "An unexpected error occurred");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {
        List<ValidationError> errors = new ArrayList<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = error instanceof FieldError fieldError
                    ? fieldError.getField() : error.getObjectName();
            String message = error.getDefaultMessage();
            String rejectedValue = error instanceof FieldError fieldError
                    ? (fieldError.getRejectedValue() != null
                    ? fieldError.getRejectedValue().toString() : null) : null;
            errors.add(ValidationError.builder()
                    .field(fieldName)
                    .message(message)
                    .rejectedValue(rejectedValue)
                    .build());
        });
        String path = ((ServletWebRequest) request).getRequest().getRequestURI();
        return buildValidationErrorResponse(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR",
                path, "Validation failed", errors);
    }

    private ResponseEntity<Object> buildErrorResponse(
            Exception ex, HttpStatus status, String errorCode,
            String path, String message) {
        ApiError apiError = ApiError.builder()
                .status(status)
                .statusCode(status.value())
                .errorCode(errorCode)
                .message(message)
                .timestamp(Instant.now())
                .path(path)
                .build();
        return new ResponseEntity<>(apiError, status);
    }

    private ResponseEntity<Object> buildValidationErrorResponse(
            HttpStatus status, String errorCode, String path,
            String message, List<ValidationError> errors) {
        ApiError apiError = ApiError.builder()
                .status(status)
                .statusCode(status.value())
                .errorCode(errorCode)
                .message(message)
                .timestamp(Instant.now())
                .path(path)
                .validationErrors(errors)
                .build();
        return new ResponseEntity<>(apiError, status);
    }
}
