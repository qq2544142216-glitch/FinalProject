package com.nglp.tarot_backend.mapper;

import com.nglp.tarot_backend.entity.Post;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface PostMapper {
    
    @Insert("INSERT INTO community_post(content, like_count, created_at) " +
            "VALUES(#{content}, #{likeCount}, NOW())")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insert(Post post);
    
    @Select("SELECT * FROM community_post WHERE id = #{id}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "content", column = "content"),
        @Result(property = "likeCount", column = "like_count"),
        @Result(property = "createdAt", column = "created_at")
    })
    Post findById(Long id);
    
    @Select("SELECT * FROM community_post ORDER BY created_at DESC LIMIT #{offset}, #{size}")
    @Results({
        @Result(property = "id", column = "id"),
        @Result(property = "content", column = "content"),
        @Result(property = "likeCount", column = "like_count"),
        @Result(property = "createdAt", column = "created_at")
    })
    List<Post> findPostsWithPagination(@Param("offset") int offset, @Param("size") int size);
    
    @Select("SELECT COUNT(*) FROM community_post")
    int countAllPosts();
    
    @Update("UPDATE community_post SET like_count = #{likeCount} WHERE id = #{id}")
    void updateLikeCount(Post post);
}