package com.nglp.tarot_backend.mapper;

import com.nglp.tarot_backend.entity.UsageStatistics;
import org.apache.ibatis.annotations.*;

import java.time.LocalDate;

@Mapper
public interface UsageStatisticsMapper {
    
    @Select("SELECT * FROM usage_statistics WHERE user_id = #{userId} AND statistic_date = #{date}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "userId", column = "user_id"),
        @Result(property = "drawCountToday", column = "draw_count_today"),
        @Result(property = "statisticDate", column = "statistic_date")
    })
    UsageStatistics findByUserIdAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);
    
    @Insert("INSERT INTO usage_statistics(user_id, draw_count_today, statistic_date) " +
            "VALUES(#{userId}, #{drawCountToday}, #{statisticDate})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insert(UsageStatistics usageStatistics);
    
    @Update("UPDATE usage_statistics SET draw_count_today = #{drawCountToday} WHERE id = #{id}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "userId", column = "user_id"),
        @Result(property = "drawCountToday", column = "draw_count_today"),
        @Result(property = "statisticDate", column = "statistic_date")
    })
    void updateDrawCount(UsageStatistics usageStatistics);
}