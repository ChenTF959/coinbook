package com.coinbook.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.coinbook.dto.CategoryStatsVO;
import com.coinbook.dto.StatsOverviewVO;
import com.coinbook.entity.Bill;
import com.coinbook.entity.Budget;
import com.coinbook.mapper.BillMapper;
import com.coinbook.mapper.BudgetMapper;
import com.coinbook.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StatsServiceImpl implements StatsService {

    private final BillMapper billMapper;
    private final BudgetMapper budgetMapper;

    @Override
    public StatsOverviewVO getOverview(Long userId, String month) {
        // 计算当月收支
        String startDate = month + "-01";
        String endDate = month + "-31";

        BigDecimal income = BigDecimal.ZERO;
        BigDecimal expense = BigDecimal.ZERO;

        List<Map<String, Object>> monthlyStats = billMapper.selectMonthlyStats(userId, startDate, endDate);
        for (Map<String, Object> stat : monthlyStats) {
            Integer transType = (Integer) stat.get("transType");
            BigDecimal amount = (BigDecimal) stat.get("totalAmount");
            if (amount == null) {
                amount = BigDecimal.ZERO;
            }
            if (transType != null && transType == 2) {
                income = income.add(amount);
            } else {
                expense = expense.add(amount);
            }
        }

        BigDecimal balance = income.subtract(expense);

        // 获取预算
        List<Budget> budgets = budgetMapper.selectByUserAndMonthAll(userId, month);
        BigDecimal budgetTotal = BigDecimal.ZERO;
        BigDecimal budgetUsed = BigDecimal.ZERO;
        for (Budget budget : budgets) {
            budgetTotal = budgetTotal.add(budget.getAmount());
            if (budget.getUsedAmount() != null) {
                budgetUsed = budgetUsed.add(budget.getUsedAmount());
            }
        }

        Double budgetPercent = 0.0;
        if (budgetTotal.compareTo(BigDecimal.ZERO) > 0) {
            budgetPercent = budgetUsed.multiply(new BigDecimal("100"))
                    .divide(budgetTotal, 2, java.math.RoundingMode.HALF_UP)
                    .doubleValue();
        }

        StatsOverviewVO vo = new StatsOverviewVO();
        vo.setIncome(income);
        vo.setExpense(expense);
        vo.setBalance(balance);
        vo.setBudgetTotal(budgetTotal);
        vo.setBudgetUsed(budgetUsed);
        vo.setBudgetPercent(budgetPercent);
        return vo;
    }

    @Override
    public List<CategoryStatsVO> getCategoryStats(Long userId, Integer transType, String startDate, String endDate) {
        List<Map<String, Object>> stats = billMapper.selectCategoryStats(userId, transType, startDate, endDate);

        // 计算总金额
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (Map<String, Object> stat : stats) {
            BigDecimal amount = (BigDecimal) stat.get("amount");
            if (amount != null) {
                totalAmount = totalAmount.add(amount);
            }
        }

        List<CategoryStatsVO> result = new ArrayList<>();
        for (Map<String, Object> stat : stats) {
            CategoryStatsVO vo = new CategoryStatsVO();
            vo.setCategoryName((String) stat.get("categoryName"));
            vo.setIcon((String) stat.get("icon"));
            BigDecimal amount = (BigDecimal) stat.get("amount");
            vo.setAmount(amount != null ? amount : BigDecimal.ZERO);
            Integer count = (Integer) stat.get("count");
            vo.setCount(count != null ? count : 0);

            if (totalAmount.compareTo(BigDecimal.ZERO) > 0 && amount != null) {
                vo.setPercent(amount.multiply(new BigDecimal("100"))
                        .divide(totalAmount, 2, java.math.RoundingMode.HALF_UP)
                        .doubleValue());
            } else {
                vo.setPercent(0.0);
            }

            result.add(vo);
        }

        return result;
    }

    @Override
    public List<Map<String, Object>> getTrend(Long userId, String startDate, String endDate) {
        List<Map<String, Object>> stats = billMapper.selectMonthlyStats(userId, startDate, endDate);

        // 按日期分组
        Map<String, Map<String, BigDecimal>> dailyMap = new HashMap<>();
        for (Map<String, Object> stat : stats) {
            String date = (String) stat.get("date");
            Integer transType = (Integer) stat.get("transType");
            BigDecimal amount = (BigDecimal) stat.get("totalAmount");
            if (amount == null) {
                amount = BigDecimal.ZERO;
            }

            dailyMap.computeIfAbsent(date, k -> {
                Map<String, BigDecimal> m = new HashMap<>();
                m.put("income", BigDecimal.ZERO);
                m.put("expense", BigDecimal.ZERO);
                return m;
            });

            if (transType != null && transType == 2) {
                dailyMap.get(date).put("income", dailyMap.get(date).get("income").add(amount));
            } else {
                dailyMap.get(date).put("expense", dailyMap.get(date).get("expense").add(amount));
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Map<String, BigDecimal>> entry : dailyMap.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put("date", entry.getKey());
            item.put("income", entry.getValue().get("income"));
            item.put("expense", entry.getValue().get("expense"));
            result.add(item);
        }

        // 按日期排序
        result.sort((a, b) -> {
            String dateA = (String) a.get("date");
            String dateB = (String) b.get("date");
            if (dateA == null || dateB == null) {
                return 0;
            }
            return dateA.compareTo(dateB);
        });

        return result;
    }
}