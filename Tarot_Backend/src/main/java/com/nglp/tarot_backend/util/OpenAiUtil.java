package com.nglp.tarot_backend.util;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nglp.tarot_backend.entity.Card;
import com.nglp.tarot_backend.service.CardService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

/**
 * OpenAI工具类，用于调用DeepSeek等兼容OpenAI接口的AI服务
 * 现已改为使用Spring AI实现
 */
@Component
public class OpenAiUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(OpenAiUtil.class);
    
    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;
    private final CardService cardService;
    
    @Autowired
    public OpenAiUtil(ChatClient.Builder chatClientBuilder, CardService cardService) {
        this.chatClient = chatClientBuilder.build();
        this.objectMapper = new ObjectMapper();
        this.cardService = cardService;
    }
    
    /**
     * 调用AI服务对抽牌结果进行专业解读
     * 
     * @param cards 抽中的卡片列表（包含正逆位信息）
     * @return AI解读文本
     */
    public String callInterpretation(List<CardService.DrawnCard> cards) {
        try {
            // 构造卡片信息的详细描述
            String cardsDetail = cards.stream()
                    .map(c -> String.format("[%s (%s): %s]", c.getCardName(), c.getPosition(), c.getMeaning()))
                    .collect(Collectors.joining(", "));

            String prompt = String.format(
                "你是一位资深的塔罗牌占卜师。请根据以下抽出的塔罗牌进行深入、专业且富有启发性的解读：\n" +
                "抽牌列表：%s\n\n" +
                "要求：\n" +
                "1. 分析每张牌在当前位置的含义及其相互间的联系。\n" +
                "2. 给出整体的建议或启示。\n" +
                "3. 语气要柔和、睿智且具有同理心。\n" +
                "4. 直接返回解读正文，不要包含任何开场白或结束语。",
                cardsDetail
            );

            // 使用Spring AI ChatClient发送请求
            String content = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            logger.info("AI解读生成成功");
            return content;
        } catch (Exception e) {
            logger.error("生成AI解读时发生异常", e);
            return "星象暂时模糊，请稍后再试。宇宙的能量正在汇聚中...";
        }
    }
    
    /**
     * 调用AI服务进行情绪加权抽牌
     * 
     * @param count 抽牌数量
     * @param emotionState 用户情绪状态描述
     * @return 卡片ID列表
     */
    public List<Long> callWeightedDraw(Integer count, String emotionState) {
        try {
            // 构造请求消息
            String prompt = String.format(
                "根据用户的情绪状态描述，从塔罗牌中选择%d张最符合当前情绪状态的牌。" +
                "只返回一个包含卡片ID的JSON数组，不要包含其他任何内容。" +
                "用户情绪状态：%s\n" +
                "塔罗牌列表：%s",
                count, emotionState, getAllCardsInfo()
            );

            
            // 使用Spring AI ChatClient发送请求并获取响应
            String content = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            
            // 将JSON数组字符串转换为List<Long>
            List<Long> cardIds = objectMapper.readValue(content, new TypeReference<List<Long>>() {});
            logger.info("AI加权后的卡片ID列表: {}", cardIds);
            return cardIds;
        } catch (Exception e) {
            logger.error("调用AI服务时发生异常", e);
            return null;
        }
    }
    
    /**
     * 获取所有塔罗牌的信息，构建提示词
     * 
     * @return 塔罗牌信息字符串
     */
    private String getAllCardsInfo() {
        List<Card> cards = cardService.getAllCards();
        return cards.stream()
                .map(card -> card.getId() + "-" + card.getCardName())
                .collect(Collectors.joining(", "));
    }
}