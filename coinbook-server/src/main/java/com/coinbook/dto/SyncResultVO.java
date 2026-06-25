package com.coinbook.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SyncResultVO {

    private Long taskId;

    private String platform;

    private String status;

    private int importedCount;

    private int duplicateCount;

    private int abnormalCount;

    private int totalFetched;

    private String timeRangeStart;

    private String timeRangeEnd;

    private String startedAt;

    private String finishedAt;
}