package com.nglp.tarot_backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RechargePackage {
    private Long id;
    private String packageName;
    private Integer packageType; // 1-一次性解锁, 2-月度会员, 3-能量套餐
    private String description;
    private java.math.BigDecimal price;
    private Integer validityPeriod; // 有效期（天），-1表示永久有效
    private Integer extraDraws; // 额外抽牌次数
}