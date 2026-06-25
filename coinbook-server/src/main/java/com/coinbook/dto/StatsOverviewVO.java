package com.coinbook.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StatsOverviewVO {

    private BigDecimal income;

    private BigDecimal expense;

    private BigDecimal balance;

    private BigDecimal budgetTotal;

    private BigDecimal budgetUsed;

    private Double budgetPercent;
}