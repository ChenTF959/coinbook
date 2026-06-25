package com.coinbook.dto;

import lombok.Data;

@Data
public class BillQueryRequest {

    private int page = 1;

    private int size = 20;

    private Integer type;

    private Integer categoryId;

    private String startDate;

    private String endDate;

    private String keyword;

    private Integer status;

    private String sortBy = "transTime";

    private String sortOrder = "desc";
}