package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.entity.RechargePackage;
import com.nglp.tarot_backend.service.RechargeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/recharge")
public class RechargeController {
    
    private static final Logger logger = LoggerFactory.getLogger(RechargeController.class);
    
    @Autowired
    private RechargeService rechargeService;
    
    /**
     * 获取充值套餐列表
     */
    @GetMapping("/packages")
    public ResponseEntity<?> getPackages() {
        try {
            logger.info("开始获取充值套餐列表");
            List<RechargePackage> packages = rechargeService.getAllPackages();
            logger.info("成功获取充值套餐列表，共 {} 个套餐", packages.size());
            return ResponseEntity.ok(createResponse(200, "获取成功", packages));
        } catch (Exception e) {
            logger.error("获取套餐列表失败", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "获取套餐列表失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 创建充值订单
     */
    @PostMapping("/orders")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> request,
                                       @RequestAttribute("userId") Long userId) {
        try {
            logger.info("用户 {} 开始创建充值订单，请求参数: {}", userId, request);
            // 参数校验
            if (!request.containsKey("packageId")) {
                logger.warn("用户 {} 创建订单失败，缺少必要参数: packageId", userId);
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "缺少必要参数: packageId", null));
            }
            
            Long packageId;
            try {
                packageId = Long.valueOf(request.get("packageId").toString());
                logger.info("用户 {} 解析packageId成功: {}", userId, packageId);
            } catch (NumberFormatException e) {
                logger.warn("用户 {} 创建订单失败，packageId格式错误: {}", userId, request.get("packageId"));
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "packageId格式错误", null));
            }
            
            // 创建订单
            Map<String, Object> orderInfo = rechargeService.createOrder(userId, packageId);
            logger.info("用户 {} 成功创建订单，订单ID: {}", userId, orderInfo.get("orderId"));
            return ResponseEntity.ok(createResponse(200, "订单创建成功", orderInfo));
            
        } catch (IllegalArgumentException e) {
            logger.warn("用户创建订单参数错误: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(createResponse(400, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("用户 {} 创建订单失败", userId, e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "创建订单失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 模拟支付
     */
    @PostMapping("/orders/{orderId}/pay")
    public ResponseEntity<?> simulatePayment(@PathVariable Long orderId,
                                           @RequestAttribute("userId") Long userId) {
        try {
            logger.info("用户 {} 开始模拟支付订单 {}", userId, orderId);
            Map<String, Object> paymentResult = rechargeService.simulatePayment(userId, orderId);
            logger.info("用户 {} 成功支付订单 {}", userId, orderId);
            return ResponseEntity.ok(createResponse(200, "支付成功", paymentResult));
            
        } catch (IllegalArgumentException e) {
            logger.warn("用户 {} 支付订单 {} 失败，参数错误: {}", userId, orderId, e.getMessage());
            return ResponseEntity.badRequest()
                .body(createResponse(400, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("用户 {} 支付订单 {} 失败", userId, orderId, e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "支付失败: " + e.getMessage(), null));
        }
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