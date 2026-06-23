import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  UploadCloud,
  Zap,
  Clock,
  Gauge,
  Database,
} from 'lucide-react';
import { useJobStore } from '@/store/useJobStore';

export default function NewCheck() {
  const navigate = useNavigate();
  const { createJob, loading } = useJobStore();
  const [urlText, setUrlText] = useState('');
  const [concurrency, setConcurrency] = useState(5);
  const [timeout, setTimeout_] = useState(5000);
  const [userAgent, setUserAgent] = useState('default');
  const [followRedirects, setFollowRedirects] = useState(true);

  const parsedUrls = useMemo(() => {
    return urlText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  }, [urlText]);

  const handleSubmit = async () => {
    if (parsedUrls.length === 0) return;
    try {
      await createJob(parsedUrls);
      navigate('/check-results');
    } catch {
      // Error handled in store
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Initialize New Check</h1>
        <p className="text-sm text-gray-400 mt-1">
          Configure and launch a new URL verification scan
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left column — URL input + config */}
        <div className="col-span-2 space-y-5">
          {/* URL List */}
          <div className="bg-navy-800 rounded-lg border border-navy-700 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-200">URL List</h2>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">
                  Parsed:{' '}
                  <span className="text-cyan-accent font-semibold">
                    {parsedUrls.length} URLs
                  </span>
                </span>
                {parsedUrls.length > 0 && (
                  <button
                    onClick={() => setUrlText('')}
                    className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-danger transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear All
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={urlText}
              onChange={(e) => setUrlText(e.target.value)}
              placeholder={"Enter URLs one per line\nhttps://example.com\nhttps://api.example.com/users\nhttps://cdn.example.com/style.css"}
              rows={12}
              className="w-full bg-navy-900 border border-navy-600 rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-600 font-mono resize-none focus:outline-none focus:border-cyan-accent/50 focus:ring-1 focus:ring-cyan-accent/20 transition-colors"
            />
          </div>

          {/* Import Data Source (visual) */}
          <div className="bg-navy-800 rounded-lg border-2 border-dashed border-navy-600 p-8 text-center hover:border-navy-500 transition-colors cursor-pointer">
            <UploadCloud className="w-8 h-8 text-gray-500 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-gray-300 mb-1">
              Import Data Source
            </h3>
            <p className="text-xs text-gray-500">
              Drag and drop a CSV, TXT, or JSON file here, or click to browse
            </p>
          </div>

          {/* Scan Configuration */}
          <div className="bg-navy-800 rounded-lg border border-navy-700 p-5 space-y-5">
            <h2 className="text-sm font-semibold text-gray-200">
              Scan Configuration
            </h2>

            {/* Concurrency */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-gray-400 font-medium">
                  Concurrency
                </label>
                <span className="text-xs font-mono text-cyan-accent font-semibold">
                  {concurrency}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="w-full h-2 bg-navy-700 rounded-full appearance-none cursor-pointer accent-cyan-accent"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-gray-600">SAFE (1)</span>
                <span className="text-[10px] text-gray-600">
                  AGGRESSIVE (50)
                </span>
              </div>
            </div>

            {/* Timeout */}
            <div>
              <label className="text-xs text-gray-400 font-medium mb-2 block">
                Timeout (ms)
              </label>
              <input
                type="number"
                value={timeout}
                onChange={(e) => setTimeout_(Number(e.target.value))}
                className="w-40 bg-navy-900 border border-navy-600 rounded-lg px-3 py-2 text-sm text-gray-200 font-mono focus:outline-none focus:border-cyan-accent/50 focus:ring-1 focus:ring-cyan-accent/20 transition-colors"
              />
            </div>

            {/* User Agent */}
            <div>
              <label className="text-xs text-gray-400 font-medium mb-2 block">
                User-Agent
              </label>
              <select
                value={userAgent}
                onChange={(e) => setUserAgent(e.target.value)}
                className="w-full bg-navy-900 border border-navy-600 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-cyan-accent/50 focus:ring-1 focus:ring-cyan-accent/20 transition-colors"
              >
                <option value="default">Default (URL Intelligence Bot)</option>
                <option value="chrome">Chrome 120 (Desktop)</option>
                <option value="firefox">Firefox 121 (Desktop)</option>
                <option value="mobile">Mobile Safari (iOS)</option>
                <option value="googlebot">Googlebot/2.1</option>
              </select>
            </div>

            {/* Follow Redirects */}
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400 font-medium">
                Follow Redirects
              </label>
              <button
                onClick={() => setFollowRedirects(!followRedirects)}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  followRedirects ? 'bg-cyan-accent' : 'bg-navy-600'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${
                    followRedirects ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={parsedUrls.length === 0 || loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-cyan-accent text-navy-900 font-semibold text-sm hover:bg-cyan-accent/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Zap className="w-4 h-4" />
              {loading ? 'Initiating...' : 'Initiate Async Scan'}
            </button>
          </div>
        </div>

        {/* Right column — bottom metrics */}
        <div className="col-span-1 space-y-4">
          <div className="bg-navy-800 rounded-lg border border-navy-700 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-cyan-accent" />
              <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                System Latency
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-100">240ms</div>
            <p className="text-xs text-gray-500 mt-1">Avg response time</p>
          </div>

          <div className="bg-navy-800 rounded-lg border border-navy-700 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-4 h-4 text-success" />
              <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                Queue Capacity
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-100">87%</div>
            <p className="text-xs text-gray-500 mt-1">Available capacity</p>
          </div>

          <div className="bg-navy-800 rounded-lg border border-navy-700 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="w-4 h-4 text-warning" />
              <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                Throughput
              </span>
            </div>
            <div className="text-2xl font-bold text-gray-100">
              150<span className="text-sm font-normal text-gray-500">/min</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Current rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}