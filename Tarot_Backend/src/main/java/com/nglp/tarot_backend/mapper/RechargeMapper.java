package com.nglp.tarot_backend.mapper;

import com.nglp.tarot_backend.entity.RechargePackage;
import com.nglp.tarot_backend.entity.RechargeRecord;
import org.apache.ibatis.annotations.*;

import java.math.BigDecimal;
import java.util.List;

@Mapper
public interface RechargeMapper {
    
    /**
     * 获取所有充值套餐
     * @return 充值套餐列表
     */
    @Select("SELECT id, package_name, package_type, description, price, " +
           "validity_period, extra_draws FROM recharge_package")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "packageName", column = "package_name"),
        @Result(property = "packageType", column = "package_type"),
        @Result(property = "description", column = "description"),
        @Result(property = "price", column = "price", javaType = BigDecimal.class),
        @Result(property = "validityPeriod", column = "validity_period"),
        @Result(property = "extraDraws", column = "extra_draws")
    })
    List<RechargePackage> findAllPackages();
    
    /**
     * 根据套餐ID获取套餐信息
     * @param packageId 套餐ID
     * @return 充值套餐
     */
    @Select("SELECT id, package_name, package_type, description, price, " +
           "validity_period, extra_draws FROM recharge_package WHERE id = #{packageId}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "packageName", column = "package_name"),
        @Result(property = "packageType", column = "package_type"),
        @Result(property = "description", column = "description"),
        @Result(property = "price", column = "price", javaType = BigDecimal.class),
        @Result(property = "validityPeriod", column = "validity_period"),
        @Result(property = "extraDraws", column = "extra_draws")
    })
    RechargePackage findPackageById(Long packageId);
    
    /**
     * 创建充值记录
     * @param rechargeRecord 充值记录
     */
    @Insert("INSERT INTO recharge_record(user_id, package_type, amount, status, created_at, expired_at) " +
           "VALUES(#{userId}, #{packageType}, #{amount}, #{status}, #{createdAt}, #{expiredAt})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insertRechargeRecord(RechargeRecord rechargeRecord);
    
    /**
     * 根据订单ID获取充值记录
     * @param orderId 订单ID
     * @return 充值记录
     */
    @Select("SELECT id, user_id, package_type, amount, status, " +
           "created_at, expired_at FROM recharge_record WHERE id = #{orderId}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "userId", column = "user_id"),
        @Result(property = "packageType", column = "package_type"),
        @Result(property = "amount", column = "amount", javaType = BigDecimal.class),
        @Result(property = "status", column = "status"),
        @Result(property = "createdAt", column = "created_at"),
        @Result(property = "expiredAt", column = "expired_at")
    })
    RechargeRecord findRechargeRecordById(Long orderId);
    
    /**
     * 更新充值记录状态
     * @param orderId 订单ID
     * @param status 状态
     */
    @Update("UPDATE recharge_record SET status = #{status} WHERE id = #{orderId}")
    void updateRechargeRecordStatus(@Param("orderId") Long orderId, @Param("status") Integer status);
    
    /**
     * 更新用户类型
     * @param userId 用户ID
     * @param userType 用户类型
     */
    @Update("UPDATE user SET user_type = #{userType} WHERE id = #{userId}")
    void updateUserType(@Param("userId") Long userId, @Param("userType") Integer userType);
}