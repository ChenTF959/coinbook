package com.coinbook.controller;

import com.coinbook.common.Result;
import com.coinbook.dto.CategoryStatsVO;
import com.coinbook.dto.StatsOverviewVO;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;

    @GetMapping("/overview")
    public Result<StatsOverviewVO> overview(@RequestParam String month) {
        Long userId = SecurityUtils.getCurrentUserId();
        StatsOverviewVO overview = statsService.getOverview(userId, month);
        return Result.success(overview);
    }

    @GetMapping("/category")
    public Result<List<CategoryStatsVO>> category(@RequestParam Integer transType,
                                                   @RequestParam String startDate,
                                                   @RequestParam String endDate) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<CategoryStatsVO> stats = statsService.getCategoryStats(userId, transType, startDate, endDate);
        return Result.success(stats);
    }

    @GetMapping("/trend")
    public Result<List<Map<String, Object>>> trend(@RequestParam String startDate,
                                                    @RequestParam String endDate) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<Map<String, Object>> trend = statsService.getTrend(userId, startDate, endDate);
        return Result.success(trend);
    }
}