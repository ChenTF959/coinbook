package com.coinbook.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName("tb_sync_task")
public class SyncTask {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String platform;

    private String status;

    private LocalDateTime timeRangeStart;

    private LocalDateTime timeRangeEnd;

    private Integer totalFetched;

    private Integer importedCount;

    private Integer duplicateCount;

    private Integer abnormalCount;

    private Integer progressPercent;

    private String errorMessage;

    private LocalDateTime startedAt;

    private LocalDateTime finishedAt;

    private LocalDateTime createdAt;
}