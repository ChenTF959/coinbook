package com.coinbook.controller;

import com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper;
import com.coinbook.common.Result;
import com.coinbook.entity.User;
import com.coinbook.mapper.UserMapper;
import com.coinbook.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserController {

    private final UserMapper userMapper;

    @GetMapping("/profile")
    public Result<User> profile() {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userMapper.selectById(userId);
        return Result.success(user);
    }

    @PutMapping("/profile")
    public Result<User> updateProfile(@RequestBody Map<String, Object> updates) {
        Long userId = SecurityUtils.getCurrentUserId();
        UpdateWrapper<User> wrapper = new UpdateWrapper<>();
        wrapper.eq("id", userId);
        updates.forEach((key, value) -> {
            if (!"id".equals(key) && !"phone".equals(key) && !"password_hash".equals(key)) {
                wrapper.set(key, value);
            }
        });
        userMapper.update(null, wrapper);
        User user = userMapper.selectById(userId);
        return Result.success(user);
    }
}