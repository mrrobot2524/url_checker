import type { Job, JobSummary } from '@/types';

const BASE_URL = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => 'Unknown error');
    throw new Error(`API Error ${response.status}: ${text}`);
  }

  return response.json();
}

export function createJob(urls: string[]): Promise<{ jobId: string }> {
  return request<{ jobId: string }>('/jobs', {
    method: 'POST',
    body: JSON.stringify({ urls }),
  });
}

export function getJobs(): Promise<JobSummary[]> {
  return request<JobSummary[]>('/jobs');
}

export function getJob(id: string): Promise<Job> {
  return request<Job>(`/jobs/${id}`);
}

export function deleteJob(id: string): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(`/jobs/${id}`, {
    method: 'DELETE',
  });
}