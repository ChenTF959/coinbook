package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.coinbook.entity.SyncTask;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface SyncTaskMapper extends BaseMapper<SyncTask> {

    IPage<SyncTask> selectByUserAndPlatform(Page<SyncTask> page,
                                             @Param("userId") Long userId,
                                             @Param("platform") String platform);
}