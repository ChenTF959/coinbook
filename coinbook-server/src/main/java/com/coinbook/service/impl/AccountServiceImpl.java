package com.coinbook.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.AccountRequest;
import com.coinbook.entity.Account;
import com.coinbook.mapper.AccountMapper;
import com.coinbook.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountMapper accountMapper;

    @Override
    @Transactional
    public Account createAccount(AccountRequest request, Long userId) {
        Account account = new Account();
        account.setUserId(userId);
        account.setName(request.getName());
        account.setType(request.getType());
        account.setBalance(request.getBalance() != null ? request.getBalance() : java.math.BigDecimal.ZERO);
        account.setIcon(request.getIcon());
        account.setIsDefault(request.getIsDefault() != null ? request.getIsDefault() : 0);
        account.setSortOrder(0);
        account.setCreatedAt(LocalDateTime.now());
        account.setUpdatedAt(LocalDateTime.now());

        accountMapper.insert(account);
        return account;
    }

    @Override
    @Transactional
    public Account updateAccount(Long id, AccountRequest request, Long userId) {
        Account account = accountMapper.selectById(id);
        if (account == null || !account.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "账户不存在");
        }

        account.setName(request.getName());
        account.setType(request.getType());
        if (request.getBalance() != null) {
            account.setBalance(request.getBalance());
        }
        if (request.getIcon() != null) {
            account.setIcon(request.getIcon());
        }
        if (request.getIsDefault() != null) {
            account.setIsDefault(request.getIsDefault());
        }
        account.setUpdatedAt(LocalDateTime.now());

        accountMapper.updateById(account);
        return account;
    }

    @Override
    @Transactional
    public void deleteAccount(Long id, Long userId) {
        Account account = accountMapper.selectById(id);
        if (account == null || !account.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "账户不存在");
        }
        accountMapper.deleteById(id);
    }

    @Override
    public List<Account> getAccounts(Long userId) {
        return accountMapper.selectByUserId(userId);
    }
}