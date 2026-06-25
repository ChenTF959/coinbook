package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotEmpty;
import java.util.List;

@Data
public class BatchOperationRequest {

    @NotEmpty(message = "ID列表不能为空")
    private List<Long> ids;

    @NotBlank(message = "操作类型不能为空")
    private String operation;

    private Integer categoryId;
}