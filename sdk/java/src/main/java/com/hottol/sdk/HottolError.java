package com.hottol.sdk;

/** HOTTOL SDK 错误（HTTP 错误或业务 code != 200）。 */
public class HottolError extends RuntimeException {
    private final int status;
    private final Integer apiCode;
    private final Object body;

    public HottolError(String message) {
        this(message, 0, null, null);
    }

    public HottolError(String message, int status, Integer apiCode, Object body) {
        super(message == null || message.isEmpty() ? "Hottol SDK error" : message);
        this.status = status;
        this.apiCode = apiCode;
        this.body = body;
    }

    public int getStatus() { return status; }
    public Integer getApiCode() { return apiCode; }
    public Object getBody() { return body; }
}
