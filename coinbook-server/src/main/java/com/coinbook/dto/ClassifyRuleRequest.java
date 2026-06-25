package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class ClassifyRuleRequest {

    @NotBlank(message = "规则名称不能为空")
    private String ruleName;

    @NotNull(message = "匹配类型不能为空")
    private Integer matchType;

    private String matchKeywords;

    private BigDecimal amountMin;

    private BigDecimal amountMax;

    @NotNull(message = "目标分类不能为空")
    private Integer targetCategoryId;

    private Integer priority;
}