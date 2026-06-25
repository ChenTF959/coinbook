package com.coinbook.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryStatsVO {

    private String categoryName;

    private String icon;

    private BigDecimal amount;

    private int count;

    private Double percent;
}