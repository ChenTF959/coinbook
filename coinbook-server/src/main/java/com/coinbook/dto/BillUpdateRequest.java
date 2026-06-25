package com.coinbook.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BillUpdateRequest {

    private BigDecimal amount;

    private Integer transType;

    private String transTime;

    private Integer categoryId;

    private Long accountId;

    private String merchant;

    private String remark;
}