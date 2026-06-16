package com.nglp.tarot_backend.controller;

import com.nglp.tarot_backend.dto.CreateDiaryRequest;
import com.nglp.tarot_backend.entity.Diary;
import com.nglp.tarot_backend.service.DiaryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/diary")
public class DiaryController {
    
    private static final Logger logger = LoggerFactory.getLogger(DiaryController.class);
    
    @Autowired
    private DiaryService diaryService;
    
    /**
     * 创建心情日记
     */
    @PostMapping
    public ResponseEntity<?> createDiary(@RequestBody CreateDiaryRequest request,
                                       @RequestAttribute("userId") Long userId) {
        logger.info("收到创建日记请求，用户ID: {}, 抽牌记录ID: {}", userId, request.getDrawId());
        
        try {
            // 参数校验
            if (request.getDrawId() == null) {
                logger.warn("关联的抽牌记录ID不能为空");
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "关联的抽牌记录ID不能为空", null));
            }
            
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                logger.warn("日记内容不能为空");
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "日记内容不能为空", null));
            }
            
            // 创建日记
            Diary diary = diaryService.createDiary(
                userId, 
                request.getDrawId(), 
                request.getContent(), 
                request.getMood()
            );
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            data.put("id", diary.getId());
            data.put("userId", diary.getUserId());
            data.put("drawId", diary.getDrawRecordId());
            data.put("content", diary.getContent());
            data.put("mood", diary.getMood());
            data.put("createdAt", diary.getCreatedAt());
            
            logger.info("日记创建成功，日记ID: {}", diary.getId());
            return ResponseEntity.ok(createResponse(200, "创建成功", data));
            
        } catch (IllegalArgumentException e) {
            logger.warn("创建日记参数错误: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(createResponse(400, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("创建日记过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "创建日记失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 更新心情日记
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDiary(@PathVariable Long id,
                                       @RequestBody CreateDiaryRequest request,
                                       @RequestAttribute("userId") Long userId) {
        logger.info("收到更新日记请求，日记ID: {}, 用户ID: {}", id, userId);
        
        try {
            // 参数校验
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                logger.warn("日记内容不能为空");
                return ResponseEntity.badRequest()
                    .body(createResponse(400, "日记内容不能为空", null));
            }
            
            // 更新日记
            Diary diary = diaryService.updateDiary(
                id,
                userId, 
                request.getContent(), 
                request.getMood()
            );
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            data.put("id", diary.getId());
            data.put("userId", diary.getUserId());
            data.put("drawId", diary.getDrawRecordId());
            data.put("content", diary.getContent());
            data.put("mood", diary.getMood());
            data.put("updatedAt", diary.getUpdatedAt());
            
            logger.info("日记更新成功，日记ID: {}", diary.getId());
            return ResponseEntity.ok(createResponse(200, "更新成功", data));
            
        } catch (IllegalArgumentException e) {
            logger.warn("更新日记参数错误: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(createResponse(400, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("更新日记过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "更新日记失败: " + e.getMessage(), null));
        }
    }

    /**
     * 查询日记列表（分页）
     */
    @GetMapping
    public ResponseEntity<?> getDiaryList(@RequestParam(defaultValue = "1") Integer page,
                                        @RequestParam(defaultValue = "10") Integer size,
                                        @RequestAttribute("userId") Long userId) {
        logger.info("收到查询日记列表请求，用户ID: {}, 页码: {}, 每页数量: {}", userId, page, size);
        
        try {
            // 参数校验和处理
            if (page == null || page < 1) {
                page = 1;
            }
            
            if (size == null || size < 1) {
                size = 10;
            }
            
            if (size > 100) {
                size = 100; // 限制最大每页数量
            }
            
            // 查询日记列表
            DiaryService.DiaryPageResult pageResult = diaryService.getDiariesByUserId(userId, page, size);
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            
            // 转换日记列表数据格式
            List<Map<String, Object>> diaryList = new ArrayList<>();
            for (Diary diary : pageResult.getList()) {
                Map<String, Object> diaryMap = new HashMap<>();
                diaryMap.put("id", diary.getId());
                diaryMap.put("drawId", diary.getDrawRecordId());
                diaryMap.put("content", diary.getContent());
                diaryMap.put("mood", diary.getMood());
                diaryMap.put("createdAt", diary.getCreatedAt());
                diaryList.add(diaryMap);
            }
            
            data.put("list", diaryList);
            data.put("total", pageResult.getTotal());
            data.put("page", pageResult.getPage());
            data.put("size", pageResult.getSize());
            
            logger.info("查询日记列表成功，用户ID: {}, 总数: {}", userId, pageResult.getTotal());
            return ResponseEntity.ok(createResponse(200, "获取成功", data));
            
        } catch (Exception e) {
            logger.error("查询日记列表过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "查询日记列表失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 根据ID获取日记详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getDiaryById(@PathVariable Long id,
                                        @RequestAttribute("userId") Long userId) {
        logger.info("收到获取日记详情请求，日记ID: {}, 用户ID: {}", id, userId);
        
        try {
            // 获取日记
            Diary diary = diaryService.getDiaryById(id);
            
            // 检查日记是否存在
            if (diary == null) {
                logger.warn("日记不存在，日记ID: {}", id);
                return ResponseEntity.badRequest()
                    .body(createResponse(404, "日记不存在", null));
            }
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            data.put("id", diary.getId());
            data.put("userId", diary.getUserId());
            data.put("drawId", diary.getDrawRecordId());
            data.put("content", diary.getContent());
            data.put("mood", diary.getMood());
            data.put("createdAt", diary.getCreatedAt());
            
            logger.info("获取日记详情成功，日记ID: {}", id);
            return ResponseEntity.ok(createResponse(200, "获取成功", data));
            
        } catch (Exception e) {
            logger.error("获取日记详情过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "获取日记详情失败: " + e.getMessage(), null));
        }
    }
    
    /**
     * 根据ID删除日记
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDiaryById(@PathVariable Long id,
                                           @RequestAttribute("userId") Long userId) {
        logger.info("收到删除日记请求，日记ID: {}, 用户ID: {}", id, userId);
        
        try {
            // 检查日记是否属于该用户
            if (!diaryService.isDiaryBelongToUser(id, userId)) {
                logger.warn("用户{}尝试删除不属于自己或不存在的日记{}", userId, id);
                return ResponseEntity.status(403)
                    .body(createResponse(403, "无权限删除不属于自己或该日记不存在", null));
            }
            
            // 删除日记
            boolean deleted = diaryService.deleteDiaryByIdAndUserId(id, userId);
            
            if (deleted) {
                logger.info("日记删除成功，日记ID: {}", id);
                return ResponseEntity.ok(createResponse(200, "删除成功", null));
            } else {
                logger.warn("日记删除失败，日记ID: {}", id);
                return ResponseEntity.status(500)
                    .body(createResponse(500, "删除失败", null));
            }
            
        } catch (Exception e) {
            logger.error("删除日记过程中发生错误", e);
            return ResponseEntity.status(500)
                .body(createResponse(500, "删除日记失败: " + e.getMessage(), null));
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
}