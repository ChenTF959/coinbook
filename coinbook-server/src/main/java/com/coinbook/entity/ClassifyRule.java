package com.coinbook.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName("tb_classify_rule")
public class ClassifyRule {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String ruleName;

    private Integer matchType;

    private String matchKeywords;

    private BigDecimal amountMin;

    private BigDecimal amountMax;

    private Integer targetCategoryId;

    private Integer priority;

    private Integer isEnabled;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}