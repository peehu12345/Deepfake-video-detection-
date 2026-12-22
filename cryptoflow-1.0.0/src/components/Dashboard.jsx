import React, { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  FileVideo,
  Image as ImageIcon,
  Mic,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { clearScanHistory, deleteScanRecord, fetchScanHistory } from '../api';
import WorkspaceShell from './WorkspaceShell';

const Dashboard = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        setLoading(true);
        const scans = await fetchScanHistory();
        if (active) setHistory(scans);
      } catch (e) {
        if (active) {
          setError(e.message || "Could not fetch scan history");
          if (!localStorage.getItem('token')) navigate('/login');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHistory();
    return () => { active = false; };
  }, [navigate]);

  const handleClearHistory = async () => {
    if (!window.confirm("Clear all scan records from your workspace?")) return;
    try {
      await clearScanHistory();
      setHistory([]);
    } catch (e) {
      setError(e.message || "Failed to clear history");
    }
  };

  const handleDeleteOne = async (scanId) => {
    try {
      await deleteScanRecord(scanId);
      setHistory((prev) => prev.filter((item) => item.id !== scanId));
    } catch (e) {
      setError(e.message || "Failed to delete scan record");
    }
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.filename?.toLowerCase().includes(search.toLowerCase()) ||
      item.overall_prediction?.toLowerCase().includes(search.toLowerCase()) ||
      item.media_type?.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "all") return true;
    if (filter === "fake" || filter === "real") {
      return item.overall_prediction?.toLowerCase() === filter;
    }
    return item.media_type?.toLowerCase() === filter;
  });

  const renderMediaIcon = (mediaType) => {
    if (mediaType === 'image') return <ImageIcon className="h-4 w-4 text-cyan-300 shrink-0" />;
    if (mediaType === 'audio') return <Mic className="h-4 w-4 text-indigo-300 shrink-0" />;
    return <FileVideo className="h-4 w-4 text-violet-300 shrink-0" />;
  };

  const fakeCount = history.filter((h) => h.overall_prediction?.toLowerCase() === 'fake').length;
  const realCount = history.filter((h) => h.overall_prediction?.toLowerCase() === 'real').length;

  return (
    <WorkspaceShell
      badge="FORENSIC AUDIT LOG"
      title="Scan History & Analytics"
      subtitle="Review every verified video, image, and audio check saved to your workspace."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-rose-200 text-sm">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Total Scans</span>
            <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center">
              <Activity className="text-cyan-300 h-4 w-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-white">{history.length}</p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Deepfakes Flagged</span>
            <div className="h-9 w-9 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center">
              <ShieldAlert className="text-rose-300 h-4 w-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-rose-300">{fakeCount}</p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Authentic Media</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
              <CheckCircle2 className="text-emerald-300 h-4 w-4" />
            </div>
          </div>
          <p className="font-display text-3xl font-bold text-emerald-300">{realCount}</p>
        </div>
      </div>

      {/* Log Container */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          <div className="flex flex-wrap gap-1.5">
            {["all", "video", "image", "fake", "real"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                  filter === tab
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                    : 'bg-white/[0.03] text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search file or verdict..."
                className="w-full bg-white/[0.04] border border-white/10 text-white placeholder:text-slate-500 text-sm rounded-xl pl-9 pr-4 py-2 focus:border-cyan-400/50 outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearHistory}
                className="text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 border border-rose-500/20 rounded-xl"
              >
                Clear All
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-16 text-slate-400 font-mono text-sm">Loading scan history...</div>
          ) : filteredHistory.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/[0.02] text-slate-400 text-xs font-mono border-b border-white/10">
                  <th className="px-6 py-3.5 uppercase tracking-wider">Media File</th>
                  <th className="px-6 py-3.5 uppercase tracking-wider">Modality</th>
                  <th className="px-6 py-3.5 uppercase tracking-wider">Timestamp</th>
                  <th className="px-6 py-3.5 uppercase tracking-wider">Verdict</th>
                  <th className="px-6 py-3.5 uppercase tracking-wider">Confidence</th>
                  <th className="px-6 py-3.5 text-right uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredHistory.map((scan) => {
                  const isFake = scan.overall_prediction?.toLowerCase() === 'fake';
                  return (
                    <tr key={scan.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {renderMediaIcon(scan.media_type)}
                          <span className="font-medium text-slate-200 max-w-[220px] truncate">{scan.filename}</span>
                          {scan.is_simulation && (
                            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              SIM
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 uppercase text-xs font-mono text-slate-400">
                        {scan.media_type}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(scan.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 inline-flex text-xs font-mono font-semibold rounded-full ${
                            isFake
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {scan.overall_prediction?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-slate-200 font-medium w-14">
                            {(scan.average_confidence * 100).toFixed(1)}%
                          </span>
                          <div className="w-24 bg-white/10 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${isFake ? 'bg-rose-500' : 'bg-emerald-400'}`}
                              style={{ width: `${Math.min(100, Math.max(0, scan.average_confidence * 100))}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteOne(scan.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                          aria-label="Delete scan record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16 px-4">
              <Search className="mx-auto h-10 w-10 text-slate-500 mb-3" />
              <h3 className="font-display text-lg font-medium text-slate-200">No scans found</h3>
              <p className="text-slate-400 text-sm mt-1">Upload a video or image to generate your first forensic log.</p>
              <div className="mt-6">
                <Link
                  to="/upload"
                  className="inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400"
                >
                  Start a New Scan
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
};

export default Dashboard;
