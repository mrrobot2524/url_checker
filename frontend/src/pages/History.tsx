import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Trash2,
  Archive,
  Download,
  Globe,
  HardDrive,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { useJobStore } from '@/store/useJobStore';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';
import type { JobSummary } from '@/types';

const ITEMS_PER_PAGE = 10;

export default function History() {
  const navigate = useNavigate();
  const { jobs, fetchJobs, setActiveJob, loading } = useJobStore();
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const totalPages = Math.max(1, Math.ceil(jobs.length / ITEMS_PER_PAGE));
  const paginatedJobs = jobs.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const stats = useMemo(() => {
    const totalUrls = jobs.reduce((sum, j) => sum + j.totalUrls, 0);
    const activeJobs = jobs.filter(
      (j) => j.status === 'in_progress' || j.status === 'pending'
    ).length;
    return { totalUrls, activeJobs };
  }, [jobs]);

  const handleRowClick = (job: JobSummary) => {
    setActiveJob(job.id);
    navigate('/check-results');
  };

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Scan History</h1>
          <p className="text-sm text-gray-400 mt-1">
            View and manage all previous scans
          </p>
        </div>
        <button
          onClick={() => fetchJobs()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-navy-600 text-sm text-gray-300 hover:bg-navy-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Action buttons (visual) */}
      <div className="flex items-center gap-3">
        <button className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-navy-600 text-xs text-gray-400 hover:text-gray-200 hover:bg-navy-700 transition-colors">
          <CheckSquare className="w-3.5 h-3.5" />
          Select All
        </button>
        <button className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-danger/30 text-xs text-danger hover:bg-danger/10 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
          Delete Selected
        </button>
        <button className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-navy-600 text-xs text-gray-400 hover:text-gray-200 hover:bg-navy-700 transition-colors">
          <Archive className="w-3.5 h-3.5" />
          Archive
        </button>
      </div>

      {/* Table */}
      <div className="bg-navy-800 rounded-lg border border-navy-700">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-700">
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Job Name
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Date / Time
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  URL Count
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Success Rate
                </th>
                <th className="text-left py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Status
                </th>
                <th className="text-right py-3 px-4 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                  Export
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500 text-sm">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Loading...
                  </td>
                </tr>
              ) : paginatedJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500 text-sm">
                    No scan history found.{' '}
                    <button
                      onClick={() => navigate('/new-check')}
                      className="text-cyan-accent hover:text-cyan-accent/80 transition-colors"
                    >
                      Start your first scan →
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedJobs.map((job) => {
                  const successRate =
                    job.totalUrls > 0
                      ? Math.round((job.successCount / job.totalUrls) * 100)
                      : 0;
                  const rateColor =
                    successRate >= 90
                      ? 'bg-success'
                      : successRate >= 70
                        ? 'bg-warning'
                        : 'bg-danger';

                  return (
                    <tr
                      key={job.id}
                      onClick={() => handleRowClick(job)}
                      className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs text-gray-300">
                          {job.id.length > 30
                            ? `${job.id.slice(0, 12)}...${job.id.slice(-12)}`
                            : job.id}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-400">
                        {new Date(job.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-300 tabular-nums font-medium">
                        {job.totalUrls}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[140px]">
                          <div className="flex-1">
                            <ProgressBar
                              value={successRate}
                              color={rateColor}
                              size="sm"
                            />
                          </div>
                          <span className="text-xs text-gray-300 tabular-nums font-medium w-10 text-right">
                            {successRate}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={job.status} small />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 text-gray-500 hover:text-cyan-accent hover:bg-navy-700 rounded transition-colors"
                          title="Export"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {jobs.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-navy-700">
            <span className="text-xs text-gray-500">
              Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(page * ITEMS_PER_PAGE, jobs.length)} of {jobs.length}{' '}
              reports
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

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-cyan-accent" />
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              Total Scanned URLs
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-100">
            {stats.totalUrls.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">Across all scans</p>
        </div>

        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-4 h-4 text-success" />
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              Storage Capacity
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-100">2.4 GB</div>
          <p className="text-xs text-gray-500 mt-1">of 10 GB used</p>
        </div>

        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-warning" />
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              Active Jobs
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-100">{stats.activeJobs}</div>
          <p className="text-xs text-gray-500 mt-1">Currently running</p>
        </div>
      </div>
    </div>
  );
}