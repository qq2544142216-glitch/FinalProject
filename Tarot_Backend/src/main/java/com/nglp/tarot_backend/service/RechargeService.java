package com.nglp.tarot_backend.service;

import com.nglp.tarot_backend.entity.RechargePackage;
import com.nglp.tarot_backend.entity.RechargeRecord;
import com.nglp.tarot_backend.entity.User;
import com.nglp.tarot_backend.mapper.RechargeMapper;
import com.nglp.tarot_backend.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class RechargeService {

    private static final Logger logger = LoggerFactory.getLogger(RechargeService.class);

    @Autowired
    private RechargeMapper rechargeMapper;

    @Autowired
    private UserMapper userMapper;

    /**
     * 获取所有充值套餐
     * 
     * @return 充值套餐列表
     */
    public List<RechargePackage> getAllPackages() {
        logger.info("  开始查询所有充值套餐");
        List<RechargePackage> packages = rechargeMapper.findAllPackages();
        logger.info("  查询到 {} 个充值套餐", packages.size());
        return packages;
    }

    /**
     * 创建充值订单
     * 
     * @param userId    用户ID
     * @param packageId 套餐ID
     * @return 订单信息
     */
    public Map<String, Object> createOrder(Long userId, Long packageId) {
        logger.info(" 用户 {} 开始创建订单，套餐ID: {}", userId, packageId);

        // 获取套餐信息
        RechargePackage rechargePackage = rechargeMapper.findPackageById(packageId);
        if (rechargePackage == null) {
            logger.error(" 用户 {} 创建订单失败，套餐不存在，套餐ID: {}", userId, packageId);
            throw new IllegalArgumentException("套餐不存在");
        }
        logger.info(" 用户 {} 获取套餐信息成功，套餐名称: {}", userId, rechargePackage.getPackageName());

        // 创建充值记录
        RechargeRecord rechargeRecord = new RechargeRecord();
        rechargeRecord.setUserId(userId);
        rechargeRecord.setPackageType(rechargePackage.getPackageType());
        rechargeRecord.setAmount(rechargePackage.getPrice());
        rechargeRecord.setStatus(0); // 0-未支付
        rechargeRecord.setCreatedAt(LocalDateTime.now());

        // 设置过期时间
        if (rechargePackage.getValidityPeriod() != null && rechargePackage.getValidityPeriod() > 0) {
            LocalDateTime expiredAt = LocalDateTime.now().plusDays(rechargePackage.getValidityPeriod());
            rechargeRecord.setExpiredAt(expiredAt);
            logger.info(" 用户 {} 设置订单过期时间: {}", userId, expiredAt);
        }

        // 插入数据库
        logger.info(" 用户 {} 开始插入充值记录", userId);
        rechargeMapper.insertRechargeRecord(rechargeRecord);
        logger.info(" 用户 {} 插入充值记录成功，订单ID: {}", userId, rechargeRecord.getId());

        Map<String, Object> packageInfo = new HashMap<>();
        packageInfo.put("id", rechargePackage.getId());
        packageInfo.put("packageName", rechargePackage.getPackageName());
        packageInfo.put("price", rechargePackage.getPrice());

        Map<String, Object> result = new HashMap<>();
        result.put("orderId", rechargeRecord.getId());
        result.put("packageInfo", packageInfo);
        result.put("paymentAmount", rechargePackage.getPrice());
        result.put("status", rechargeRecord.getStatus());

        logger.info(" 用户 {} 订单创建完成，返回订单信息", userId);
        return result;
    }

    /**
     * 模拟支付
     * 
     * @param userId  用户ID
     * @param orderId 订单ID
     * @return 支付结果
     */
    public Map<String, Object> simulatePayment(Long userId, Long orderId) {
        logger.info("用户 {} 开始模拟支付，订单ID: {}", userId, orderId);

        // 获取充值记录
        RechargeRecord rechargeRecord = rechargeMapper.findRechargeRecordById(orderId);
        if (rechargeRecord == null) {
            logger.error("用户 {} 支付失败，订单不存在，订单ID: {}", userId, orderId);
            throw new IllegalArgumentException("订单不存在");
        }

        logger.info("用户 {} 获取订单信息成功，订单用户ID: {}", userId, rechargeRecord.getUserId());

        if (!rechargeRecord.getUserId().equals(userId)) {
            logger.error("用户 {} 支付失败，无权限操作订单 {}，订单属于用户 {}", userId, orderId, rechargeRecord.getUserId());
            throw new IllegalArgumentException("无权限操作该订单");
        }

        if (rechargeRecord.getStatus() == 1) {
            logger.info("用户 {} 支付失败，订单 {} 已支付", userId, orderId);
            throw new IllegalArgumentException("订单已支付");
        }

        // 更新订单状态为已支付
        logger.info("用户 {} 开始更新订单 {} 状态为已支付", userId, orderId);
        rechargeMapper.updateRechargeRecordStatus(orderId, 1);
        logger.info("用户 {} 更新订单 {} 状态成功", userId, orderId);

        // 获取用户信息
        User user = userMapper.findById(userId);
        if (user == null) {
            logger.error("用户 {} 支付失败，用户不存在", userId);
            throw new IllegalArgumentException("用户不存在");
        }
        logger.info("用户 {} 获取用户信息成功", userId);

        // 根据套餐类型更新用户信息
        // 1-一次性解锁, 2-季度会员, 3-月度会员 均升级为高级用户
        Integer packageType = rechargeRecord.getPackageType();
        if (packageType != null && (packageType == 1 || packageType == 2 || packageType == 3)) {
            logger.info("用户 {} 购买套餐类型 {}，升级为高级用户", userId, packageType);
            userMapper.updateUserType(userId, 1); // 1-高级用户
            logger.info("用户 {} 升级为高级用户成功", userId);
        }

        // 获取更新后的用户信息
        User updatedUser = userMapper.findById(userId);
        logger.info("用户 {} 获取更新后用户信息成功，用户类型: {}", userId, updatedUser.getUserType());

        // 构造返回数据，使用HashMap替代Map.of以提高兼容性
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("userType", updatedUser.getUserType());
        userInfo.put("membershipExpireAt", null); // 简化处理，实际应根据套餐类型设置
        userInfo.put("remainingDraws", updatedUser.getUserType() == 1 ? -1 : null); // 高级用户无限制

        Map<String, Object> result = new HashMap<>();
        result.put("orderId", orderId);
        result.put("status", 1);
        result.put("userInfo", userInfo);

        logger.info("用户 {} 支付处理完成", userId);
        return result;
    }
}