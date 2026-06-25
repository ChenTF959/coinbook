package com.coinbook.service;

import com.coinbook.common.PageResult;
import com.coinbook.dto.ClassifyRuleRequest;
import com.coinbook.dto.SyncExecuteRequest;
import com.coinbook.dto.SyncResultVO;
import com.coinbook.dto.SyncSettingUpdateRequest;
import com.coinbook.entity.ClassifyRule;
import com.coinbook.entity.SyncSetting;
import com.coinbook.entity.SyncTask;

import java.util.List;

public interface SyncService {

    /**
     * 执行同步（异步）
     */
    Long executeSync(SyncExecuteRequest request, Long userId);

    /**
     * 获取同步进度
     */
    SyncTask getSyncProgress(Long taskId);

    /**
     * 获取同步结果
     */
    SyncResultVO getSyncResult(Long taskId);

    /**
     * 分页查询同步历史
     */
    PageResult<SyncTask> getSyncHistory(int page, int size, Long userId, String platform);

    /**
     * 获取同步设置
     */
    SyncSetting getSyncSettings(Long userId);

    /**
     * 更新同步设置
     */
    void updateSyncSettings(SyncSettingUpdateRequest request, Long userId);

    /**
     * 添加分类规则
     */
    ClassifyRule addClassifyRule(ClassifyRuleRequest request, Long userId);

    /**
     * 更新分类规则
     */
    ClassifyRule updateClassifyRule(Long id, ClassifyRuleRequest request, Long userId);

    /**
     * 删除分类规则
     */
    void deleteClassifyRule(Long id, Long userId);

    /**
     * 获取所有启用的分类规则
     */
    List<ClassifyRule> getClassifyRules(Long userId);
}