export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';
export interface UrlResult {
    url: string;
    status: UrlStatus;
    httpStatus?: number;
    error?: string;
    startedAt?: string;
    completedAt?: string;
    duration?: number;
}
export interface Job {
    id: string;
    urls: UrlResult[];
    status: JobStatus;
    createdAt: string;
}
export interface JobSummary {
    id: string;
    createdAt: string;
    status: JobStatus;
    totalUrls: number;
    successCount: number;
    errorCount: number;
}
//# sourceMappingURL=types.d.ts.map