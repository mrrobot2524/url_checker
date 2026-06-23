"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crypto_1 = require("crypto");
const store_1 = require("../store");
const urlChecker_1 = require("../urlChecker");
const router = (0, express_1.Router)();
// POST /api/jobs
router.post('/', (req, res) => {
    const { urls } = req.body;
    if (!Array.isArray(urls) || urls.length === 0) {
        res.status(400).json({ error: 'urls must be a non-empty array of strings' });
        return;
    }
    // Validate each URL is a non-empty string
    for (const u of urls) {
        if (typeof u !== 'string' || u.trim().length === 0) {
            res.status(400).json({ error: 'each URL must be a non-empty string' });
            return;
        }
    }
    const job = {
        id: (0, crypto_1.randomUUID)(),
        urls: urls.map((url) => ({
            url: url.trim(),
            status: 'pending',
        })),
        status: 'pending',
        createdAt: new Date().toISOString(),
    };
    (0, store_1.saveJob)(job);
    // Start async processing (don't await)
    (0, urlChecker_1.processJob)(job).catch((err) => {
        console.error(`Job ${job.id} processing error:`, err);
        job.status = 'failed';
        (0, store_1.saveJob)(job);
    });
    res.status(201).json({ jobId: job.id });
});
// GET /api/jobs
router.get('/', (_req, res) => {
    const summaries = (0, store_1.getAllJobSummaries)();
    res.json(summaries);
});
// GET /api/jobs/:id
router.get('/:id', (req, res) => {
    const job = (0, store_1.getJob)(req.params.id);
    if (!job) {
        res.status(404).json({ error: 'Job not found' });
        return;
    }
    res.json(job);
});
// DELETE /api/jobs/:id
router.delete('/:id', (req, res) => {
    const job = (0, store_1.getJob)(req.params.id);
    if (!job) {
        res.status(404).json({ error: 'Job not found' });
        return;
    }
    job.status = 'cancelled';
    // Mark all pending URLs as cancelled
    for (const urlResult of job.urls) {
        if (urlResult.status === 'pending') {
            urlResult.status = 'cancelled';
        }
    }
    (0, store_1.saveJob)(job);
    res.json({ success: true });
});
exports.default = router;
//# sourceMappingURL=jobs.js.map