package com.coinbook.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName("tb_sync_setting")
public class SyncSetting {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Integer syncFrequency;

    private Integer syncDay;

    private LocalTime syncTime;

    private Integer syncTransfer;

    private Integer syncRefund;

    private Integer syncRedpacket;

    private Integer syncInvestment;

    private Integer autoConfirm;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}