import { Job, UrlResult } from './types';
import { saveJob } from './store';

const MAX_CONCURRENT = 5;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkSingleUrl(
  url: string,
  job: Job,
  urlIndex: number
): Promise<void> {
  const urlResult: UrlResult = job.urls[urlIndex];

  // Check if job was cancelled before starting
  if ((job.status as string) === 'cancelled') {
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
  if ((job.status as string) === 'cancelled') {
    urlResult.status = 'cancelled';
    urlResult.completedAt = new Date().toISOString();
    urlResult.duration = Date.now() - new Date(urlResult.startedAt!).getTime();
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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    urlResult.error = message;
    urlResult.status = 'error';
  } finally {
    urlResult.completedAt = new Date().toISOString();
    if (urlResult.startedAt) {
      urlResult.duration =
        Date.now() - new Date(urlResult.startedAt).getTime();
    }
  }
}

export async function processJob(job: Job): Promise<void> {
  saveJob(job);

  let running = 0;
  let nextIndex = 0;
  const total = job.urls.length;

  return new Promise<void>((resolve) => {
    function tryStartNext(): void {
      // Start as many as possible up to MAX_CONCURRENT
      while (running < MAX_CONCURRENT && nextIndex < total) {
        if ((job.status as string) === 'cancelled') {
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
          saveJob(job);
        }

        checkSingleUrl(job.urls[idx].url, job, idx).then(() => {
          running--;
          saveJob(job);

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

function finalizeJob(job: Job, resolve: () => void): void {
  if (job.status !== 'cancelled') {
    job.status = 'completed';
  }
  saveJob(job);
  resolve();
}