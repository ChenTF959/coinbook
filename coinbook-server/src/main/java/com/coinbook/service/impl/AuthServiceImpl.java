package com.coinbook.service.impl;

import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.LoginRequest;
import com.coinbook.dto.RegisterRequest;
import com.coinbook.entity.User;
import com.coinbook.mapper.UserMapper;
import com.coinbook.security.JwtTokenProvider;
import com.coinbook.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final UserMapper userMapper;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    public Map<String, String> login(LoginRequest request) {
        // 校验验证码
        if (!validateVerifyCode(request.getPhone(), request.getVerifyCode())) {
            throw new BusinessException(ErrorCode.VERIFY_CODE_ERROR);
        }

        // 查询用户
        User user = userMapper.selectByPhone(request.getPhone());
        if (user == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "用户不存在");
        }

        // 更新最后登录信息
        user.setLastLoginAt(LocalDateTime.now());
        userMapper.updateById(user);

        // 生成 Token
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getPhone());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        Map<String, String> result = new HashMap<>();
        result.put("accessToken", accessToken);
        result.put("refreshToken", refreshToken);
        return result;
    }

    @Override
    public User register(RegisterRequest request) {
        // 校验验证码
        if (!validateVerifyCode(request.getPhone(), request.getVerifyCode())) {
            throw new BusinessException(ErrorCode.VERIFY_CODE_ERROR);
        }

        // 检查手机号是否已注册
        User existing = userMapper.selectByPhone(request.getPhone());
        if (existing != null) {
            throw new BusinessException(ErrorCode.PHONE_REGISTERED);
        }

        // 创建用户
        User user = new User();
        user.setPhone(request.getPhone());
        user.setPasswordHash(md5Hash(request.getPassword()));
        user.setNickname(request.getNickname() != null ? request.getNickname() : "用户" + request.getPhone().substring(7));
        user.setStatus(1);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        userMapper.insert(user);
        return user;
    }

    @Override
    public Map<String, String> refreshToken(String refreshToken) {
        // 验证 refreshToken
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new BusinessException(ErrorCode.TOKEN_EXPIRED);
        }

        Long userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "用户不存在");
        }

        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getPhone());
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        Map<String, String> result = new HashMap<>();
        result.put("accessToken", newAccessToken);
        result.put("refreshToken", newRefreshToken);
        return result;
    }

    @Override
    public void sendVerifyCode(String phone) {
        // Mock: 发送短信验证码，实际应调用短信服务商API
        log.info("Mock: 发送验证码到手机号 {}", phone);
        String code = "123456";
        log.info("Mock: 验证码为 {}", code);
        // TODO: 实际实现时需将验证码存入 Redis 并设置过期时间
    }

    private boolean validateVerifyCode(String phone, String verifyCode) {
        // Mock: 验证码校验，固定验证码 "123456" 通过
        log.info("Mock: 校验手机号 {} 的验证码 {}", phone, verifyCode);
        return "123456".equals(verifyCode);
    }

    private String md5Hash(String input) {
        return DigestUtils.md5DigestAsHex(input.getBytes(StandardCharsets.UTF_8));
    }
}