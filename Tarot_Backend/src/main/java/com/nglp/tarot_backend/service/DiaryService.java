package com.nglp.tarot_backend.service;

import com.nglp.tarot_backend.entity.Diary;
import com.nglp.tarot_backend.mapper.DiaryMapper;
import com.nglp.tarot_backend.mapper.UserMapper;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DiaryService {

    @Autowired
    private DiaryMapper diaryMapper;

    @Autowired
    private UserMapper userMapper;

    /**
     * 创建心情日记
     * 
     * @param userId       用户ID
     * @param drawRecordId 关联的抽牌记录ID
     * @param content      日记内容
     * @param mood         心情标签
     * @return 创建的日记对象
     */
    public Diary createDiary(Long userId, Long drawRecordId, String content, String mood) {
        // 检查用户是否存在
        if (userMapper.findById(userId) == null) {
            throw new IllegalArgumentException("用户不存在");
        }

        // 检查该抽牌记录是否已经有关联的日记
        if (diaryMapper.countByDrawRecordId(drawRecordId) > 0) {
            throw new IllegalArgumentException("该抽牌记录已经有关联的日记");
        }

        // 创建日记对象
        Diary diary = new Diary();
        diary.setUserId(userId);
        diary.setDrawRecordId(drawRecordId);
        diary.setContent(content);
        diary.setMood(mood != null ? mood : "");
        diary.setCreatedAt(LocalDateTime.now());

        // 插入数据库
        diaryMapper.insert(diary);

        return diary;
    }

    /**
     * 更新心情日记
     * 
     * @param id      日记ID
     * @param userId  用户ID
     * @param content 日记内容
     * @param mood    心情标签
     * @return 更新后的日记对象
     */
    public Diary updateDiary(Long id, Long userId, String content, String mood) {
        // 检查日记是否存在且属于该用户
        Diary diary = diaryMapper.findById(id);
        if (diary == null || !diary.getUserId().equals(userId)) {
            throw new IllegalArgumentException("日记不存在或无权修改");
        }

        // 更新内容
        diary.setContent(content);
        diary.setMood(mood != null ? mood : "");
        diary.setUpdatedAt(LocalDateTime.now());

        // 更新数据库
        diaryMapper.update(diary);

        return diary;
    }

    /**
     * 根据ID获取日记
     * 
     * @param id 日记ID
     * @return 日记对象
     */
    public Diary getDiaryById(Long id) {
        return diaryMapper.findById(id);
    }

    /**
     * 根据ID和用户ID删除日记
     * 
     * @param id     日记ID
     * @param userId 用户ID
     * @return 是否删除成功
     */
    public boolean deleteDiaryByIdAndUserId(Long id, Long userId) {
        // 检查日记是否存在且属于该用户
        int count = diaryMapper.countByIdAndUserId(id, userId);
        if (count <= 0) {
            return false; // 日记不存在或不属于该用户
        }

        // 删除日记
        int deletedRows = diaryMapper.deleteByIdAndUserId(id, userId);
        return deletedRows > 0;
    }

    /**
     * 检查日记是否属于指定用户
     * 
     * @param id     日记ID
     * @param userId 用户ID
     * @return 是否属于该用户
     */
    public boolean isDiaryBelongToUser(Long id, Long userId) {
        int count = diaryMapper.countByIdAndUserId(id, userId);
        return count > 0;
    }

    /**
     * 分页查询用户的日记列表
     * 
     * @param userId 用户ID
     * @param page   页码（从1开始）
     * @param size   每页数量
     * @return 日记列表和分页信息
     */
    public DiaryPageResult getDiariesByUserId(Long userId, int page, int size) {
        // 参数校验
        if (page < 1)
            page = 1;
        if (size < 1)
            size = 10;
        if (size > 100)
            size = 100; // 限制每页最大数量

        // 计算偏移量
        int offset = (page - 1) * size;

        // 查询总数
        int total = diaryMapper.countByUserId(userId);

        // 查询当前页数据
        List<Diary> diaries = diaryMapper.findByUserIdWithPagination(userId, offset, size);

        // 构造分页结果
        DiaryPageResult result = new DiaryPageResult();
        result.setList(diaries);
        result.setTotal(total);
        result.setPage(page);
        result.setSize(size);

        return result;
    }

    /**
     * 日记分页结果类
     */
    @Setter
    @Getter
    public static class DiaryPageResult {
        private List<Diary> list;
        private int total;
        private int page;
        private int size;

    }
}