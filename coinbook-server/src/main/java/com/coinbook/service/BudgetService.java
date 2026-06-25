package com.coinbook.service;

import com.coinbook.dto.BudgetRequest;
import com.coinbook.entity.Budget;

import java.util.List;

public interface BudgetService {

    /**
     * 设置预算（创建或更新）
     */
    Budget setBudget(BudgetRequest request, Long userId);

    /**
     * 查询预算列表
     */
    List<Budget> getBudgets(Long userId, String month);
}