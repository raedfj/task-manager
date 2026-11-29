package com.school.taskmanager.task;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TaskServiceTest {

    private TaskService service;

    @BeforeEach
    void setUp() {
        service = new TaskService();
    }

    @Test
    void createAssignsIdAndStoresTask() {
        Task created = service.create(new Task(null, "  Write report ", "Phase 1", false));

        assertThat(created.getId()).isEqualTo(1L);
        assertThat(created.getTitle()).isEqualTo("Write report");
        assertThat(service.findAll()).hasSize(1);
    }

    @Test
    void createRejectsBlankTitle() {
        assertThatThrownBy(() -> service.create(new Task(null, " ", null, false)))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void findAllReturnsTasksSortedById() {
        service.create(new Task(null, "First", null, false));
        service.create(new Task(null, "Second", null, false));

        assertThat(service.findAll()).extracting(Task::getTitle).containsExactly("First", "Second");
    }

    @Test
    void updateChangesExistingTask() {
        Task created = service.create(new Task(null, "Old", null, false));

        Task updated = service.update(created.getId(), new Task(null, "New", "desc", true));

        assertThat(updated.getTitle()).isEqualTo("New");
        assertThat(updated.getDescription()).isEqualTo("desc");
        assertThat(updated.isDone()).isTrue();
    }

    @Test
    void updateUnknownTaskThrowsNotFound() {
        assertThatThrownBy(() -> service.update(42L, new Task(null, "X", null, false)))
                .isInstanceOf(TaskNotFoundException.class);
    }

    @Test
    void deleteRemovesTask() {
        Task created = service.create(new Task(null, "To delete", null, false));

        service.delete(created.getId());

        assertThat(service.findAll()).isEmpty();
    }

    @Test
    void deleteUnknownTaskThrowsNotFound() {
        assertThatThrownBy(() -> service.delete(42L)).isInstanceOf(TaskNotFoundException.class);
    }
}
