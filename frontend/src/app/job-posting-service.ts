import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

type JobPostingResponse = {
  job_title: string | null;
  company_name: string | null;
  location: string | null;
  employment_type: string | null;
  salary: string | null;
};

@Service()
export class JobPostingService {
  private readonly http = inject(HttpClient);

  extract(jobPosting: string): Observable<JobPostingResponse> {
    const url = '/api/extract';
    const body = { job_posting: jobPosting };

    return this.http.post<JobPostingResponse>(url, body);
  }
}
