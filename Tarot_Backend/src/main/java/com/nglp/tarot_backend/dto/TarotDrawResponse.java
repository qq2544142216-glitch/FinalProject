package com.nglp.tarot_backend.dto;

import lombok.Data;
import java.util.List;

@Data
public class TarotDrawResponse {
    private Long drawId;
    private List<DrawnCard> cards;
    private Boolean canUsePaidFeatures;
    private Integer remainingFreeDraws;
    private Boolean isWeighted; // 是否为加权抽牌
    
    @Data
    public static class DrawnCard {
        private Long cardId;
        private String cardName;
        private String position;
        private String meaning;
    }
}