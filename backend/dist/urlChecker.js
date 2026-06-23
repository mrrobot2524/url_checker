"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processJob = processJob;
const store_1 = require("./store");
const MAX_CONCURRENT = 5;
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function checkSingleUrl(url, job, urlIndex) {
    const urlResult = job.urls[urlIndex];
    // Check if job was cancelled before starting
    if (job.status === 'cancelled') {
        urlResult.status = 'cancelled';
        return;
    }
    // Mark as in_progress
    urlResult.status = 'in_progress';
    urlResult.startedAt = new Date().toISOString();
    // Artificial delay: 0–10 seconds
    const delay = Math.random() * 10000;
    await sleep(delay);
    // Check cancellation again after delay
    if (job.status === 'cancelled') {
        urlResult.status = 'cancelled';
        urlResult.completedAt = new Date().toISOString();
        urlResult.duration = Date.now() - new Date(urlResult.startedAt).getTime();
        return;
    }
    try {
        const response = await fetch(url, {
            method: 'HEAD',
            signal: AbortSignal.timeout(10000),
            redirect: 'follow',
        });
        urlResult.httpStatus = response.status;
        urlResult.status = 'success';
    }
    catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        urlResult.error = message;
        urlResult.status = 'error';
    }
    finally {
        urlResult.completedAt = new Date().toISOString();
        if (urlResult.startedAt) {
            urlResult.duration =
                Date.now() - new Date(urlResult.startedAt).getTime();
        }
    }
}
async function processJob(job) {
    (0, store_1.saveJob)(job);
    let running = 0;
    let nextIndex = 0;
    const total = job.urls.length;
    return new Promise((resolve) => {
        function tryStartNext() {
            // Start as many as possible up to MAX_CONCURRENT
            while (running < MAX_CONCURRENT && nextIndex < total) {
                if (job.status === 'cancelled') {
                    // Mark remaining pending URLs as cancelled
                    for (let i = nextIndex; i < total; i++) {
                        job.urls[i].status = 'cancelled';
                    }
                    finalizeJob(job, resolve);
                    return;
                }
                const idx = nextIndex++;
                running++;
                if (job.status === 'pending') {
                    job.status = 'in_progress';
                    (0, store_1.saveJob)(job);
                }
                checkSingleUrl(job.urls[idx].url, job, idx).then(() => {
                    running--;
                    (0, store_1.saveJob)(job);
                    if (nextIndex >= total && running === 0) {
                        finalizeJob(job, resolve);
                        return;
                    }
                    tryStartNext();
                });
            }
            // Edge case: all URLs are done or cancelled
            if (nextIndex >= total && running === 0) {
                finalizeJob(job, resolve);
            }
        }
        tryStartNext();
    });
}
function finalizeJob(job, resolve) {
    if (job.status !== 'cancelled') {
        job.status = 'completed';
    }
    (0, store_1.saveJob)(job);
    resolve();
}
//# sourceMappingURL=urlChecker.js.map