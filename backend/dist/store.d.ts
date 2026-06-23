import { Job, JobSummary } from './types';
export declare function saveJob(job: Job): void;
export declare function getJob(id: string): Job | undefined;
export declare function getAllJobs(): Job[];
export declare function toSummary(job: Job): JobSummary;
export declare function getAllJobSummaries(): JobSummary[];
//# sourceMappingURL=store.d.ts.map