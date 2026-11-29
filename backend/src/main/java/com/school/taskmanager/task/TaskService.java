package com.school.taskmanager.task;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.stereotype.Service;

@Service
public class TaskService {

    private final Map<Long, Task> tasks = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    public List<Task> findAll() {
        List<Task> result = new ArrayList<>(tasks.values());
        result.sort(Comparator.comparing(Task::getId));
        return result;
    }

    public Task findById(Long id) {
        Task task = tasks.get(id);
        if (task == null) {
            throw new TaskNotFoundException(id);
        }
        return task;
    }

    public Task create(Task input) {
        validate(input);
        Task task = new Task(nextId.getAndIncrement(), input.getTitle().trim(), input.getDescription(), input.isDone());
        tasks.put(task.getId(), task);
        return task;
    }

    public Task update(Long id, Task input) {
        validate(input);
        Task task = findById(id);
        task.setTitle(input.getTitle().trim());
        task.setDescription(input.getDescription());
        task.setDone(input.isDone());
        return task;
    }

    public void delete(Long id) {
        if (tasks.remove(id) == null) {
            throw new TaskNotFoundException(id);
        }
    }

    private void validate(Task input) {
        if (input == null || input.getTitle() == null || input.getTitle().isBlank()) {
            throw new IllegalArgumentException("Title is required");
        }
    }
}
