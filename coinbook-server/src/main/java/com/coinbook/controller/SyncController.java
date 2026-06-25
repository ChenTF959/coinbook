package com.coinbook.controller;

import com.coinbook.common.PageResult;
import com.coinbook.common.Result;
import com.coinbook.dto.ClassifyRuleRequest;
import com.coinbook.dto.SyncExecuteRequest;
import com.coinbook.dto.SyncResultVO;
import com.coinbook.dto.SyncSettingUpdateRequest;
import com.coinbook.entity.ClassifyRule;
import com.coinbook.entity.SyncSetting;
import com.coinbook.entity.SyncTask;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.SyncService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/sync")
@RequiredArgsConstructor
public class SyncController {

    private final SyncService syncService;

    @PostMapping("/execute")
    public Result<Long> execute(@Valid @RequestBody SyncExecuteRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Long taskId = syncService.executeSync(request, userId);
        return Result.success(taskId);
    }

    @GetMapping("/progress/{taskId}")
    public Result<SyncTask> progress(@PathVariable Long taskId) {
        SyncTask syncTask = syncService.getSyncProgress(taskId);
        return Result.success(syncTask);
    }

    @GetMapping("/result/{taskId}")
    public Result<SyncResultVO> result(@PathVariable Long taskId) {
        SyncResultVO syncResult = syncService.getSyncResult(taskId);
        return Result.success(syncResult);
    }

    @GetMapping("/history")
    public Result<PageResult<SyncTask>> history(@RequestParam(defaultValue = "1") int page,
                                                 @RequestParam(defaultValue = "20") int size,
                                                 @RequestParam(required = false) String platform) {
        Long userId = SecurityUtils.getCurrentUserId();
        PageResult<SyncTask> pageResult = syncService.getSyncHistory(page, size, userId, platform);
        return Result.success(pageResult);
    }

    @GetMapping("/settings")
    public Result<SyncSetting> getSettings() {
        Long userId = SecurityUtils.getCurrentUserId();
        SyncSetting setting = syncService.getSyncSettings(userId);
        return Result.success(setting);
    }

    @PutMapping("/settings")
    public Result<String> updateSettings(@Valid @RequestBody SyncSettingUpdateRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        syncService.updateSyncSettings(request, userId);
        return Result.success("更新成功");
    }

    @GetMapping("/classify-rules")
    public Result<List<ClassifyRule>> getClassifyRules() {
        Long userId = SecurityUtils.getCurrentUserId();
        List<ClassifyRule> rules = syncService.getClassifyRules(userId);
        return Result.success(rules);
    }

    @PostMapping("/classify-rules")
    public Result<ClassifyRule> addClassifyRule(@Valid @RequestBody ClassifyRuleRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        ClassifyRule rule = syncService.addClassifyRule(request, userId);
        return Result.success(rule);
    }

    @PutMapping("/classify-rules/{id}")
    public Result<ClassifyRule> updateClassifyRule(@PathVariable Long id,
                                                    @Valid @RequestBody ClassifyRuleRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        ClassifyRule rule = syncService.updateClassifyRule(id, request, userId);
        return Result.success(rule);
    }

    @DeleteMapping("/classify-rules/{id}")
    public Result<String> deleteClassifyRule(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        syncService.deleteClassifyRule(id, userId);
        return Result.success("删除成功");
    }
}