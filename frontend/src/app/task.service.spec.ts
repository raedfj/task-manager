import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should create a task with POST', () => {
    service.create({ title: 'New', done: false }).subscribe((task) => expect(task.id).toBe(1));

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, title: 'New', done: false });
  });

  it('should update a task with PUT', () => {
    service.update({ id: 3, title: 'Edit', done: true }).subscribe();

    const req = httpMock.expectOne('/api/tasks/3');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 3, title: 'Edit', done: true });
  });

  it('should delete a task with DELETE', () => {
    service.delete(5).subscribe();

    const req = httpMock.expectOne('/api/tasks/5');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
