package com.nglp.tarot_backend.service;

import com.nglp.tarot_backend.entity.Post;
import com.nglp.tarot_backend.mapper.PostMapper;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PostService {
    
    @Autowired
    private PostMapper postMapper;
    
    /**
     * 创建社区帖子
     * @param content 帖子内容
     * @return 创建的帖子对象
     */
    public Post createPost(String content) {
        // 创建帖子对象
        Post post = new Post();
        post.setContent(content);
        post.setLikeCount(0);
        
        // 插入数据库
        postMapper.insert(post);
        
        return post;
    }
    
    /**
     * 分页查询帖子列表
     * @param page 页码（从1开始）
     * @param size 每页数量
     * @return 帖子列表和分页信息
     */
    public PostPageResult getPostsWithPagination(int page, int size) {
        // 参数校验
        if (page < 1) page = 1;
        if (size < 1) size = 10;
        if (size > 100) size = 100; // 限制每页最大数量
        
        // 计算偏移量
        int offset = (page - 1) * size;
        
        // 查询总数
        int total = postMapper.countAllPosts();
        
        // 查询当前页数据
        List<Post> posts = postMapper.findPostsWithPagination(offset, size);
        
        // 构造分页结果
        PostPageResult result = new PostPageResult();
        result.setList(posts);
        result.setTotal(total);
        result.setPage(page);
        result.setSize(size);
        
        return result;
    }
    
    /**
     * 点赞帖子
     * @param id 帖子ID
     * @return 点赞后的点赞数
     */
    public int likePost(Long id) {
        // 获取帖子
        Post post = postMapper.findById(id);
        if (post == null) {
            throw new IllegalArgumentException("帖子不存在");
        }
        
        // 增加点赞数
        post.setLikeCount(post.getLikeCount() + 1);
        
        // 更新数据库
        postMapper.updateLikeCount(post);
        
        return post.getLikeCount();
    }
    
    /**
     * 帖子分页结果类
     */
    @Setter
    @Getter
    public static class PostPageResult {
        private List<Post> list;
        private int total;
        private int page;
        private int size;

    }
}