package com.coinbook.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.coinbook.common.PageResult;
import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.ClassifyRuleRequest;
import com.coinbook.dto.SyncExecuteRequest;
import com.coinbook.dto.SyncResultVO;
import com.coinbook.dto.SyncSettingUpdateRequest;
import com.coinbook.entity.ClassifyRule;
import com.coinbook.entity.SyncSetting;
import com.coinbook.entity.SyncTask;
import com.coinbook.mapper.ClassifyRuleMapper;
import com.coinbook.mapper.SyncSettingMapper;
import com.coinbook.mapper.SyncTaskMapper;
import com.coinbook.service.SyncService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SyncServiceImpl implements SyncService {

    private static final Logger log = LoggerFactory.getLogger(SyncServiceImpl.class);
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final SyncTaskMapper syncTaskMapper;
    private final SyncSettingMapper syncSettingMapper;
    private final ClassifyRuleMapper classifyRuleMapper;

    @Override
    @Async
    public Long executeSync(SyncExecuteRequest request, Long userId) {
        // 创建同步任务
        SyncTask task = new SyncTask();
        task.setUserId(userId);
        task.setPlatform(request.getPlatform());
        task.setStatus("RUNNING");
        task.setProgressPercent(0);
        task.setImportedCount(0);
        task.setDuplicateCount(0);
        task.setAbnormalCount(0);
        task.setTotalFetched(0);
        task.setStartedAt(LocalDateTime.now());
        task.setCreatedAt(LocalDateTime.now());

        // 计算时间范围
        computeTimeRange(task, request);

        syncTaskMapper.insert(task);

        try {
            // Mock: 调用第三方平台API获取账单数据
            log.info("Mock: 开始同步 {} 平台账单数据, userId={}, taskId={}", request.getPlatform(), userId, task.getId());
            mockFetchBills(task, request.getPlatform());

            // 更新任务状态为完成
            task.setStatus("COMPLETED");
            task.setProgressPercent(100);
            task.setFinishedAt(LocalDateTime.now());
            syncTaskMapper.updateById(task);

            log.info("Mock: 同步完成, taskId={}, imported={}, duplicate={}, abnormal={}",
                    task.getId(), task.getImportedCount(), task.getDuplicateCount(), task.getAbnormalCount());
        } catch (Exception e) {
            log.error("同步失败, taskId={}: {}", task.getId(), e.getMessage());
            task.setStatus("FAILED");
            task.setErrorMessage(e.getMessage());
            task.setFinishedAt(LocalDateTime.now());
            syncTaskMapper.updateById(task);
        }

        return task.getId();
    }

    @Override
    public SyncTask getSyncProgress(Long taskId) {
        SyncTask task = syncTaskMapper.selectById(taskId);
        if (task == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "同步任务不存在");
        }
        return task;
    }

    @Override
    public SyncResultVO getSyncResult(Long taskId) {
        SyncTask task = syncTaskMapper.selectById(taskId);
        if (task == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "同步任务不存在");
        }

        SyncResultVO vo = new SyncResultVO();
        vo.setTaskId(task.getId());
        vo.setPlatform(task.getPlatform());
        vo.setStatus(task.getStatus());
        vo.setImportedCount(task.getImportedCount() != null ? task.getImportedCount() : 0);
        vo.setDuplicateCount(task.getDuplicateCount() != null ? task.getDuplicateCount() : 0);
        vo.setAbnormalCount(task.getAbnormalCount() != null ? task.getAbnormalCount() : 0);
        vo.setTotalFetched(task.getTotalFetched() != null ? task.getTotalFetched() : 0);
        vo.setTimeRangeStart(task.getTimeRangeStart() != null ? task.getTimeRangeStart().format(FORMATTER) : null);
        vo.setTimeRangeEnd(task.getTimeRangeEnd() != null ? task.getTimeRangeEnd().format(FORMATTER) : null);
        vo.setStartedAt(task.getStartedAt() != null ? task.getStartedAt().format(FORMATTER) : null);
        vo.setFinishedAt(task.getFinishedAt() != null ? task.getFinishedAt().format(FORMATTER) : null);
        return vo;
    }

    @Override
    public PageResult<SyncTask> getSyncHistory(int page, int size, Long userId, String platform) {
        Page<SyncTask> pageParam = new Page<>(page, size);
        IPage<SyncTask> result = syncTaskMapper.selectByUserAndPlatform(pageParam, userId, platform);
        return new PageResult<>(result.getRecords(), (int) result.getCurrent(), (int) result.getSize(), result.getTotal());
    }

    @Override
    public SyncSetting getSyncSettings(Long userId) {
        SyncSetting setting = syncSettingMapper.selectByUserId(userId);
        if (setting == null) {
            // 返回默认设置
            setting = new SyncSetting();
            setting.setUserId(userId);
            setting.setSyncFrequency(1);
            setting.setSyncDay(1);
            setting.setSyncTime(LocalTime.of(8, 0));
            setting.setSyncTransfer(1);
            setting.setSyncRefund(1);
            setting.setSyncRedpacket(1);
            setting.setSyncInvestment(0);
            setting.setAutoConfirm(0);
        }
        return setting;
    }

    @Override
    @Transactional
    public void updateSyncSettings(SyncSettingUpdateRequest request, Long userId) {
        SyncSetting setting = syncSettingMapper.selectByUserId(userId);
        if (setting == null) {
            setting = new SyncSetting();
            setting.setUserId(userId);
            setting.setCreatedAt(LocalDateTime.now());
        }

        if (request.getSyncFrequency() != null) {
            setting.setSyncFrequency(request.getSyncFrequency());
        }
        if (request.getSyncDay() != null) {
            setting.setSyncDay(request.getSyncDay());
        }
        if (request.getSyncTime() != null) {
            setting.setSyncTime(LocalTime.parse(request.getSyncTime()));
        }
        if (request.getSyncTransfer() != null) {
            setting.setSyncTransfer(request.getSyncTransfer());
        }
        if (request.getSyncRefund() != null) {
            setting.setSyncRefund(request.getSyncRefund());
        }
        if (request.getSyncRedpacket() != null) {
            setting.setSyncRedpacket(request.getSyncRedpacket());
        }
        if (request.getSyncInvestment() != null) {
            setting.setSyncInvestment(request.getSyncInvestment());
        }
        if (request.getAutoConfirm() != null) {
            setting.setAutoConfirm(request.getAutoConfirm());
        }
        setting.setUpdatedAt(LocalDateTime.now());

        if (setting.getId() == null) {
            syncSettingMapper.insert(setting);
        } else {
            syncSettingMapper.updateById(setting);
        }
    }

    @Override
    @Transactional
    public ClassifyRule addClassifyRule(ClassifyRuleRequest request, Long userId) {
        ClassifyRule rule = new ClassifyRule();
        rule.setUserId(userId);
        rule.setRuleName(request.getRuleName());
        rule.setMatchType(request.getMatchType());
        rule.setMatchKeywords(request.getMatchKeywords());
        rule.setAmountMin(request.getAmountMin());
        rule.setAmountMax(request.getAmountMax());
        rule.setTargetCategoryId(request.getTargetCategoryId());
        rule.setPriority(request.getPriority() != null ? request.getPriority() : 0);
        rule.setIsEnabled(1);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        classifyRuleMapper.insert(rule);
        return rule;
    }

    @Override
    @Transactional
    public ClassifyRule updateClassifyRule(Long id, ClassifyRuleRequest request, Long userId) {
        ClassifyRule rule = classifyRuleMapper.selectById(id);
        if (rule == null || !rule.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "分类规则不存在");
        }

        rule.setRuleName(request.getRuleName());
        rule.setMatchType(request.getMatchType());
        rule.setMatchKeywords(request.getMatchKeywords());
        rule.setAmountMin(request.getAmountMin());
        rule.setAmountMax(request.getAmountMax());
        rule.setTargetCategoryId(request.getTargetCategoryId());
        if (request.getPriority() != null) {
            rule.setPriority(request.getPriority());
        }
        rule.setUpdatedAt(LocalDateTime.now());

        classifyRuleMapper.updateById(rule);
        return rule;
    }

    @Override
    @Transactional
    public void deleteClassifyRule(Long id, Long userId) {
        ClassifyRule rule = classifyRuleMapper.selectById(id);
        if (rule == null || !rule.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.NOT_FOUND, "分类规则不存在");
        }
        classifyRuleMapper.deleteById(id);
    }

    @Override
    public List<ClassifyRule> getClassifyRules(Long userId) {
        return classifyRuleMapper.selectEnabledByUser(userId);
    }

    /**
     * 计算同步时间范围
     */
    private void computeTimeRange(SyncTask task, SyncExecuteRequest request) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start = null;
        LocalDateTime end = now;

        switch (request.getTimeRange()) {
            case "THIS_WEEK":
                start = now.with(java.time.DayOfWeek.MONDAY).withHour(0).withMinute(0).withSecond(0);
                break;
            case "THIS_MONTH":
                start = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
                break;
            case "THIS_QUARTER":
                int month = now.getMonthValue();
                int quarterStartMonth = ((month - 1) / 3) * 3 + 1;
                start = now.withMonth(quarterStartMonth).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
                break;
            case "CUSTOM":
                if (request.getStartDate() != null) {
                    start = LocalDateTime.parse(request.getStartDate() + " 00:00:00", FORMATTER);
                }
                if (request.getEndDate() != null) {
                    end = LocalDateTime.parse(request.getEndDate() + " 23:59:59", FORMATTER);
                }
                break;
            default:
                start = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
                break;
        }

        task.setTimeRangeStart(start);
        task.setTimeRangeEnd(end);
    }

    /**
     * Mock: 模拟从第三方平台拉取账单数据
     */
    private void mockFetchBills(SyncTask task, String platform) {
        // Mock: 模拟异步拉取过程
        try {
            // 模拟更新进度
            for (int i = 0; i <= 100; i += 20) {
                task.setProgressPercent(i);
                syncTaskMapper.updateById(task);
                Thread.sleep(500);
            }

            // Mock: 模拟拉取到的数据量
            task.setTotalFetched(50);
            task.setImportedCount(45);
            task.setDuplicateCount(3);
            task.setAbnormalCount(2);
            syncTaskMapper.updateById(task);

            // TODO: 实际实现时，此处应调用支付宝/微信API获取账单
            // Alipay API: 调用 alipay.trade.query 等接口
            // WeChat API: 调用 /v3/bill/tradebill 等接口
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Mock fetch interrupted: {}", e.getMessage());
        }
    }
}