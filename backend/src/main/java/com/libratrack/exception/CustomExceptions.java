package com.libratrack.exception;

public class CustomExceptions {
    public static class ResourceNotFoundException extends RuntimeException {
        public ResourceNotFoundException(String msg) { super(msg); }
    }
    public static class BusinessException extends RuntimeException {
        public BusinessException(String msg) { super(msg); }
    }
    public static class EligibilityException extends RuntimeException {
        public EligibilityException(String msg) { super(msg); }
    }
}
