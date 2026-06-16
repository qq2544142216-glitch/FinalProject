# 塔罗牌算命系统API文档

## 1. 认证授权接口

### 1.1 用户注册

```
POST /api/auth/register
```

**请求参数**

| 参数名   | 类型   | 必填 | 描述   | 示例                |
| -------- | ------ | ---- | ------ | ------------------- |
| username | string | 是   | 用户名 | "alice"             |
| password | string | 是   | 密码   | "Password123!"      |
| email    | string | 是   | 邮箱   | "alice@example.com" |

**响应参数**

```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "userType": 0,
    "createdAt": "2025-10-27T10:00:00"
  }
}
```

### 1.2 用户登录

```
POST /api/auth/login
```

**请求参数**

| 参数名   | 类型   | 必填 | 描述   | 示例           |
| -------- | ------ | ---- | ------ | -------------- |
| username | string | 是   | 用户名 | "alice"        |
| password | string | 是   | 密码   | "Password123!" |

**响应参数**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userInfo": {
      "id": 1,
      "username": "testuser",
      "email": "test@example.com",
      "userType": 0
    }
  }
}
```

## 2. 塔罗牌功能接口

### 2.1 获取塔罗牌库

```
GET /api/tarot/cards
```

**请求参数**
无

**响应参数**

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": 1,
      "cardName": "愚者",
      "cardMeaningUpright": "新的开始，冒险精神",
      "cardMeaningReversed": "鲁莽，缺乏计划",
      "cardDescription": "愚者代表新的开始和无限的可能性",
      "suit": "大阿卡那"
    }
    // ... 其他塔罗牌
  ]
}
```

### 2.2 抽取塔罗牌

```
POST /api/tarot/draw
```

**请求参数**

| 参数名 | 类型    | 必填 | 描述           | 示例 |
| ------ | ------- | ---- | -------------- | ---- |
| count  | integer | 是   | 抽牌数量(1-10) | 3    |

**响应参数**

```json
{
  "code": 200,
  "message": "抽牌成功",
  "data": {
    "drawId": 1001,
    "cards": [
      {
        "cardId": 1,
        "cardName": "愚者",
        "position": "正位", // 或"逆位"
        "meaning": "新的开始，冒险精神"
      }
    ],
    "canUsePaidFeatures": false,
    "remainingFreeDraws": 2
  }
}
```

### 2.3 情绪加权抽牌

```
POST /api/tarot/weighted-draw
```

**请求参数**

| 参数名       | 类型    | 必填 | 描述             | 示例                           |
| ------------ | ------- | ---- | ---------------- | ------------------------------ |
| count        | integer | 是   | 抽牌数量(1-10)   | 3                              |
| emotionState | string  | 是   | 用户情绪状态描述 | "最近工作压力很大，感到很焦虑" |

**响应参数**

```json
{
  "code": 200,
  "message": "抽牌成功",
  "data": {
    "drawId": 1001,
    "cards": [
      {
        "cardId": 1,
        "cardName": "愚者",
        "position": "正位", // 或"逆位"
        "meaning": "新的开始，冒险精神"
      }
    ],
    "isWeighted": true,
    "canUsePaidFeatures": true,
    "remainingFreeDraws": -1
  }
}
```

**说明**：此接口由后端直接调用OpenAI API进行情绪分析，并基于分析结果进行加权抽牌。用户只需提供情绪状态描述和抽牌数量，后端完成分析和加权过程后，返回加权抽牌结果，与普通抽牌接口返回格式一致。

## 3. 日记功能接口

### 3.1 创建心情日记

```
POST /api/diary
```

**请求参数**

| 参数名  | 类型    | 必填 | 描述             | 示例                                           |
| ------- | ------- | ---- | ---------------- | ---------------------------------------------- |
| drawId  | integer | 是   | 关联的抽牌记录ID | 1001                                           |
| content | string  | 是   | 日记内容         | "今天的抽牌让我感到很平静，对未来充满了希望。" |
| mood    | string  | 否   | 心情标签         | "平静"                                         |

**响应参数**

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": 101,
    "userId": 1,
    "drawId": 1001,
    "content": "今天的抽牌让我感到很平静...",
    "mood": "平静",
    "createdAt": "2025-10-27T10:30:00"
  }
}
```

### 3.2 查询日记列表

```
GET /api/diary
```

**请求参数**

| 参数名 | 类型    | 必填 | 描述             | 示例 |
| ------ | ------- | ---- | ---------------- | ---- |
| page   | integer | 否   | 页码(默认1)      | 1    |
| size   | integer | 否   | 每页数量(默认10) | 10   |

**响应参数**

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 101,
        "drawId": 1001,
        "content": "今天的抽牌让我感到很平静...",
        "mood": "平静",
        "createdAt": "2025-10-27T10:30:00"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 10
  }
}
```

### 3.3 获取日记详情

```
GET /api/diary/{id}
```

**请求参数**

| 参数名 | 类型    | 必填 | 描述   | 示例 |
| ------ | ------- | ---- | ------ | ---- |
| id     | integer | 是   | 日记ID | 101  |

**响应参数**

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": 101,
    "drawId": 1001,
    "content": "今天的抽牌让我感到很平静...",
    "mood": "平静",
    "createdAt": "2025-10-27T10:30:00",
    "drawDetails": {
      "cards": [
        {
          "cardId": 1,
          "cardName": "愚者",
          "position": "正位",
          "meaning": "新的开始，冒险精神"
        }
      ]
    }
  }
}
```

## 4. 社区功能接口

### 4.1 发布匿名帖子

```
POST /api/community/posts
```

**请求参数**

| 参数名  | 类型   | 必填 | 描述     | 示例                                                 |
| ------- | ------ | ---- | -------- | ---------------------------------------------------- |
| content | string | 是   | 帖子内容 | "今天算命说我会有好运，希望能实现，感觉心情好多了。" |

**响应参数**

```json
{
  "code": 200,
  "message": "发布成功",
  "data": {
    "id": 201,
    "content": "今天算命说我会有好运，希望能实现...",
    "likeCount": 0,
    "createdAt": "2025-10-27T11:00:00"
  }
}
```

### 4.2 获取社区帖子列表

```
GET /api/community/posts
```

**请求参数**

| 参数名 | 类型    | 必填 | 描述             | 示例 |
| ------ | ------- | ---- | ---------------- | ---- |
| page   | integer | 否   | 页码(默认1)      | 1    |
| size   | integer | 否   | 每页数量(默认10) | 10   |

**响应参数**

```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": 201,
        "content": "今天算命说我会有好运，希望能实现...",
        "likeCount": 5,
        "createdAt": "2025-10-27T11:00:00"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 10
  }
}
```

### 4.3 点赞帖子

```
POST /api/community/posts/{id}/like
```

**请求参数**

| 参数名 | 类型    | 必填 | 描述   | 示例 |
| ------ | ------- | ---- | ------ | ---- |
| id     | integer | 是   | 帖子ID | 201  |

**响应参数**

```json
{
  "code": 200,
  "message": "点赞成功",
  "data": {
    "likeCount": 6
  }
}
```

## 5. 充值功能接口

### 5.1 获取充值套餐列表

```
GET /api/recharge/packages
```

**请求参数**
无

**响应参数**

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": 1,
      "packageName": "一次性解锁",
      "packageType": 1,
      "description": "支付固定费用即可永久升级为高级会员",
      "price": 99.00,
      "validityPeriod": -1 // -1表示永久有效
    },
    {
      "id": 2,
      "packageName": "月度会员",
      "packageType": 2,
      "description": "按月订阅，即可在订阅期内享受高级会员权益",
      "price": 19.90,
      "validityPeriod": 30 // 单位：天
    },
    {
      "id": 3,
      "packageName": "能量套餐",
      "packageType": 3,
      "description": "支付较少金额即可购买更多问题包，但无需解锁额外功能",
      "price": 9.90,
      "extraDraws": 10 // 额外抽牌次数
    }
  ]
}
```

### 5.2 创建充值订单

```
POST /api/recharge/orders
```

**请求参数**

| 参数名    | 类型    | 必填 | 描述   | 示例 |
| --------- | ------- | ---- | ------ | ---- |
| packageId | integer | 是   | 套餐ID | 1    |

**响应参数**

```json
{
  "code": 200,
  "message": "订单创建成功",
  "data": {
    "orderId": 10001,
    "packageInfo": {
      "id": 1,
      "packageName": "一次性解锁",
      "price": 99.00
    },
    "paymentAmount": 99.00,
    "status": 0 // 0-待支付, 1-已支付
  }
}
```

### 5.3 模拟支付

```
POST /api/recharge/orders/{orderId}/pay
```

**请求参数**

| 参数名  | 类型    | 必填 | 描述   | 示例  |
| ------- | ------- | ---- | ------ | ----- |
| orderId | integer | 是   | 订单ID | 10001 |

**响应参数**

```json
{
  "code": 200,
  "message": "支付成功",
  "data": {
    "orderId": 10001,
    "status": 1,
    "userInfo": {
      "userType": 1,
      "membershipExpireAt": null, // 一次性解锁无过期时间
      "remainingDraws": -1 // -1表示无限制
    }
  }
}
```

## 6. 错误响应格式

所有接口的错误响应格式统一如下：

```json
{
  "code": 400,
  "message": "错误描述",
  "data": null
}
```

常见错误码：

- 200: 成功
- 400: 请求参数错误
- 401: 未授权
- 403: 权限不足
- 404: 资源不存在
- 500: 服务器内部错误

## 7. 认证方式

除注册和登录接口外，其他接口都需要在HTTP请求头中添加Authorization字段：

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```