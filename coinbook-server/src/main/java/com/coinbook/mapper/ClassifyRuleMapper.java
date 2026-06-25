package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.coinbook.entity.ClassifyRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ClassifyRuleMapper extends BaseMapper<ClassifyRule> {

    List<ClassifyRule> selectEnabledByUser(@Param("userId") Long userId);
}