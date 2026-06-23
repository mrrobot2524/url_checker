import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
  Copy,
  XCircle,
  Filter,
  Zap,
} from 'lucide-react';
import { useJobStore } from '@/store/useJobStore';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';
import type { UrlResult } from '@/types';

const ITEMS_PER_PAGE = 50;

function getUrlType(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes('/api/')) return 'API';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'HTML';
  if (lower.endsWith('.js')) return 'JS';
  if (lower.endsWith('.css')) return 'CSS';
  if (
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.gif') ||
    lower.endsWith('.svg') ||
    lower.endsWith('.webp')
  )
    return 'IMG';
  if (lower.endsWith('.json')) return 'JSON';
  if (lower.endsWith('.xml')) return 'XML';
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.woff') || lower.endsWith('.woff2') || lower.endsWith('.ttf'))
    return 'FONT';
  return 'PAGE';
}

function getHttpStatusBadge(httpStatus?: number) {
  if (!httpStatus) return null;
  if (httpStatus >= 200 && httpStatus < 300) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-success/20 text-success">
        {httpStatus}
      </span>
    );
  }
  if (httpStatus >= 300 && httpStatus < 400) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-400">
        {httpStatus}
      </span>
    );
  }
  if (httpStatus >= 400) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-danger/20 text-danger">
        {httpStatus}
      </span>
    );
  }
  return null;
}

export default function CheckResults() {
  const { activeJob, activeJobId, cancelJob } = useJobStore();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Set<string>>(new Set());
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const toggleFilter = useCallback((filter: string) => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(filter)) {
        next.delete(filter);
      } else {
        next.add(filter);
      }
      return next;
    });
    setPage(1);
  }, []);

  const filteredUrls = useMemo(() => {
    if (!activeJob) return [];
    if (filters.size === 0) return activeJob.urls;

    return activeJob.urls.filter((url: UrlResult) => {
      if (!url.httpStatus) {
        return filters.has('pending');
      }
      if (url.httpStatus >= 200 && url.httpStatus < 300 && filters.has('2xx')) return true;
      if (url.httpStatus >= 300 && url.httpStatus < 400 && filters.has('3xx')) return true;
      if (url.httpStatus >= 400 && url.httpStatus < 500 && filters.has('4xx')) return true;
      if (url.httpStatus >= 500 && filters.has('5xx')) return true;
      if (filters.has('pending') && url.status === 'pending') return true;
      return false;
    });
  }, [activeJob, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredUrls.length / ITEMS_PER_PAGE));
  const paginatedUrls = filteredUrls.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const stats = useMemo(() => {
    if (!activeJob) return { success: 0, error: 0, pending: 0, total: 0, avgTime: 0, throughput: 0 };
    const urls = activeJob.urls;
    const success = urls.filter(
      (u) => u.status === 'success' && u.httpStatus && u.httpStatus < 400
    ).length;
    const error = urls.filter(
      (u) => u.status === 'error' || (u.httpStatus && u.httpStatus >= 400)
    ).length;
    const pending = urls.filter((u) => u.status === 'pending' || u.status === 'in_progress').length;
    const completedUrls = urls.filter((u) => u.duration != null);
    const avgTime =
      completedUrls.length > 0
        ? completedUrls.reduce((sum, u) => sum + (u.duration ?? 0), 0) / completedUrls.length
        : 0;
    const totalCompleted = success + error;
    const throughput = totalCompleted; // simplified

    return { success, error, pending, total: urls.length, avgTime, throughput };
  }, [activeJob]);

  const progress =
    activeJob && activeJob.urls.length > 0
      ? ((stats.total - stats.pending) / stats.total) * 100
      : 0;

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 1500);
  };

  if (!activeJobId) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Zap className="w-12 h-12 text-navy-600 mb-4" />
        <h2 className="text-lg font-semibold text-gray-300 mb-2">No Active Job</h2>
        <p className="text-sm text-gray-500 mb-4">
          Select a job from history or create a new scan to view results
        </p>
        <div className="flex gap-3">
          <Link
            to="/history"
            className="px-4 py-2 rounded-lg border border-navy-600 text-sm text-gray-300 hover:bg-navy-700 transition-colors"
          >
            View History
          </Link>
          <Link
            to="/new-check"
            className="px-4 py-2 rounded-lg bg-cyan-accent text-navy-900 text-sm font-semibold hover:bg-cyan-accent/90 transition-colors"
          >
            New Scan
          </Link>
        </div>
      </div>
    );
  }

  if (!activeJob) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex items-center gap-3 text-gray-400">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading job details...</span>
        </div>
      </div>
    );
  }

  const filterOptions = [
    { key: '2xx', label: 'Successful 2xx', color: 'text-success' },
    { key: '3xx', label: 'Redirects 3xx', color: 'text-blue-400' },
    { key: '4xx', label: 'Client Errors 4xx', color: 'text-warning' },
    { key: '5xx', label: 'Server Errors 5xx', color: 'text-danger' },
    { key: 'pending', label: 'Pending', color: 'text-gray-400' },
  ];

  return (
    <div className="space-y-5">
      {/* Job Header */}
      <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 bg-cyan-accent/20 text-cyan-accent text-[10px] font-bold tracking-wider uppercase rounded">
              Active Job
            </span>
            <h1 className="text-sm font-mono text-gray-300">
              {activeJob.id.length > 30
                ? `${activeJob.id.slice(0, 15)}...${activeJob.id.slice(-10)}`
                : activeJob.id}
            </h1>
            <StatusBadge status={activeJob.status} />
          </div>
          {(activeJob.status === 'in_progress' || activeJob.status === 'pending') && (
            <button
              onClick={() => cancelJob(activeJob.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 border border-danger/30 text-danger text-xs font-semibold hover:bg-danger/20 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel Job
            </button>
          )}
        </div>

        <ProgressBar value={progress} showLabel />

        {/* Metric cards */}
        <div className="grid grid-cols-3 gap-4 mt-5">
          <div className="bg-navy-700/40 rounded-lg p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-4.5 h-4.5 text-success" />
            </div>
            <div>
              <div className="text-lg font-bold text-gray-100">{stats.success}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                Successful
              </div>
            </div>
          </div>
          <div className="bg-navy-700/40 rounded-lg p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-danger/10 flex items-center justify-center">
              <AlertTriangle className="w-4.5 h-4.5 text-danger" />
            </div>
            <div>
              <div className="text-lg font-bold text-gray-100">{stats.error}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                Errors
              </div>
            </div>
          </div>
          <div className="bg-navy-700/40 rounded-lg p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-navy-600/50 flex items-center justify-center">
              <Clock className="w-4.5 h-4.5 text-gray-400" />
            </div>
            <div>
              <div className="text-lg font-bold text-gray-100">{stats.pending}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                Pending
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="bg-navy-800 rounded-lg border border-navy-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Filters
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>
              Avg Response:{' '}
              <span className="text-gray-300 font-medium">
                {stats.avgTime > 0 ? `${Math.round(stats.avgTime)}ms` : '—'}
              </span>
            </span>
            <span>
              Throughput:{' '}
              <span className="text-gray-300 font-medium">
                {stats.throughput} urls
              </span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => toggleFilter(opt.key)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                filters.has(opt.key)
                  ? `border-cyan-accent/50 bg-cyan-accent/10 text-cyan-accent`
                  : 'border-navy-600 bg-navy-700/30 text-gray-400 hover:text-gray-300 hover:border-navy-500'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  filters.has(opt.key) ? 'bg-cyan-accent' : 'bg-navy-600'
                }`}
              />
              {opt.label}
            </button>
          ))}
          {filters.size > 0 && (
            <button
              onClick={() => {
                setFilters(new Set());
                setPage(1);
              }}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-navy-800 rounded-lg border border-navy-700">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-700">
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  URL Endpoint
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Latency
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Type
                </th>
                <th className="text-right py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedUrls.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-500 text-sm">
                    {filters.size > 0
                      ? 'No results match the current filters'
                      : 'No URL results yet'}
                  </td>
                </tr>
              ) : (
                paginatedUrls.map((urlResult: UrlResult, idx: number) => (
                  <tr
                    key={`${urlResult.url}-${idx}`}
                    className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-gray-300 truncate block max-w-md">
                        {urlResult.url}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {urlResult.status === 'pending' || urlResult.status === 'in_progress' ? (
                        <StatusBadge status={urlResult.status} small />
                      ) : urlResult.status === 'error' ? (
                        <StatusBadge status="error" small />
                      ) : (
                        getHttpStatusBadge(urlResult.httpStatus) ?? (
                          <StatusBadge status={urlResult.status} small />
                        )
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs text-gray-400 tabular-nums">
                        {urlResult.duration != null
                          ? `${urlResult.duration}ms`
                          : '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-navy-700 text-gray-400 rounded text-[10px] font-semibold uppercase">
                        {getUrlType(urlResult.url)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {urlResult.status === 'error' && (
                          <button
                            className="p-1.5 text-gray-500 hover:text-cyan-accent hover:bg-navy-700 rounded transition-colors"
                            title="Retry"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleCopy(urlResult.url)}
                          className="p-1.5 text-gray-500 hover:text-cyan-accent hover:bg-navy-700 rounded transition-colors"
                          title="Copy URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {copiedUrl === urlResult.url && (
                        <span className="text-[10px] text-success">Copied!</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredUrls.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-navy-700">
            <span className="text-xs text-gray-500">
              Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(page * ITEMS_PER_PAGE, filteredUrls.length)} of{' '}
              {filteredUrls.length} results
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded text-xs text-gray-400 hover:text-gray-200 hover:bg-navy-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Prev
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (page <= 4) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded text-xs font-medium transition-colors ${
                      page === pageNum
                        ? 'bg-cyan-accent text-navy-900'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-navy-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded text-xs text-gray-400 hover:text-gray-200 hover:bg-navy-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}