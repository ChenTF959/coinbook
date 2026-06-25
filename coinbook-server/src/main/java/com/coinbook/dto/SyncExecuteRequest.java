package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;

@Data
public class SyncExecuteRequest {

    @NotBlank(message = "平台不能为空")
    private String platform;

    @NotBlank(message = "时间范围不能为空")
    private String timeRange;

    private String startDate;

    private String endDate;
}