package com.nglp.tarot_backend.service;

import com.nglp.tarot_backend.entity.User;
import com.nglp.tarot_backend.entity.UsageStatistics;
import com.nglp.tarot_backend.mapper.UserMapper;
import com.nglp.tarot_backend.mapper.UsageStatisticsMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class UserService {
    
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);
    
    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private UsageStatisticsMapper usageStatisticsMapper;
    
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    
    /**
     * 用户注册
     * @param username 用户名
     * @param password 密码
     * @param email 邮箱
     * @return 注册的用户
     */
    public User registerUser(String username, String password, String email) {
        // 创建默认为普通用户的用户
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password)); // 密码加密
        user.setEmail(email);
        user.setUserType(0); // 默认为普通用户
        
        userMapper.insert(user);
        return user;
    }
    
    /**
     * 根据用户名查找用户
     * @param username 用户名
     * @return 用户对象
     */
    public User findByUsername(String username) {
        User user = userMapper.findByUsername(username);
        logger.info("findByUsername: username={}, userType={}", username, (user != null ? user.getUserType() : "null"));
        return user;
    }
    
    /**
     * 根据用户ID查找用户
     * @param id 用户ID
     * @return 用户对象
     */
    public User findById(Long id) {
        User user = userMapper.findById(id);
        logger.info("findById: id={}, userType={}", id, (user != null ? user.getUserType() : "null"));
        return user;
    }
    
    /**
     * 检查用户是否有权限进行抽牌
     * @param userId 用户ID
     * @return 是否有权限抽牌
     */
    public boolean canDrawTarot(Long userId) {
        User user = userMapper.findById(userId);
        if (user == null) {
            return false;
        }
        
        // 高级用户无抽牌限制
        if (user.getUserType() == 1) {
            return true;
        }
        
        // 普通用户每日限抽3次
        LocalDate today = LocalDate.now();
        UsageStatistics stats = usageStatisticsMapper.findByUserIdAndDate(userId, today);
        
        // 如果没有当天的统计数据，则可以抽牌
        if (stats == null) {
            logger.info("用户{}今日无抽牌记录，可以抽牌", userId);
            return true;
        }
        
        // 检查抽牌次数是否超过限制
        // 修复空指针异常：检查getDrawCountToday()是否为null
        Integer drawCountToday = stats.getDrawCountToday();
        if (drawCountToday == null) {
            logger.info("用户{}今日抽牌次数为null，可以抽牌", userId);
            return true; // 如果抽牌次数为null，表示还没有抽过牌，可以抽牌
        }
        
        boolean canDraw = drawCountToday < 3;
        logger.info("用户{}今日已抽牌{}次，还可抽牌{}次", userId, drawCountToday, (3 - drawCountToday));
        return canDraw;
    }
    
    /**
     * 增加用户抽牌次数
     * @param userId 用户ID
     */
    public void incrementDrawCount(Long userId) {
        LocalDate today = LocalDate.now();
        UsageStatistics stats = usageStatisticsMapper.findByUserIdAndDate(userId, today);
        
        logger.info("查询用户{}的抽牌记录，日期{}，结果: {}", userId, today, stats);
        
        if (stats == null) {
            // 创建新的统计记录
            stats = new UsageStatistics();
            stats.setUserId(userId);
            stats.setDrawCountToday(1);
            stats.setStatisticDate(today);
            usageStatisticsMapper.insert(stats);
            logger.info("为用户{}创建新的抽牌记录，抽牌次数设为1", userId);
        } else {
            // 更新现有记录
            // 修复空指针异常：检查getDrawCountToday()是否为null
            Integer drawCountToday = stats.getDrawCountToday();
            if (drawCountToday == null) {
                stats.setDrawCountToday(1);
                logger.info("用户{}抽牌次数为null，更新为1", userId);
            } else {
                stats.setDrawCountToday(drawCountToday + 1);
                logger.info("用户{}抽牌次数从{}更新为{}", userId, drawCountToday, (drawCountToday + 1));
            }
            usageStatisticsMapper.updateDrawCount(stats);
        }
    }
    
    /**
     * 检查用户是否为高级用户
     * @param userId 用户ID
     * @return 是否为高级用户
     */
    public boolean isPremiumUser(Long userId) {
        User user = userMapper.findById(userId);
        boolean isPremium = user != null && user.getUserType() == 1;
        logger.info("isPremiumUser: userId={}, isPremium={}", userId, isPremium);
        return isPremium;
    }
    
    /**
     * 获取用户使用统计信息
     * @param userId 用户ID
     * @param date 日期
     * @return 使用统计信息
     */
    public UsageStatistics getUsageStatistics(Long userId, LocalDate date) {
        UsageStatistics stats = usageStatisticsMapper.findByUserIdAndDate(userId, date);
        logger.info("getUsageStatistics: userId={}, date={}, stats={}", userId, date, stats);
        if (stats != null) {
            logger.info("用户{}在{}的抽牌次数: {}", userId, date, stats.getDrawCountToday());
        }
        return stats;
    }

}