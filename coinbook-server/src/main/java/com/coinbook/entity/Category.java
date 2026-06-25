package com.coinbook.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@TableName("tb_category")
public class Category {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private Long userId;

    private Integer parentId;

    private String name;

    private String icon;

    private Integer transType;

    private Integer sortOrder;

    private Integer isSystem;

    private LocalDateTime createdAt;
}