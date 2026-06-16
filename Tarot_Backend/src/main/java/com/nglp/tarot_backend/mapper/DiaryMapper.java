package com.nglp.tarot_backend.mapper;

import com.nglp.tarot_backend.entity.Diary;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface DiaryMapper {

        @Insert("INSERT INTO diary(user_id, draw_record_id, content, mood, created_at) " +
                        "VALUES(#{userId}, #{drawRecordId}, #{content}, #{mood}, NOW())")
        @Options(useGeneratedKeys = true, keyProperty = "id")
        void insert(Diary diary);

        @Update("UPDATE diary SET content = #{content}, mood = #{mood}, updated_at = NOW() WHERE id = #{id}")
        void update(Diary diary);

        @Select("SELECT * FROM diary WHERE id = #{id}")
        @Results({
                        @Result(property = "id", column = "id"),
                        @Result(property = "userId", column = "user_id"),
                        @Result(property = "drawRecordId", column = "draw_record_id"),
                        @Result(property = "content", column = "content"),
                        @Result(property = "mood", column = "mood"),
                        @Result(property = "createdAt", column = "created_at"),
                        @Result(property = "updatedAt", column = "updated_at")
        })
        Diary findById(Long id);

        @Select("SELECT COUNT(*) FROM diary WHERE draw_record_id = #{drawRecordId}")
        int countByDrawRecordId(Long drawRecordId);

        @Delete("DELETE FROM diary WHERE id = #{id} AND user_id = #{userId}")
        int deleteByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

        @Select("SELECT COUNT(*) FROM diary WHERE id = #{id} AND user_id = #{userId}")
        int countByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

        @Select("SELECT COUNT(*) FROM diary WHERE user_id = #{userId}")
        int countByUserId(Long userId);

        @Select("SELECT * FROM diary WHERE user_id = #{userId} ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
        @Results({
                        @Result(property = "id", column = "id"),
                        @Result(property = "userId", column = "user_id"),
                        @Result(property = "drawRecordId", column = "draw_record_id"),
                        @Result(property = "content", column = "content"),
                        @Result(property = "mood", column = "mood"),
                        @Result(property = "createdAt", column = "created_at"),
                        @Result(property = "updatedAt", column = "updated_at")
        })
        List<Diary> findByUserIdWithPagination(@Param("userId") Long userId, @Param("offset") int offset,
                        @Param("limit") int limit);
}