import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { App } from './app';
import { JobPostingService } from './job-posting-service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render extract and save buttons disabled initially', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const buttons = Array.from(compiled.querySelectorAll('button'));
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Extract', 'Save']);
    expect(buttons.every((b) => b.disabled)).toBe(true);
  });

  it('should show required error and missing warning when extracted fields are null', async () => {
    const service = TestBed.inject(JobPostingService);
    vi.spyOn(service, 'extract').mockReturnValue(
      of({
        job_title: 'Data Analyst',
        company_name: null,
        location: 'remote',
        employment_type: 'part-time',
        salary: null,
      }),
    );

    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.jobPosting.set('Part-time Data Analyst, remote.');

    await app.extractJobPosting();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const errors = Array.from(compiled.querySelectorAll('.field-error')).map((el) =>
      el.textContent?.trim(),
    );
    const warnings = Array.from(compiled.querySelectorAll('.field-warning')).map((el) =>
      el.textContent?.trim(),
    );
    expect(errors).toEqual(['Company name is required']);
    expect(warnings).toEqual(['Not found']);
  });
});
