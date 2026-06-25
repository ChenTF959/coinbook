package com.coinbook.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName("tb_auth_token")
public class AuthToken {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String platform;

    private String accessToken;

    private String refreshToken;

    private LocalDateTime expiresAt;

    private LocalDateTime refreshExpiresAt;

    private String scope;

    private String platformUserId;

    private Integer status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}