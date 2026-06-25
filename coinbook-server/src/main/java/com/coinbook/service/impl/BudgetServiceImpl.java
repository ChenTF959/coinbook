package com.coinbook.service.impl;

import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.BudgetRequest;
import com.coinbook.entity.Budget;
import com.coinbook.mapper.BudgetMapper;
import com.coinbook.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BudgetServiceImpl implements BudgetService {

    private final BudgetMapper budgetMapper;

    @Override
    @Transactional
    public Budget setBudget(BudgetRequest request, Long userId) {
        // 查找是否已存在该月份该类别的预算
        Budget existing = budgetMapper.selectByUserAndMonth(userId, request.getCategoryId(), request.getMonth());

        if (existing != null) {
            // 更新已有预算
            existing.setAmount(request.getAmount());
            existing.setUpdatedAt(LocalDateTime.now());
            budgetMapper.updateById(existing);
            return existing;
        }

        // 创建新预算
        Budget budget = new Budget();
        budget.setUserId(userId);
        budget.setCategoryId(request.getCategoryId());
        budget.setAmount(request.getAmount());
        budget.setMonth(request.getMonth());
        budget.setUsedAmount(BigDecimal.ZERO);
        budget.setIsOver(0);
        budget.setCreatedAt(LocalDateTime.now());
        budget.setUpdatedAt(LocalDateTime.now());

        budgetMapper.insert(budget);
        return budget;
    }

    @Override
    public List<Budget> getBudgets(Long userId, String month) {
        return budgetMapper.selectByUserAndMonthAll(userId, month);
    }
}