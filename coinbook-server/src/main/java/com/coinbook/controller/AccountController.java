package com.coinbook.controller;

import com.coinbook.common.Result;
import com.coinbook.dto.AccountRequest;
import com.coinbook.entity.Account;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    public Result<Account> create(@Valid @RequestBody AccountRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Account account = accountService.createAccount(request, userId);
        return Result.success(account);
    }

    @GetMapping
    public Result<List<Account>> list() {
        Long userId = SecurityUtils.getCurrentUserId();
        List<Account> accounts = accountService.getAccounts(userId);
        return Result.success(accounts);
    }

    @PutMapping("/{id}")
    public Result<Account> update(@PathVariable Long id, @Valid @RequestBody AccountRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Account account = accountService.updateAccount(id, request, userId);
        return Result.success(account);
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        accountService.deleteAccount(id, userId);
        return Result.success("删除成功");
    }
}