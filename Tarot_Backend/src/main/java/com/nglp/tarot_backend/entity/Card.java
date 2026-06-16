package com.nglp.tarot_backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Card {
    private Long id;
    private String cardName;
    private String cardMeaningUpright;
    private String cardMeaningReversed;
    private String cardDescription;
    private String suit;
}