package com.coinbook.controller;

import com.coinbook.common.Result;
import com.coinbook.dto.CategoryRequest;
import com.coinbook.entity.Category;
import com.coinbook.security.SecurityUtils;
import com.coinbook.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public Result<Category> create(@Valid @RequestBody CategoryRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Category category = categoryService.createCategory(request, userId);
        return Result.success(category);
    }

    @GetMapping
    public Result<List<Category>> list(@RequestParam(required = false) Integer transType) {
        Long userId = SecurityUtils.getCurrentUserId();
        List<Category> categories = categoryService.getCategories(userId, transType);
        return Result.success(categories);
    }

    @PutMapping("/{id}")
    public Result<Category> update(@PathVariable Integer id, @Valid @RequestBody CategoryRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        Category category = categoryService.updateCategory(id, request, userId);
        return Result.success(category);
    }

    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Integer id) {
        Long userId = SecurityUtils.getCurrentUserId();
        categoryService.deleteCategory(id, userId);
        return Result.success("删除成功");
    }
}