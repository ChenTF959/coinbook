package com.coinbook.service;

import com.coinbook.dto.LoginRequest;
import com.coinbook.dto.RegisterRequest;
import com.coinbook.entity.User;

import java.util.Map;

public interface AuthService {

    /**
     * 用户登录
     */
    Map<String, String> login(LoginRequest request);

    /**
     * 用户注册
     */
    User register(RegisterRequest request);

    /**
     * 刷新Token
     */
    Map<String, String> refreshToken(String refreshToken);

    /**
     * 发送短信验证码（Mock）
     */
    void sendVerifyCode(String phone);
}