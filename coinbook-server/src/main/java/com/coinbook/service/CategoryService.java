package com.coinbook.service;

import com.coinbook.dto.CategoryRequest;
import com.coinbook.entity.Category;

import java.util.List;

public interface CategoryService {

    /**
     * 创建分类
     */
    Category createCategory(CategoryRequest request, Long userId);

    /**
     * 更新分类
     */
    Category updateCategory(Integer id, CategoryRequest request, Long userId);

    /**
     * 删除分类（仅用户自建分类）
     */
    void deleteCategory(Integer id, Long userId);

    /**
     * 查询分类列表
     */
    List<Category> getCategories(Long userId, Integer transType);
}