-- 用户表
CREATE TABLE `user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(100) NOT NULL COMMENT '密码',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `user_type` TINYINT NOT NULL DEFAULT 0 COMMENT '用户类型(0-普通用户, 1-高级用户)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 塔罗牌表
CREATE TABLE `tarot_card` (
  `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `card_name` VARCHAR(50) NOT NULL COMMENT '卡片名称',
  `card_meaning_upright` TEXT NOT NULL COMMENT '正位含义',
  `card_meaning_reversed` TEXT NOT NULL COMMENT '逆位含义',
  `card_description` TEXT NOT NULL COMMENT '卡片描述',
  `suit` VARCHAR(20) NOT NULL COMMENT '花色(大阿卡那/小阿卡那)',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='塔罗牌表';

-- 抽牌记录表
CREATE TABLE `draw_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `draw_count` INT NOT NULL COMMENT '抽牌数量',
  `draw_result` JSON NOT NULL COMMENT '抽牌结果',
  `is_paid_interpretation` TINYINT NOT NULL DEFAULT 0 COMMENT '是否为付费解读(0-否,1-是)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='抽牌记录表';

-- 日记表
CREATE TABLE `diary` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `draw_record_id` BIGINT NOT NULL COMMENT '关联的抽牌记录',
  `content` TEXT NOT NULL COMMENT '日记内容',
  `mood` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '心情标签',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_draw_record_id` (`draw_record_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日记表';

-- 社区帖子表
CREATE TABLE `community_post` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `content` TEXT NOT NULL COMMENT '帖子内容',
  `like_count` INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_like_count` (`like_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区帖子表';

-- 用户充值记录表
CREATE TABLE `recharge_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `package_type` TINYINT NOT NULL COMMENT '套餐类型(1-一次性解锁,2-月度会员,3-能量套餐)',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '金额',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态(0-未支付,1-已支付)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `expired_at` DATETIME DEFAULT NULL COMMENT '过期时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户充值记录表';

-- 用户使用统计表
CREATE TABLE `usage_statistics` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `draw_count_today` INT NOT NULL DEFAULT 0 COMMENT '当日抽牌次数',
  `statistic_date` DATE NOT NULL COMMENT '统计日期',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_date` (`user_id`, `statistic_date`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_statistic_date` (`statistic_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户使用统计表';

-- 充值套餐表
CREATE TABLE `recharge_package` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `package_name` VARCHAR(50) NOT NULL COMMENT '套餐名称',
  `package_type` TINYINT NOT NULL COMMENT '套餐类型(1-一次性解锁,2-月度会员,3-能量套餐)',
  `description` TEXT NOT NULL COMMENT '套餐描述',
  `price` DECIMAL(10,2) NOT NULL COMMENT '价格',
  `validity_period` INT DEFAULT NULL COMMENT '有效期(天)，-1表示永久有效',
  `extra_draws` INT DEFAULT NULL COMMENT '额外抽牌次数',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='充值套餐表';