# 塔罗牌算命系统设计文档

## 1. 系统概述

本系统是一个基于Spring Boot + MyBatis + MySQL的塔罗牌算命平台，提供基本算命功能、日记记录、匿名社区以及充值服务等功能。

## 2. 技术架构

- 后端框架：Spring Boot 3.5.7
- 数据库：MySQL 8.0+
- ORM框架：MyBatis
- Java版本：Java 17
- 构建工具：Maven

## 3. 功能模块设计

### 3.1 用户身份管理模块
- 用户注册
- 用户登录
- 用户权限管理（普通用户/高级用户）

### 3.2 塔罗牌抽取模块
- 牌库管理（78张塔罗牌）
- 随机抽牌（可指定数量，不重复）
- 正逆位随机

### 3.3 情绪加权抽牌模块
- 集成OpenAI API进行情绪分析
- 加权算法实现
- 返回加权抽牌结果

### 3.4 日记功能模块
- 心情日记创建与管理
- 与抽牌记录关联
- 文本输入与时间戳

### 3.5 匿名社区模块
- 匿名发帖
- 帖子浏览
- 帖子点赞

### 3.6 充值支付模块
- 充值套餐管理
- 发起模拟支付
- 使用次数控制

## 4.前端设计
- 实现后端的功能api
- 构建页面，功能实现的情况下自主设计
- 做一个请求ai解牌的功能（将抽到的牌发给ai+一段prompt即可）

## 5. 数据库设计

### 5.1 用户表 (user)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| username | VARCHAR(50) | 用户名 |
| password | VARCHAR(100) | 密码 |
| email | VARCHAR(100) | 邮箱 |
| user_type | TINYINT | 用户类型(0-普通用户, 1-高级用户) |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 5.2 塔罗牌表 (tarot_card)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | INT | 主键 |
| card_name | VARCHAR(50) | 卡片名称 |
| card_meaning_upright | TEXT | 正位含义 |
| card_meaning_reversed | TEXT | 逆位含义 |
| card_description | TEXT | 卡片描述 |
| suit | VARCHAR(20) | 花色(大阿卡那/小阿卡那) |

### 5.3 抽牌记录表 (draw_record)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| user_id | BIGINT | 用户ID |
| draw_count | INT | 抽牌数量 |
| draw_result | JSON | 抽牌结果 |
| is_paid_interpretation | TINYINT | 是否为付费解读(0-否,1-是) |
| created_at | DATETIME | 创建时间 |

### 5.4 日记表 (diary)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| user_id | BIGINT | 用户ID |
| draw_record_id | BIGINT | 关联的抽牌记录 |
| content | TEXT | 日记内容 |
| mood | VARCHAR(20) | 心情标签 |
| created_at | DATETIME | 创建时间 |

### 5.5 社区帖子表 (community_post)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| content | TEXT | 帖子内容 |
| like_count | INT | 点赞数 |
| created_at | DATETIME | 创建时间 |

### 5.6 用户充值记录表 (recharge_record)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| user_id | BIGINT | 用户ID |
| package_type | TINYINT | 套餐类型(1-一次性解锁,2-月度会员,3-能量套餐) |
| amount | DECIMAL(10,2) | 金额 |
| status | TINYINT | 状态(0-未支付,1-已支付) |
| created_at | DATETIME | 创建时间 |
| expired_at | DATETIME | 过期时间 |

### 5.7 用户使用统计表 (usage_statistics)
| 字段名 | 类型 | 描述 |
|-------|------|-----|
| id | BIGINT | 主键 |
| user_id | BIGINT | 用户ID |
| draw_count_today | INT | 当日抽牌次数 |
| statistic_date | DATE | 统计日期 |

## 6. 核心业务逻辑

### 6.1 用户权限控制
- 所有新用户默认为普通用户
- 普通用户每日限抽3次塔罗牌
- 高级用户无次数限制且可使用情绪加权解读

### 6.2 抽牌机制
- 系统维护78张标准塔罗牌库
- 用户发起抽牌请求时，根据请求数量随机抽取不重复卡片
- 每张卡片随机确定正位或逆位

### 6.3 情绪加权抽牌
- 该功能仅对高级用户开放
- 后端集成OpenAI API，直接分析用户情绪状态
- 后端根据情绪分析结果进行加权处理，抽取更适合用户当前状态的塔罗牌
- 返回加权抽牌结果，格式与普通抽牌一致

### 6.4 充值套餐
1. 一次性解锁：支付固定费用永久升级为高级用户
2. 月度会员：按月订阅，在订阅期内享受高级用户权
3. 季度会员

## 7. 安全设计

### 7.1 用户认证
- 用户密码采用BCrypt加密存储
- 使用JWT Token进行用户身份验证

### 7.2 接口安全
- 对用户输入进行参数校验


### 8.1 开发环境
- JDK 17
- MySQL 8.0
- Maven 3.8+

### 8.2 生产环境
- Docker容器化部署jar