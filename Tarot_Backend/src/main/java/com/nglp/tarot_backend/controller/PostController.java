package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.entity.Post;
import com.nglp.tarot_backend.service.PostService;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/community/posts")
public class PostController {
    
    private static final Logger logger = LoggerFactory.getLogger(PostController.class);
    
    @Autowired
    private PostService postService;
    
    /**
     * 发布匿名帖子
     */
    @PostMapping
    public ResponseEntity<?> createPost(@RequestBody CreatePostRequest request,
                                        @RequestAttribute("userId") Long userId) {
        logger.info("收到发布帖子请求，用户ID: {}", userId);
        
        try {
            // 参数校验
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                logger.warn("帖子内容不能为空");
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "帖子内容不能为空", null));
            }
            
            // 创建帖子
            Post post = postService.createPost(request.getContent());
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            data.put("id", post.getId());
            data.put("content", post.getContent());
            data.put("likeCount", post.getLikeCount());
            data.put("createdAt", post.getCreatedAt());
            
            logger.info("帖子发布成功，帖子ID: {}", post.getId());
            return ResponseEntity.ok(createResponse(200, "发布成功", data));
            
        } catch (Exception e) {
            logger.error("发布帖子过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "发布帖子失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 获取社区帖子列表（分页）
     */
    @GetMapping
    public ResponseEntity<?> getPostList(@RequestParam(defaultValue = "1") Integer page,
                                         @RequestParam(defaultValue = "10") Integer size,
                                         @RequestAttribute("userId") Long userId) {
        logger.info("收到获取帖子列表请求，用户ID: {}, 页码: {}, 每页数量: {}", userId, page, size);
        
        try {
            // 获取帖子列表
            PostService.PostPageResult result = postService.getPostsWithPagination(page, size);

            Map<String, Object> data = new HashMap<>();
            data.put("list", result.getList());
            data.put("total", result.getTotal());
            data.put("page", result.getPage());
            data.put("size", result.getSize());
            
            logger.info("获取帖子列表成功，共{}条记录", result.getTotal());
            return ResponseEntity.ok(createResponse(200, "获取成功", data));
            
        } catch (Exception e) {
            logger.error("获取帖子列表过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "获取帖子列表失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 点赞帖子
     */
    @PostMapping("/{id}/like")
    public ResponseEntity<?> likePost(@PathVariable Long id,
                                      @RequestAttribute("userId") Long userId) {
        logger.info("收到点赞帖子请求，帖子ID: {}, 用户ID: {}", id, userId);
        
        try {
            // 点赞帖子
            int likeCount = postService.likePost(id);

            Map<String, Object> data = new HashMap<>();
            data.put("likeCount", likeCount);
            
            logger.info("帖子点赞成功，帖子ID: {}, 当前点赞数: {}", id, likeCount);
            return ResponseEntity.ok(createResponse(200, "点赞成功", data));
            
        } catch (IllegalArgumentException e) {
            logger.warn("点赞帖子参数错误: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(createResponse(400, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("点赞帖子过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "点赞帖子失败: " + e.getMessage(), null));
        }
    }
    
    // 创建统一响应格式
    private Map<String, Object> createResponse(int code, String message, Object data) {
        Map<String, Object> response = new HashMap<>();
        response.put("code", code);
        response.put("message", message);
        response.put("data", data);
        return response;
    }
    
    // 发布帖子请求数据类
    @Setter
    @Getter
    static class CreatePostRequest {
        private String content;

    }
}