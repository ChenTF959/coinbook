package com.coinbook.controller;

import com.coinbook.common.Result;
import com.coinbook.dto.LoginRequest;
import com.coinbook.dto.RegisterRequest;
import com.coinbook.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public Result<Map<String, String>> login(@Valid @RequestBody LoginRequest request) {
        Map<String, String> tokens = authService.login(request);
        return Result.success(tokens);
    }

    @PostMapping("/register")
    public Result<String> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return Result.success("注册成功");
    }

    @PostMapping("/refresh")
    public Result<Map<String, String>> refresh(@RequestHeader("Authorization") String bearerToken) {
        String token = bearerToken;
        if (bearerToken.startsWith("Bearer ")) {
            token = bearerToken.substring(7);
        }
        Map<String, String> tokens = authService.refreshToken(token);
        return Result.success(tokens);
    }

    @PostMapping("/send-code")
    public Result<String> sendCode(@RequestParam String phone) {
        authService.sendVerifyCode(phone);
        return Result.success("验证码已发送");
    }

    @PostMapping("/logout")
    public Result<String> logout() {
        return Result.success("已登出");
    }
}