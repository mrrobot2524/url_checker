"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveJob = saveJob;
exports.getJob = getJob;
exports.getAllJobs = getAllJobs;
exports.toSummary = toSummary;
exports.getAllJobSummaries = getAllJobSummaries;
const jobs = new Map();
function saveJob(job) {
    jobs.set(job.id, job);
}
function getJob(id) {
    return jobs.get(id);
}
function getAllJobs() {
    return Array.from(jobs.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
function toSummary(job) {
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
function getAllJobSummaries() {
    return getAllJobs().map(toSummary);
}
//# sourceMappingURL=store.js.map