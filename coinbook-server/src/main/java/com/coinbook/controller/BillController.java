package com.coinbook.controller;

import com.coinbook.common.PageResult;
import com.coinbook.common.Result;
import com.coinbook.dto.BatchOperationRequest;
import com.coinbook.dto.BillCreateRequest;
import com.coinbook.dto.BillQueryRequest;
import com.coinbook.dto.BillUpdateRequest;
import com.coinbook.entity.Bill;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.BillService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/v1/bills")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;

    @PostMapping
    public Result<Bill> create(@Valid @RequestBody BillCreateRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Bill bill = billService.createBill(request, userId);
        return Result.success(bill);
    }

    @GetMapping
    public Result<PageResult<Bill>> query(@Valid BillQueryRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        PageResult<Bill> pageResult = billService.queryBills(request, userId);
        return Result.success(pageResult);
    }

    @GetMapping("/{id}")
    public Result<Bill> getById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        Bill bill = billService.getBillById(id, userId);
        return Result.success(bill);
    }

    @PutMapping("/{id}")
    public Result<Bill> update(@PathVariable Long id, @Valid @RequestBody BillUpdateRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Bill bill = billService.updateBill(id, request, userId);
        return Result.success(bill);
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        billService.deleteBill(id, userId);
        return Result.success("删除成功");
    }

    @PostMapping("/batch")
    public Result<String> batch(@Valid @RequestBody BatchOperationRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        billService.batchOperation(request, userId);
        return Result.success("操作成功");
    }
}