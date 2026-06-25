package com.coinbook.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.coinbook.common.PageResult;
import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.BatchOperationRequest;
import com.coinbook.dto.BillCreateRequest;
import com.coinbook.dto.BillQueryRequest;
import com.coinbook.dto.BillUpdateRequest;
import com.coinbook.entity.Bill;
import com.coinbook.mapper.BillMapper;
import com.coinbook.service.BillService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BillServiceImpl implements BillService {

    private static final Logger log = LoggerFactory.getLogger(BillServiceImpl.class);
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final BillMapper billMapper;

    @Override
    @Transactional
    public Bill createBill(BillCreateRequest request, Long userId) {
        Bill bill = new Bill();
        bill.setUserId(userId);
        bill.setAmount(request.getAmount());
        bill.setTransType(request.getTransType());
        bill.setTransTime(LocalDateTime.parse(request.getTransTime(), FORMATTER));
        bill.setCategoryId(request.getCategoryId());
        bill.setAccountId(request.getAccountId());
        bill.setMerchant(request.getMerchant());
        bill.setRemark(request.getRemark());
        bill.setSource(1); // 1=手动录入
        bill.setStatus(1); // 1=正常
        bill.setCreatedAt(LocalDateTime.now());
        bill.setUpdatedAt(LocalDateTime.now());

        billMapper.insert(bill);
        return bill;
    }

    @Override
    @Transactional
    public Bill updateBill(Long id, BillUpdateRequest request, Long userId) {
        Bill bill = billMapper.selectById(id);
        if (bill == null || !bill.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.BILL_NOT_FOUND);
        }

        if (request.getAmount() != null) {
            bill.setAmount(request.getAmount());
        }
        if (request.getTransType() != null) {
            bill.setTransType(request.getTransType());
        }
        if (StringUtils.hasText(request.getTransTime())) {
            bill.setTransTime(LocalDateTime.parse(request.getTransTime(), FORMATTER));
        }
        if (request.getCategoryId() != null) {
            bill.setCategoryId(request.getCategoryId());
        }
        if (request.getAccountId() != null) {
            bill.setAccountId(request.getAccountId());
        }
        if (request.getMerchant() != null) {
            bill.setMerchant(request.getMerchant());
        }
        if (request.getRemark() != null) {
            bill.setRemark(request.getRemark());
        }
        bill.setUpdatedAt(LocalDateTime.now());

        billMapper.updateById(bill);
        return bill;
    }

    @Override
    @Transactional
    public void deleteBill(Long id, Long userId) {
        Bill bill = billMapper.selectById(id);
        if (bill == null || !bill.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.BILL_NOT_FOUND);
        }
        billMapper.deleteById(id);
    }

    @Override
    public Bill getBillById(Long id, Long userId) {
        Bill bill = billMapper.selectById(id);
        if (bill == null || !bill.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.BILL_NOT_FOUND);
        }
        return bill;
    }

    @Override
    public PageResult<Bill> queryBills(BillQueryRequest request, Long userId) {
        Page<Bill> page = new Page<>(request.getPage(), request.getSize());
        IPage<Bill> result = billMapper.selectPageWithCondition(
                page,
                userId,
                request.getType(),
                request.getCategoryId(),
                request.getStartDate(),
                request.getEndDate(),
                request.getKeyword(),
                request.getStatus(),
                request.getSortBy(),
                request.getSortOrder()
        );
        return new PageResult<>(result.getRecords(), (int) result.getCurrent(), (int) result.getSize(), result.getTotal());
    }

    @Override
    @Transactional
    public void batchOperation(BatchOperationRequest request, Long userId) {
        List<Long> ids = request.getIds();
        String operation = request.getOperation();

        LambdaQueryWrapper<Bill> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(Bill::getId, ids)
                .eq(Bill::getUserId, userId);
        List<Bill> bills = billMapper.selectList(wrapper);

        if (bills.isEmpty()) {
            throw new BusinessException(ErrorCode.BILL_NOT_FOUND, "未找到匹配的账单");
        }

        switch (operation) {
            case "confirm":
                for (Bill bill : bills) {
                    bill.setStatus(1);
                    bill.setUpdatedAt(LocalDateTime.now());
                    billMapper.updateById(bill);
                }
                break;
            case "classify":
                if (request.getCategoryId() == null) {
                    throw new BusinessException(ErrorCode.BAD_REQUEST, "分类操作需要指定categoryId");
                }
                for (Bill bill : bills) {
                    bill.setCategoryId(request.getCategoryId());
                    bill.setUpdatedAt(LocalDateTime.now());
                    billMapper.updateById(bill);
                }
                break;
            case "delete":
                for (Bill bill : bills) {
                    billMapper.deleteById(bill.getId());
                }
                break;
            default:
                throw new BusinessException(ErrorCode.BAD_REQUEST, "不支持的操作类型: " + operation);
        }
    }

    @Override
    @Transactional
    public Map<String, Integer> importSyncedBills(List<Bill> bills, Long userId) {
        int imported = 0;
        int duplicate = 0;
        int abnormal = 0;

        for (Bill bill : bills) {
            try {
                // 检查是否已存在（通过外部订单号去重）
                if (StringUtils.hasText(bill.getExtOrderNo())) {
                    Bill existing = billMapper.selectByExtOrderNo(bill.getExtOrderNo(), userId);
                    if (existing != null) {
                        duplicate++;
                        continue;
                    }
                }

                bill.setUserId(userId);
                bill.setSource(2); // 2=同步导入
                bill.setStatus(0); // 0=待确认
                bill.setCreatedAt(LocalDateTime.now());
                bill.setUpdatedAt(LocalDateTime.now());
                billMapper.insert(bill);
                imported++;
            } catch (Exception e) {
                log.error("导入账单失败: {}", e.getMessage());
                abnormal++;
            }
        }

        Map<String, Integer> result = new HashMap<>();
        result.put("imported", imported);
        result.put("duplicate", duplicate);
        result.put("abnormal", abnormal);
        return result;
    }
}