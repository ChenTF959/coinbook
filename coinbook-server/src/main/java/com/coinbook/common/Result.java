package com.coinbook.common;

import com.coinbook.common.exception.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.slf4j.MDC;

import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Result<T> {

    private int code;
    private String message;
    private T data;
    private long timestamp;
    private String requestId;

    public static <T> Result<T> success() {
        return success(null);
    }

    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.setCode(ErrorCode.SUCCESS.getCode());
        result.setMessage(ErrorCode.SUCCESS.getMessage());
        result.setData(data);
        result.setTimestamp(System.currentTimeMillis());
        result.setRequestId(getRequestId());
        return result;
    }

    public static <T> Result<T> error(int code, String message) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMessage(message);
        result.setTimestamp(System.currentTimeMillis());
        result.setRequestId(getRequestId());
        return result;
    }

    public static <T> Result<T> error(ErrorCode errorCode) {
        return error(errorCode.getCode(), errorCode.getMessage());
    }

    public static <T> Result<T> error(ErrorCode errorCode, String detail) {
        Result<T> result = error(errorCode.getCode(), detail);
        return result;
    }

    public static <T> PageResult<T> page(List<T> list, long total, int page, int size) {
        return new PageResult<>(list, page, size, total);
    }

    private static String getRequestId() {
        try {
            String requestId = MDC.get("requestId");
            return requestId != null ? requestId : UUID.randomUUID().toString().replace("-", "");
        } catch (Exception e) {
            return UUID.randomUUID().toString().replace("-", "");
        }
    }
}