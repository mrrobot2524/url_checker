import { Job, JobSummary } from './types';

const jobs = new Map<string, Job>();

export function saveJob(job: Job): void {
  jobs.set(job.id, job);
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function getAllJobs(): Job[] {
  return Array.from(jobs.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function toSummary(job: Job): JobSummary {
  const successCount = job.urls.filter((u) => u.status === 'success').length;
  const errorCount = job.urls.filter((u) => u.status === 'error').length;
  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    totalUrls: job.urls.length,
    successCount,
    errorCount,
  };
}

export function getAllJobSummaries(): JobSummary[] {
  return getAllJobs().map(toSummary);
}