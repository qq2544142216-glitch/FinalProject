package com.nglp.tarot_backend.service;

import com.nglp.tarot_backend.entity.Card;
import com.nglp.tarot_backend.mapper.CardMapper;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;
import java.util.ArrayList;
import java.util.Collections;

@Service
public class CardService {
    
    @Autowired
    private CardMapper cardMapper;
    
    /**
     * 获取所有塔罗牌
     * @return 塔罗牌列表
     */
    public List<Card> getAllCards() {
        return cardMapper.findAll();
    }
    
    /**
     * 随机抽取指定数量的塔罗牌（不重复）
     * @param count 抽取数量
     * @return 抽取的塔罗牌列表
     */
    public List<DrawnCard> drawCards(int count) {
        // 获取所有塔罗牌
        List<Card> allCards = cardMapper.findAll();
        
        // 验证抽牌数量
        if (count <= 0 || count > allCards.size()) {
            throw new IllegalArgumentException("Invalid card count");
        }
        
        // 随机抽取不重复的卡片
        Collections.shuffle(allCards);
        List<Card> drawnCards = new ArrayList<>(allCards.subList(0, count));
        
        // 处理每张卡片的正逆位
        List<DrawnCard> result = new ArrayList<>();
        Random random = new Random();
        for (Card card : drawnCards) {
            DrawnCard drawnCard = new DrawnCard();
            drawnCard.setCardId(card.getId());
            drawnCard.setCardName(card.getCardName());
            
            // 随机确定正位或逆位（true为正位，false为逆位）
            boolean isUpright = random.nextBoolean();
            drawnCard.setPosition(isUpright ? "正位" : "逆位");
            drawnCard.setMeaning(isUpright ? card.getCardMeaningUpright() : card.getCardMeaningReversed());
            
            result.add(drawnCard);
        }
        
        return result;
    }
    
    /**
     * 根据卡片ID列表获取卡片信息
     * @param cardIds 卡片ID列表
     * @return 卡片信息列表
     */
    public List<DrawnCard> getCardsByIds(List<Long> cardIds) {
        List<DrawnCard> result = new ArrayList<>();
        Random random = new Random();
        
        for (Long cardId : cardIds) {
            Card card = cardMapper.findById(cardId);
            if (card != null) {
                DrawnCard drawnCard = new DrawnCard();
                drawnCard.setCardId(card.getId());
                drawnCard.setCardName(card.getCardName());
                
                // 随机确定正位或逆位（true为正位，false为逆位）
                boolean isUpright = random.nextBoolean();
                drawnCard.setPosition(isUpright ? "正位" : "逆位");
                drawnCard.setMeaning(isUpright ? card.getCardMeaningUpright() : card.getCardMeaningReversed());
                
                result.add(drawnCard);
            }
        }
        
        return result;
    }
    
    /**
     * 用于表示抽到的卡片信息
     */
    @Setter
    @Getter
    public static class DrawnCard {
        private Long cardId;
        private String cardName;
        private String position; // 正位或逆位
        private String meaning;  // 根据正逆位确定的含义

    }
}