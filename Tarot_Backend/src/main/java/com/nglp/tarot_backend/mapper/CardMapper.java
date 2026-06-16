package com.nglp.tarot_backend.mapper;

import com.nglp.tarot_backend.entity.Card;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface CardMapper {
    
    @Select("SELECT * FROM tarot_card")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "cardName", column = "card_name"),
        @Result(property = "cardMeaningUpright", column = "card_meaning_upright"),
        @Result(property = "cardMeaningReversed", column = "card_meaning_reversed"),
        @Result(property = "cardDescription", column = "card_description"),
        @Result(property = "suit", column = "suit")
    })
    List<Card> findAll();
    
    @Select("SELECT * FROM tarot_card WHERE id = #{id}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "cardName", column = "card_name"),
        @Result(property = "cardMeaningUpright", column = "card_meaning_upright"),
        @Result(property = "cardMeaningReversed", column = "card_meaning_reversed"),
        @Result(property = "cardDescription", column = "card_description"),
        @Result(property = "suit", column = "suit")
    })
    Card findById(Long id);
}