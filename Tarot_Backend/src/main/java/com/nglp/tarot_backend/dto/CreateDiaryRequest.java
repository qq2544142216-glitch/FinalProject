package com.nglp.tarot_backend.dto;

import lombok.Data;

@Data
public class CreateDiaryRequest {
//    @NotNull(message = "关联的抽牌记录ID不能为空")
    private Long drawId;
    
//    @NotBlank(message = "日记内容不能为空")
    private String content;
    
    private String mood;
}