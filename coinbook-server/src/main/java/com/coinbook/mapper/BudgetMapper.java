package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.coinbook.entity.Budget;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface BudgetMapper extends BaseMapper<Budget> {

    Budget selectByUserAndMonth(@Param("userId") Long userId,
                                @Param("categoryId") Integer categoryId,
                                @Param("month") String month);

    List<Budget> selectByUserAndMonthAll(@Param("userId") Long userId,
                                          @Param("month") String month);
}