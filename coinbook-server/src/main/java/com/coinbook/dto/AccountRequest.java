package com.coinbook.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class AccountRequest {

    @NotBlank(message = "账户名称不能为空")
    private String name;

    @NotNull(message = "账户类型不能为空")
    private Integer type;

    private BigDecimal balance;

    private String icon;

    private Integer isDefault;
}