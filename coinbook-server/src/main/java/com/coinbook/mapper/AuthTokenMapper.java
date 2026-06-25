package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.coinbook.entity.AuthToken;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface AuthTokenMapper extends BaseMapper<AuthToken> {

    AuthToken selectByUserAndPlatform(@Param("userId") Long userId, @Param("platform") String platform);
}