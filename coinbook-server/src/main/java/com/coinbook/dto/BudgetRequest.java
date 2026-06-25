package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class BudgetRequest {

    private Integer categoryId;

    @NotNull(message = "预算金额不能为空")
    private BigDecimal amount;

    @NotBlank(message = "预算月份不能为空")
    private String month;
}