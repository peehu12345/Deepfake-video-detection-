import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchScanHistory, getMediaUrl } from "../api";
import WorkspaceShell from "./WorkspaceShell";

function ResultsPage() {
  const [scans, setScans] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadResults = async () => {
      try {
        const data = await fetchScanHistory();
        setScans(data);
      } catch (err) {
        setError(err.message || "Error fetching results");
      }
    };
    loadResults();
  }, []);

  const getPreviewUrl = (scan) => {
    if (scan.media_type === 'image' && scan.details?.stored_filename) {
      return getMediaUrl(`images/${scan.details.stored_filename}`);
    }
    if (scan.media_type === 'video' && scan.details?.frame_filenames?.length) {
      return getMediaUrl(`frames/${scan.details.frame_filenames[0]}`);
    }
    return null;
  };

  return (
    <WorkspaceShell
      badge="SAVED REPORTS"
      title="Detection Results Archive"
      subtitle="Visual summary of your previously analyzed videos, images, and audio clips."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-rose-200 text-sm text-center">
          {error}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        {scans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {scans.map((scan) => {
              const preview = getPreviewUrl(scan);
              const isFake = scan.overall_prediction.toLowerCase() === 'fake';
              return (
                <div key={scan.id} className="bg-white/[0.03] p-4 rounded-2xl border border-white/10">
                  {preview ? (
                    <div className="relative overflow-hidden rounded-xl mb-4 bg-black/40">
                      <img src={preview} alt={scan.filename} className="w-full h-40 object-cover" />
                      <span
                        className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase ${
                          isFake ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'
                        }`}
                      >
                        {scan.overall_prediction}
                      </span>
                    </div>
                  ) : (
                    <div className="relative overflow-hidden rounded-xl mb-4 bg-white/[0.04] border border-white/10 h-40 flex items-center justify-center">
                      <span className="text-slate-400 text-xs font-mono uppercase">{scan.media_type} Scan</span>
                    </div>
                  )}
                  <p className="text-sm font-semibold text-white truncate">{scan.filename}</p>
                  <p className="text-xs text-slate-400 mb-2">{new Date(scan.created_at).toLocaleString()}</p>
                  <p className="text-sm font-mono font-semibold text-cyan-300">
                    Confidence: {(scan.average_confidence * 100).toFixed(2)}%
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">No scan history yet.</p>
            <Link
              to="/upload"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 rounded-xl font-semibold"
            >
              Start New Scan
            </Link>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}

export default ResultsPage;
