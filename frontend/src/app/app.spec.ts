import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { App } from './app';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should render tasks returned by the backend', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne('/api/tasks').flush([
      { id: 1, title: 'Write report', done: false },
      { id: 2, title: 'Prepare demo', done: true }
    ]);
    await fixture.whenStable();

    const items = (fixture.nativeElement as HTMLElement).querySelectorAll('.tasks .title');
    expect(Array.from(items).map((el) => el.textContent)).toEqual(['Write report', 'Prepare demo']);
  });

  it('should show only completed tasks with the Done filter', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne('/api/tasks').flush([
      { id: 1, title: 'Write report', done: false },
      { id: 2, title: 'Prepare demo', done: true }
    ]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const doneTab = Array.from(element.querySelectorAll<HTMLButtonElement>('.chip')).find(
      (b) => b.textContent?.trim() === 'Done'
    )!;
    doneTab.click();
    await fixture.whenStable();

    const items = element.querySelectorAll('.tasks .title');
    expect(Array.from(items).map((el) => el.textContent)).toEqual(['Prepare demo']);
    expect(element.querySelector('.progress-value')?.textContent).toBe('50%');
  });

  it('should show an error when the backend is unreachable', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne('/api/tasks').flush(null, { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('.alert')?.textContent).toContain('backend');
  });
});
