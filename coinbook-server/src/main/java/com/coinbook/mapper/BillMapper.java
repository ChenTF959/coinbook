package com.coinbook.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.coinbook.entity.Bill;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BillMapper extends BaseMapper<Bill> {

    Bill selectByExtOrderNo(@Param("extOrderNo") String extOrderNo, @Param("userId") Long userId);

    IPage<Bill> selectPageWithCondition(Page<Bill> page,
                                        @Param("userId") Long userId,
                                        @Param("type") Integer transType,
                                        @Param("categoryId") Integer categoryId,
                                        @Param("startDate") String startDate,
                                        @Param("endDate") String endDate,
                                        @Param("keyword") String keyword,
                                        @Param("status") Integer status,
                                        @Param("sortBy") String sortBy,
                                        @Param("sortOrder") String sortOrder);

    List<Map<String, Object>> selectMonthlyStats(@Param("userId") Long userId,
                                                  @Param("startDate") String startDate,
                                                  @Param("endDate") String endDate);

    List<Map<String, Object>> selectCategoryStats(@Param("userId") Long userId,
                                                   @Param("transType") Integer transType,
                                                   @Param("startDate") String startDate,
                                                   @Param("endDate") String endDate);
}