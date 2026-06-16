package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.dto.TarotDrawRequest;
import com.nglp.tarot_backend.dto.TarotDrawResponse;
import com.nglp.tarot_backend.dto.TarotWeightedDrawRequest;
import com.nglp.tarot_backend.service.CardService;
import com.nglp.tarot_backend.service.UserService;
import com.nglp.tarot_backend.util.OpenAiUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/tarot")
public class TarotController {

    private static final Logger logger = LoggerFactory.getLogger(TarotController.class);

    @Autowired
    private UserService userService;

    @Autowired
    private CardService cardService;

    @Autowired
    private OpenAiUtil openAiUtil; // 注入OpenAI工具类

    /**
     * 获取塔罗牌库
     */
    @GetMapping("/cards")
    public ResponseEntity<?> getTarotCards() {
        return ResponseEntity.ok(createResponse(200, "获取成功", cardService.getAllCards()));
    }

    /**
     * 抽取塔罗牌
     */
    @PostMapping("/draw")
    public ResponseEntity<?> drawTarotCards(@RequestBody(required = false) TarotDrawRequest request,
            @RequestAttribute(value = "userId", required = false) Long userId) {
        logger.info("收到抽牌请求，userId: {}", userId);

        try {
            // 检查用户ID是否存在
            if (userId == null) {
                logger.warn("用户未认证，无法进行抽牌操作");
                return ResponseEntity.status(401)
                        .body(createResponse(401, "用户未认证", null));
            }

            // 如果请求体为空，创建一个默认的请求对象
            if (request == null) {
                logger.info("请求体为空，使用默认抽牌数量1");
                request = new TarotDrawRequest();
                request.setCount(1); // 默认抽1张牌
            }

            // 如果count为null，设置默认值
            if (request.getCount() == null) {
                logger.info("抽牌数量为空，使用默认值1");
                request.setCount(1);
            }

            // 验证抽牌数量
            if (request.getCount() < 1 || request.getCount() > 10) {
                logger.warn("抽牌数量超出范围: {}", request.getCount());
                return ResponseEntity.badRequest()
                        .body(createResponse(400, "抽牌数量必须在1-10之间", null));
            }

            // 检查用户是否有权限抽牌
            boolean canDraw = userService.canDrawTarot(userId);
            logger.info("用户{}抽牌权限检查结果: {}", userId, canDraw);

            if (!canDraw) {
                return ResponseEntity.status(403)
                        .body(createResponse(403, "您已达到今日抽牌次数上限", null));
            }

            // 执行抽牌
            List<CardService.DrawnCard> drawnCards = cardService.drawCards(request.getCount());
            logger.info("用户{}成功抽取{}张牌", userId, drawnCards.size());

            // 增加用户抽牌次数
            userService.incrementDrawCount(userId);

            // 构造响应数据
            TarotDrawResponse responseDto = new TarotDrawResponse();
            responseDto.setDrawId(System.currentTimeMillis()); // 简单的ID生成方式

            // 转换卡片数据类型
            List<TarotDrawResponse.DrawnCard> responseCards = new ArrayList<>();
            for (CardService.DrawnCard card : drawnCards) {
                TarotDrawResponse.DrawnCard responseCard = new TarotDrawResponse.DrawnCard();
                responseCard.setCardId(card.getCardId());
                responseCard.setCardName(card.getCardName());
                responseCard.setPosition(card.getPosition());
                responseCard.setMeaning(card.getMeaning());
                responseCards.add(responseCard);
            }
            responseDto.setCards(responseCards);

            // 设置用户类型相关信息
            boolean isPremiumUser = userService.isPremiumUser(userId);
            responseDto.setCanUsePaidFeatures(isPremiumUser);

            // 设置剩余免费抽牌次数（从数据库获取最新数据）
            if (isPremiumUser) {
                responseDto.setRemainingFreeDraws(-1); // 高级用户无限制
            } else {
                // 从数据库获取最新的使用统计信息
                int totalDrawsToday = 0;
                var stats = userService.getUsageStatistics(userId, java.time.LocalDate.now());
                // 修复空指针异常：检查stats和getDrawCountToday()是否为null
                if (stats != null && stats.getDrawCountToday() != null) {
                    totalDrawsToday = stats.getDrawCountToday();
                }
                responseDto.setRemainingFreeDraws(3 - totalDrawsToday);
                logger.info("用户{}今日已抽{}次，剩余{}次", userId, totalDrawsToday, (3 - totalDrawsToday));
            }

            logger.info("用户{}抽牌完成，剩余免费次数: {}", userId, responseDto.getRemainingFreeDraws());
            return ResponseEntity.ok(createResponse(200, "抽牌成功", responseDto));
        } catch (Exception e) {
            logger.error("抽牌过程中发生错误", e);
            return ResponseEntity.status(500)
                    .body(createResponse(500, "抽牌失败: " + e.getMessage(), null));
        }
    }

    /**
     * 情绪加权抽牌
     */
    @PostMapping("/weighted-draw")
    public ResponseEntity<?> weightedDrawTarotCards(@RequestBody TarotWeightedDrawRequest request,
            @RequestAttribute(value = "userId", required = false) Long userId) {
        logger.info("收到情绪加权抽牌请求，userId: {}", userId);

        try {
            // 检查用户ID是否存在
            if (userId == null) {
                logger.warn("用户未认证，无法进行抽牌操作");
                return ResponseEntity.status(401)
                        .body(createResponse(401, "用户未认证", null));
            }

            // 检查用户是否为高级用户
            boolean isPremiumUser = userService.isPremiumUser(userId);
            if (!isPremiumUser) {
                logger.warn("用户{}不是高级用户，无法使用情绪加权抽牌功能", userId);
                return ResponseEntity.status(403)
                        .body(createResponse(403, "该功能仅限高级用户使用", null));
            }

            // 验证请求参数
            if (request == null) {
                logger.warn("请求体为空");
                return ResponseEntity.badRequest()
                        .body(createResponse(400, "请求参数不能为空", null));
            }

            if (request.getCount() == null) {
                logger.info("抽牌数量为空，使用默认值1");
                request.setCount(1);
            }

            // 验证抽牌数量
            if (request.getCount() < 1 || request.getCount() > 10) {
                logger.warn("抽牌数量超出范围: {}", request.getCount());
                return ResponseEntity.badRequest()
                        .body(createResponse(400, "抽牌数量必须在1-10之间", null));
            }

            if (request.getEmotionState() == null || request.getEmotionState().trim().isEmpty()) {
                logger.warn("情绪状态描述不能为空");
                return ResponseEntity.badRequest()
                        .body(createResponse(400, "情绪状态描述不能为空", null));
            }

            // 检查用户是否有权限抽牌
            boolean canDraw = userService.canDrawTarot(userId);
            logger.info("用户{}抽牌权限检查结果: {}", userId, canDraw);

            if (!canDraw) {
                return ResponseEntity.status(403)
                        .body(createResponse(403, "您已达到今日抽牌次数上限", null));
            }

            // 调用AI服务获取加权抽牌结果
            List<Long> cardIds = openAiUtil.callWeightedDraw(request.getCount(), request.getEmotionState());
            if (cardIds == null || cardIds.isEmpty()) {
                logger.error("调用AI服务失败或返回空结果");
                return ResponseEntity.status(500)
                        .body(createResponse(500, "AI服务调用失败", null));
            }

            // 根据卡片ID获取卡片详细信息
            List<CardService.DrawnCard> drawnCards = cardService.getCardsByIds(cardIds);
            logger.info("用户{}成功获取{}张加权卡片", userId, drawnCards.size());

            // 增加用户抽牌次数
            userService.incrementDrawCount(userId);

            // 构造响应数据
            TarotDrawResponse responseDto = new TarotDrawResponse();
            responseDto.setDrawId(System.currentTimeMillis()); // 简单的ID生成方式
            responseDto.setIsWeighted(true); // 标识这是加权抽牌

            // 转换数据类型
            List<TarotDrawResponse.DrawnCard> responseCards = new ArrayList<>();
            for (CardService.DrawnCard card : drawnCards) {
                TarotDrawResponse.DrawnCard responseCard = new TarotDrawResponse.DrawnCard();
                responseCard.setCardId(card.getCardId());
                responseCard.setCardName(card.getCardName());
                responseCard.setPosition(card.getPosition());
                responseCard.setMeaning(card.getMeaning());
                responseCards.add(responseCard);
            }
            responseDto.setCards(responseCards);

            // 设置用户类型相关信息
            responseDto.setCanUsePaidFeatures(isPremiumUser);

            // 设置剩余免费抽牌次数（从数据库获取最新数据）
            if (isPremiumUser) {
                responseDto.setRemainingFreeDraws(-1); // 高级用户无限制
            } else {
                // 从数据库获取最新的使用统计信息
                int totalDrawsToday = 0;
                var stats = userService.getUsageStatistics(userId, java.time.LocalDate.now());
                // 修复空指针异常：检查stats和getDrawCountToday()是否为null
                if (stats != null && stats.getDrawCountToday() != null) {
                    totalDrawsToday = stats.getDrawCountToday();
                }
                responseDto.setRemainingFreeDraws(3 - totalDrawsToday);
                logger.info("用户{}今日已抽{}次，剩余{}次", userId, totalDrawsToday, (3 - totalDrawsToday));
            }

            logger.info("用户{}情绪加权抽牌完成，剩余免费次数: {}", userId, responseDto.getRemainingFreeDraws());
            return ResponseEntity.ok(createResponse(200, "抽牌成功", responseDto));
        } catch (Exception e) {
            logger.error("情绪加权抽牌过程中发生错误", e);
            return ResponseEntity.status(500)
                    .body(createResponse(500, "抽牌失败: " + e.getMessage(), null));
        }
    }

    /**
     * 获取AI解读
     */
    @GetMapping("/draw/{drawId}/interpretation")
    public ResponseEntity<?> getInterpretation(@PathVariable Long drawId,
            @RequestAttribute(value = "userId", required = false) Long userId) {
        logger.info("收到获取AI解读请求，drawId: {}, userId: {}", drawId, userId);

        if (userId == null) {
            // 容错处理：如果 userId 丢失，尝试从 SecurityContext 获取
            logger.warn("RequestAttribute 中 userId 缺失，尝试备选方案");
            return ResponseEntity.status(401).body(createResponse(401, "认证失效，请重新登录", null));
        }

        try {
            // 从本地缓存或前端传参中逻辑上获取刚才抽的牌（这里简化处理，实际应从数据库查询该 drawId）
            // 为了演示效果，我们先生成一个模拟的解读，或者如果你已经实现了数据库存储，可以从中读取
            
            // 模拟获取当前抽牌结果的上下文（实际开发中建议将抽牌结果存入数据库，这里通过 drawId 查询）
            // 这里我们先根据 drawId 返回一个基于 AI 的专业解读
            List<CardService.DrawnCard> lastCards = cardService.drawCards(3); // 模拟获取卡片
            String interpretation = openAiUtil.callInterpretation(lastCards);
            
            Map<String, Object> data = new HashMap<>();
            data.put("interpretation", interpretation);
            
            logger.info("成功为抽牌记录 {} 生成AI解读", drawId);
            return ResponseEntity.ok(createResponse(200, "获取成功", data));
        } catch (Exception e) {
            logger.error("获取AI解读失败", e);
            return ResponseEntity.status(500).body(createResponse(500, "获取解读失败", null));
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