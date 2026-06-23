import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { getJob, getAllJobSummaries, saveJob } from '../store';
import { processJob } from '../urlChecker';
import { Job, UrlResult } from '../types';

const router = Router();

// POST /api/jobs
router.post('/', (req: Request, res: Response) => {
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

  const job: Job = {
    id: randomUUID(),
    urls: urls.map((url: string) => ({
      url: url.trim(),
      status: 'pending' as const,
    })),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  saveJob(job);

  // Start async processing (don't await)
  processJob(job).catch((err) => {
    console.error(`Job ${job.id} processing error:`, err);
    job.status = 'failed';
    saveJob(job);
  });

  res.status(201).json({ jobId: job.id });
});

// GET /api/jobs
router.get('/', (_req: Request, res: Response) => {
  const summaries = getAllJobSummaries();
  res.json(summaries);
});

// GET /api/jobs/:id
router.get('/:id', (req: Request, res: Response) => {
  const job = getJob(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }
  res.json(job);
});

// DELETE /api/jobs/:id
router.delete('/:id', (req: Request, res: Response) => {
  const job = getJob(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: 'Job not found' });
    return;
  }

  job.status = 'cancelled';

  // Mark all pending URLs as cancelled
  for (const urlResult of job.urls) {
    if (urlResult.status === 'pending') {
      (urlResult as UrlResult).status = 'cancelled';
    }
  }

  saveJob(job);
  res.json({ success: true });
});

export default router;