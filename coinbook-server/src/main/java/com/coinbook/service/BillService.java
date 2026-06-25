package com.coinbook.service;

import com.coinbook.common.PageResult;
import com.coinbook.dto.BatchOperationRequest;
import com.coinbook.dto.BillCreateRequest;
import com.coinbook.dto.BillQueryRequest;
import com.coinbook.dto.BillUpdateRequest;
import com.coinbook.entity.Bill;

import java.util.List;
import java.util.Map;

public interface BillService {

    /**
     * 创建账单
     */
    Bill createBill(BillCreateRequest request, Long userId);

    /**
     * 更新账单
     */
    Bill updateBill(Long id, BillUpdateRequest request, Long userId);

    /**
     * 软删除账单
     */
    void deleteBill(Long id, Long userId);

    /**
     * 查询账单详情
     */
    Bill getBillById(Long id, Long userId);

    /**
     * 分页查询账单
     */
    PageResult<Bill> queryBills(BillQueryRequest request, Long userId);

    /**
     * 批量操作（确认/分类/删除）
     */
    void batchOperation(BatchOperationRequest request, Long userId);

    /**
     * 导入同步账单
     * @return Map with keys: imported, duplicate, abnormal
     */
    Map<String, Integer> importSyncedBills(List<Bill> bills, Long userId);
}