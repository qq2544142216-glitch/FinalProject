package com.nglp.tarot_backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Diary {
    private Long id;
    private Long userId;
    private Long drawRecordId;
    private String content;
    private String mood;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}