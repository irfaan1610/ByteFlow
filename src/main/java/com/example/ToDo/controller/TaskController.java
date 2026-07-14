package com.example.ToDo.controller;

import com.example.ToDo.model.Task;
import com.example.ToDo.model.Priority;
import com.example.ToDo.model.Category;
import com.example.ToDo.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/tasks")
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }
    
    @GetMapping("/pending")
    public List<Task> getPendingTasks() {
        return taskRepository.findByCompletedFalse();
    }
    
    @GetMapping("/priority/{priority}")
    public List<Task> getTasksByPriority(@PathVariable Priority priority) {
        return taskRepository.findByPriority(priority);
    }
    
    @GetMapping("/category/{category}")
    public List<Task> getTasksByCategory(@PathVariable Category category) {
        return taskRepository.findByCategory(category);
    }
    
    @GetMapping("/assignee/{assignee}")
    public List<Task> getTasksByAssignee(@PathVariable String assignee) {
        return taskRepository.findByAssignee(assignee);
    }
    
    @GetMapping("/overdue")
    public List<Task> getOverdueTasks() {
        return taskRepository.findOverdueTasks(LocalDateTime.now());
    }
    
    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics() {
        long completed = taskRepository.countCompletedTasks();
        long pending = taskRepository.countPendingTasks();
        long total = completed + pending;
        
        Map<String, Object> stats = Map.of(
            "totalTasks", total,
            "completedTasks", completed,
            "pendingTasks", pending,
            "completionRate", total > 0 ? (completed * 100.0 / total) : 0
        );
        
        return ResponseEntity.ok(stats);
    }

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        return taskRepository.save(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @RequestBody Task taskDetails) {
        return taskRepository.findById(id)
            .map(task -> {
                task.setTitle(taskDetails.getTitle());
                task.setDescription(taskDetails.getDescription());
                task.setCompleted(taskDetails.isCompleted());
                task.setPriority(taskDetails.getPriority());
                task.setCategory(taskDetails.getCategory());
                task.setDueDate(taskDetails.getDueDate());
                task.setAssignee(taskDetails.getAssignee());
                task.setEstimatedHours(taskDetails.getEstimatedHours());
                task.setActualHours(taskDetails.getActualHours());
                return ResponseEntity.ok(taskRepository.save(task));
            })
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        taskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    @DeleteMapping("/completed/all")
    public void deleteCompletedTasks() {
        List<Task> completedTasks = taskRepository.findAll()
            .stream()
            .filter(Task::isCompleted)
            .toList();
        taskRepository.deleteAll(completedTasks);
    }
}