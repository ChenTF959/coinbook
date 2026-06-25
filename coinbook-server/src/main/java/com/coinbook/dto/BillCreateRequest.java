package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class BillCreateRequest {

    @NotNull(message = "金额不能为空")
    private BigDecimal amount;

    @NotNull(message = "交易类型不能为空")
    private Integer transType;

    @NotBlank(message = "交易时间不能为空")
    private String transTime;

    private Integer categoryId;

    private Long accountId;

    private String merchant;

    private String remark;
}