import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Clock,
  ArrowRight,
  Eye,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { useJobStore } from '@/store/useJobStore';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';

export default function Dashboard() {
  const { jobs, fetchJobs, setActiveJob, loading } = useJobStore();

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const activeScans = jobs.filter(
    (j) => j.status === 'in_progress' || j.status === 'pending'
  );
  const recentJobs = jobs.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">
          System overview and monitoring
        </p>
      </div>

      {/* Top row: System Health + Metric Cards */}
      <div className="grid grid-cols-3 gap-4">
        {/* System Health */}
        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              System Health
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-success/20 text-success text-[10px] font-semibold rounded-full">
              <Activity className="w-3 h-3" />
              OPTIMAL
            </span>
          </div>
          <div className="text-4xl font-bold text-gray-100 mb-1">99.9%</div>
          <p className="text-xs text-gray-500 mb-4">Uptime — Last 30 days</p>
          <ProgressBar value={99.9} color="bg-cyan-accent" />
        </div>

        {/* Total Checks */}
        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              Total Checks
            </span>
            <div className="w-9 h-9 rounded-lg bg-cyan-accent/10 flex items-center justify-center">
              <BarChart3 className="w-4.5 h-4.5 text-cyan-accent" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-100 mb-1">42,891</div>
          <p className="text-xs text-gray-500">URLs checked in the last 30 days</p>
        </div>

        {/* Avg Latency */}
        <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
              Avg. Latency
            </span>
            <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center">
              <Clock className="w-4.5 h-4.5 text-warning" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-100 mb-1">240ms</div>
          <p className="text-xs text-gray-500">Average response time</p>
        </div>
      </div>

      {/* Active Scans */}
      <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4.5 h-4.5 text-cyan-accent" />
            <h2 className="text-sm font-semibold text-gray-200">Active Scans</h2>
            {activeScans.length > 0 && (
              <span className="px-2 py-0.5 bg-cyan-accent/20 text-cyan-accent text-[10px] font-bold rounded-full">
                {activeScans.length}
              </span>
            )}
          </div>
          <Link
            to="/check-results"
            className="text-xs text-cyan-accent hover:text-cyan-accent/80 flex items-center gap-1 transition-colors"
          >
            View Monitor <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeScans.length === 0 ? (
          <div className="text-center py-8">
            <TrendingUp className="w-10 h-10 text-navy-600 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No active scans running</p>
            <Link
              to="/new-check"
              className="text-xs text-cyan-accent hover:text-cyan-accent/80 mt-2 inline-block transition-colors"
            >
              Start a new scan →
            </Link>
          </div>
        ) : (
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {activeScans.map((job) => {
              const progress =
                job.totalUrls > 0
                  ? ((job.successCount + job.errorCount) / job.totalUrls) * 100
                  : 0;
              return (
                <div
                  key={job.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-navy-700/30 hover:bg-navy-700/50 transition-colors cursor-pointer"
                  onClick={() => setActiveJob(job.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-sm font-mono text-gray-300 truncate">
                        {job.id.length > 20
                          ? `...${job.id.slice(-17)}`
                          : job.id}
                      </span>
                      <StatusBadge status={job.status} small />
                    </div>
                    <ProgressBar
                      value={progress}
                      size="sm"
                      color="bg-cyan-accent"
                    />
                  </div>
                  <span className="text-xs text-gray-500 tabular-nums whitespace-nowrap">
                    {job.successCount + job.errorCount}/{job.totalUrls}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent History */}
      <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-200">Recent History</h2>
          <Link
            to="/history"
            className="text-xs text-cyan-accent hover:text-cyan-accent/80 flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-sm text-gray-500">
            Loading...
          </div>
        ) : recentJobs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">No scan history yet</p>
            <Link
              to="/new-check"
              className="text-xs text-cyan-accent hover:text-cyan-accent/80 mt-2 inline-block transition-colors"
            >
              Run your first scan →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700">
                  <th className="text-left py-3 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    Task Name
                  </th>
                  <th className="text-left py-3 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="text-left py-3 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    URL Count
                  </th>
                  <th className="text-left py-3 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="text-right py-3 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors"
                  >
                    <td className="py-3 px-3 font-mono text-gray-300 text-xs">
                      {job.id.length > 24
                        ? `...${job.id.slice(-21)}`
                        : job.id}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={job.status} small />
                    </td>
                    <td className="py-3 px-3 text-gray-400 tabular-nums">
                      {job.totalUrls}
                    </td>
                    <td className="py-3 px-3 text-gray-400 text-xs">
                      {new Date(job.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to="/check-results"
                        onClick={() => setActiveJob(job.id)}
                        className="inline-flex items-center gap-1 text-xs text-cyan-accent hover:text-cyan-accent/80 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}