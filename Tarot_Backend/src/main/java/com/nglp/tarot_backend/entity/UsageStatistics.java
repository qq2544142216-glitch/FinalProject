package com.nglp.tarot_backend.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UsageStatistics {
    private Long id;
    private Long userId;
    private Integer drawCountToday;
    private LocalDate statisticDate;
}