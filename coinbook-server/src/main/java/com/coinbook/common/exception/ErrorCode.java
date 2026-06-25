package com.coinbook.common.exception;

import lombok.Getter;

@Getter
public enum ErrorCode {

    SUCCESS(200, "success"),

    BAD_REQUEST(10000, "参数校验失败"),
    NOT_FOUND(10001, "资源不存在"),

    UNAUTHORIZED(20000, "Token无效"),
    TOKEN_EXPIRED(20001, "Token已过期"),
    FORBIDDEN(20002, "权限不足"),

    PHONE_REGISTERED(30000, "手机号已注册"),
    VERIFY_CODE_ERROR(30001, "验证码错误"),

    BILL_NOT_FOUND(40000, "账单不存在"),
    CATEGORY_NOT_FOUND(40001, "分类不存在"),

    SYNC_AUTH_FAILED(50000, "平台授权失败"),
    SYNC_AUTH_EXPIRED(50001, "授权已过期"),
    SYNC_CONFLICT(50002, "同步冲突"),

    ALIPAY_API_ERROR(60000, "支付宝API错误"),
    WECHAT_API_ERROR(60001, "微信API错误"),

    INTERNAL_ERROR(90000, "服务器内部错误"),
    SERVICE_UNAVAILABLE(90001, "服务暂不可用");

    private final int code;
    private final String message;

    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}