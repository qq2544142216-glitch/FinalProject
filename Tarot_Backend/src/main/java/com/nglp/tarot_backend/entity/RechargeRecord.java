package com.nglp.tarot_backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RechargeRecord {
    private Long id;
    private Long userId;
    private Integer packageType; // 1-一次性解锁, 2-月度会员, 3-能量套餐
    private BigDecimal amount;
    private Integer status; // 0-未支付, 1-已支付
    private LocalDateTime createdAt;
    private LocalDateTime expiredAt; // 过期时间
}