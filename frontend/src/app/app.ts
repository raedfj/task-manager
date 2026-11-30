import { Component, ElementRef, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Task } from './task';
import { TaskService } from './task.service';

export type Filter = 'all' | 'active' | 'done';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly taskService = inject(TaskService);

  protected readonly tasks = signal<Task[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly filter = signal<Filter>('all');

  protected readonly newTitle = signal('');
  protected readonly newDescription = signal('');

  protected readonly editingId = signal<number | null>(null);
  protected readonly editTitle = signal('');
  protected readonly editDescription = signal('');
  private readonly editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');

  protected readonly filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'done', label: 'Done' }
  ];

  protected readonly doneCount = computed(() => this.tasks().filter((t) => t.done).length);
  protected readonly openCount = computed(() => this.tasks().length - this.doneCount());
  protected readonly progress = computed(() =>
    this.tasks().length ? Math.round((this.doneCount() / this.tasks().length) * 100) : 0
  );
  protected readonly visibleTasks = computed(() => {
    switch (this.filter()) {
      case 'active':
        return this.tasks().filter((t) => !t.done);
      case 'done':
        return this.tasks().filter((t) => t.done);
      default:
        return this.tasks();
    }
  });

  constructor() {
    effect(() => this.editInput()?.nativeElement.focus());
  }

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.taskService.findAll().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.error.set('');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Cannot reach the backend. Make sure it is running on port 8080.');
        this.loading.set(false);
      }
    });
  }

  protected add(): void {
    const title = this.newTitle().trim();
    if (!title) {
      return;
    }
    const description = this.newDescription().trim();
    this.taskService.create({ title, description, done: false }).subscribe({
      next: (task) => {
        this.tasks.update((tasks) => [...tasks, task]);
        this.newTitle.set('');
        this.newDescription.set('');
        if (this.filter() === 'done') {
          this.filter.set('all');
        }
      },
      error: () => this.error.set('Could not add the task.')
    });
  }

  protected toggle(task: Task): void {
    this.save({ ...task, done: !task.done });
  }

  protected startEdit(task: Task): void {
    this.editingId.set(task.id ?? null);
    this.editTitle.set(task.title);
    this.editDescription.set(task.description ?? '');
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected saveEdit(task: Task): void {
    const title = this.editTitle().trim();
    if (!title) {
      return;
    }
    this.save({ ...task, title, description: this.editDescription().trim() });
    this.editingId.set(null);
  }

  protected remove(task: Task): void {
    this.taskService.delete(task.id!).subscribe({
      next: () => this.tasks.update((tasks) => tasks.filter((t) => t.id !== task.id)),
      error: () => this.error.set('Could not delete the task.')
    });
  }

  protected clearCompleted(): void {
    const done = this.tasks().filter((t) => t.done);
    if (!done.length) {
      return;
    }
    forkJoin(done.map((t) => this.taskService.delete(t.id!))).subscribe({
      next: () => this.tasks.update((tasks) => tasks.filter((t) => !t.done)),
      error: () => {
        this.error.set('Could not clear completed tasks.');
        this.load();
      }
    });
  }

  private save(task: Task): void {
    this.taskService.update(task).subscribe({
      next: (saved) => this.tasks.update((tasks) => tasks.map((t) => (t.id === saved.id ? saved : t))),
      error: () => this.error.set('Could not update the task.')
    });
  }
}
