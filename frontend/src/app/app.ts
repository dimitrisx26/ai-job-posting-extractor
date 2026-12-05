import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, model, ModelSignal, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { JobPostingService } from './job-posting-service';

type JobPosting = {
  job_title: string;
  company_name: string;
  location: string;
  employment_type: string;
  salary: string;
};

@Component({
  imports: [FormsModule, FormRoot, FormField],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('AI Job Posting Extractor');

  private readonly jobPostingService = inject(JobPostingService);

  errorMessage: WritableSignal<string | null> = signal(null);

  extractedJobPosting: WritableSignal<string> = signal<string>('');

  extracting: WritableSignal<boolean> = signal(false);

  formModel: WritableSignal<JobPosting> = signal({
    job_title: '',
    company_name: '',
    location: '',
    employment_type: '',
    salary: '',
  });

  form = form(
    this.formModel,
    (schema) => {
      required(schema.job_title, { message: 'Job title is required' });
      required(schema.company_name, { message: 'Company name is required' });
    },
    {
      submission: {
        action: async (field) => {
          this.saveJobPosting(field().value());
        },
      },
    },
  );

  jobPosting: ModelSignal<string> = model('');

  async extractJobPosting(): Promise<void> {
    const text = this.jobPosting().trim();
    if (!text || this.extracting()) return;

    this.extractedJobPosting.set('');
    this.errorMessage.set(null);
    this.extracting.set(true);

    try {
      const response = await firstValueFrom(this.jobPostingService.extract(text));

      this.formModel.set({
        job_title: response.job_title ?? '',
        company_name: response.company_name ?? '',
        location: response.location ?? '',
        employment_type: response.employment_type ?? '',
        salary: response.salary ?? '',
      });
      this.form().markAsTouched();
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        const detail = typeof err.error?.detail === 'string' ? err.error.detail : null;

        this.errorMessage.set(detail ?? `Request failed (${err.status}).`);
      } else {
        this.errorMessage.set('An unexpected error occurred.');
      }
    } finally {
      this.extracting.set(false);
    }
  }

  saveJobPosting(jobPosting: JobPosting): void {
    this.extractedJobPosting.set(JSON.stringify(jobPosting));
  }
}
