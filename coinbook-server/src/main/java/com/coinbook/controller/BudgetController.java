package com.coinbook.controller;

import com.coinbook.common.Result;
import com.coinbook.dto.BudgetRequest;
import com.coinbook.entity.Budget;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @PostMapping
    public Result<Budget> set(@Valid @RequestBody BudgetRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Budget budget = budgetService.setBudget(request, userId);
        return Result.success(budget);
    }

    @GetMapping
    public Result<List<Budget>> get(@RequestParam String month) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<Budget> budgets = budgetService.getBudgets(userId, month);
        return Result.success(budgets);
    }
}