package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.entity.UsageStatistics;
import com.nglp.tarot_backend.entity.User;
import com.nglp.tarot_backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/user")
public class UserController {
    
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

    /**
     * 获取用户会员状态
     */
    @GetMapping("/status")
    public ResponseEntity<?> getUserStatus(@RequestAttribute("userId") Long userId) {
        logger.info("获取用户状态，用户ID: {}", userId);
        User user = userService.findById(userId);
        if (user == null) {
            logger.warn("用户不存在，用户ID: {}", userId);
            return ResponseEntity.badRequest().body(createResponse(404, "用户不存在", null));
        }
        
        logger.info("获取到用户信息: ID={}, Username={}, UserType={}", user.getId(), user.getUsername(), user.getUserType());

        // 准备返回数据
        Map<String, Object> data = new HashMap<>();
        data.put("userType", user.getUserType()); // 0-普通用户, 1-高级用户
        
        // 简化处理，实际项目中应该根据会员类型确定过期时间
        data.put("membershipExpireAt", null);

        // 计算剩余抽牌次数
        int remainingFreeDraws;
        boolean isPremium = userService.isPremiumUser(userId);
        logger.info("用户是否为高级用户: {}", isPremium);
        if (isPremium) {
            remainingFreeDraws = -1; // 高级用户无限制
        } else {
            // 普通用户需要计算剩余次数
            LocalDate today = LocalDate.now();
            UsageStatistics stats = userService.getUsageStatistics(userId, today);
            
            // 如果没有当天的统计数据，则可以抽3次
            if (stats == null) {
                remainingFreeDraws = 3;
            } else {
                // 计算剩余次数（每日限制3次）
                remainingFreeDraws = Math.max(0, 3 - stats.getDrawCountToday());
            }
        }
        
        data.put("remainingFreeDraws", remainingFreeDraws);
        
        // 获取当日总抽牌次数
        LocalDate today = LocalDate.now();
        UsageStatistics stats = userService.getUsageStatistics(userId, today);
        int totalDrawsToday = (stats == null) ? 0 : stats.getDrawCountToday();
        data.put("totalDrawsToday", totalDrawsToday);
        
        logger.info("返回用户状态数据: {}", data);

        return ResponseEntity.ok(createResponse(200, "获取成功", data));
    }

    // 创建统一响应格式
    private Map<String, Object> createResponse(int code, String message, Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("code", code);
        response.put("message", message);
        response.put("data", data);
        return response;
    }
}