package com.coinbook.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.coinbook.common.exception.BusinessException;
import com.coinbook.common.exception.ErrorCode;
import com.coinbook.dto.CategoryRequest;
import com.coinbook.entity.Category;
import com.coinbook.mapper.CategoryMapper;
import com.coinbook.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryMapper categoryMapper;

    @Override
    @Transactional
    public Category createCategory(CategoryRequest request, Long userId) {
        Category category = new Category();
        category.setUserId(userId);
        category.setName(request.getName());
        category.setIcon(request.getIcon());
        category.setTransType(request.getTransType());
        category.setParentId(request.getParentId());
        category.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        category.setIsSystem(0); // 用户自定义
        category.setCreatedAt(LocalDateTime.now());

        categoryMapper.insert(category);
        return category;
    }

    @Override
    @Transactional
    public Category updateCategory(Integer id, CategoryRequest request, Long userId) {
        Category category = categoryMapper.selectById(id);
        if (category == null || !category.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.CATEGORY_NOT_FOUND);
        }
        if (category.getIsSystem() != null && category.getIsSystem() == 1) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "系统内置分类不可修改");
        }

        category.setName(request.getName());
        category.setIcon(request.getIcon());
        category.setTransType(request.getTransType());
        category.setParentId(request.getParentId());
        if (request.getSortOrder() != null) {
            category.setSortOrder(request.getSortOrder());
        }

        categoryMapper.updateById(category);
        return category;
    }

    @Override
    @Transactional
    public void deleteCategory(Integer id, Long userId) {
        Category category = categoryMapper.selectById(id);
        if (category == null || !category.getUserId().equals(userId)) {
            throw new BusinessException(ErrorCode.CATEGORY_NOT_FOUND);
        }
        if (category.getIsSystem() != null && category.getIsSystem() == 1) {
            throw new BusinessException(ErrorCode.BAD_REQUEST, "系统内置分类不可删除");
        }

        categoryMapper.deleteById(id);
    }

    @Override
    public List<Category> getCategories(Long userId, Integer transType) {
        return categoryMapper.selectByUserAndType(userId, transType);
    }
}