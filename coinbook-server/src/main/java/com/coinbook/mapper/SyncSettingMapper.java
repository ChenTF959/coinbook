package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.coinbook.entity.SyncSetting;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface SyncSettingMapper extends BaseMapper<SyncSetting> {

    SyncSetting selectByUserId(@Param("userId") Long userId);
}