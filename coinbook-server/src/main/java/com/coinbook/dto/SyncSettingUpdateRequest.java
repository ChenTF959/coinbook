package com.coinbook.dto;

import lombok.Data;

@Data
public class SyncSettingUpdateRequest {

    private Integer syncFrequency;

    private Integer syncDay;

    private String syncTime;

    private Integer syncTransfer;

    private Integer syncRefund;

    private Integer syncRedpacket;

    private Integer syncInvestment;

    private Integer autoConfirm;
}