package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

@Data
public class CategoryRequest {

    @NotBlank(message = "分类名称不能为空")
    private String name;

    private String icon;

    @NotNull(message = "交易类型不能为空")
    private Integer transType;

    private Integer parentId;

    private Integer sortOrder;
}