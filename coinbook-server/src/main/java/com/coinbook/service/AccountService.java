package com.coinbook.service;

import com.coinbook.dto.AccountRequest;
import com.coinbook.entity.Account;

import java.util.List;

public interface AccountService {

    /**
     * 创建账户
     */
    Account createAccount(AccountRequest request, Long userId);

    /**
     * 更新账户
     */
    Account updateAccount(Long id, AccountRequest request, Long userId);

    /**
     * 删除账户
     */
    void deleteAccount(Long id, Long userId);

    /**
     * 查询账户列表
     */
    List<Account> getAccounts(Long userId);
}