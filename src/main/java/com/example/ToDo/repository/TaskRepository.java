package com.example.ToDo.repository;

import com.example.ToDo.model.Task;
import com.example.ToDo.model.Priority;
import com.example.ToDo.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    
    List<Task> findByCompletedFalse();
    
    List<Task> findByPriority(Priority priority);
    
    List<Task> findByCategory(Category category);
    
    List<Task> findByAssignee(String assignee);
    
    List<Task> findByDueDateBetween(LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT t FROM Task t WHERE t.completed = false AND t.dueDate < :now ORDER BY t.priority DESC")
    List<Task> findOverdueTasks(@Param("now") LocalDateTime now);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.completed = true")
    long countCompletedTasks();
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.completed = false")
    long countPendingTasks();
}
