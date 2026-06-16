package com.nglp.tarot_backend.dto;

import lombok.Data;

@Data
public class TarotWeightedDrawRequest {
    private Integer count;
    private String emotionState;
}