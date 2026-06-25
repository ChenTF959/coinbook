package com.coinbook.service;

import com.coinbook.dto.CategoryStatsVO;
import com.coinbook.dto.StatsOverviewVO;

import java.util.List;
import java.util.Map;

public interface StatsService {

    /**
     * 获取总览统计
     */
    StatsOverviewVO getOverview(Long userId, String month);

    /**
     * 获取分类统计
     */
    List<CategoryStatsVO> getCategoryStats(Long userId, Integer transType, String startDate, String endDate);

    /**
     * 获取趋势数据（每日收支）
     */
    List<Map<String, Object>> getTrend(Long userId, String startDate, String endDate);
}