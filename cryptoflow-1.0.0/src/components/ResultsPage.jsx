import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchScanHistory, getMediaUrl } from "../api";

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
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage:
            "url('https://www.europarl.europa.eu/resources/library/images/20230607PHT95601/20230607PHT95601_original.jpg')",
        }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black/80"></div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 pt-24">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            Detection Results
          </h1>
          <p className="text-xl text-gray-200 max-w-md mx-auto drop-shadow-md">
            Your saved media verification history
          </p>
        </div>

        {error && (
          <div className="bg-red-500/90 text-white p-4 rounded-xl mb-6 max-w-md w-full text-center">
            {error}
          </div>
        )}

        <div className="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20 max-w-6xl w-full mx-auto">
          {scans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {scans.map((scan) => {
                const preview = getPreviewUrl(scan);
                return (
                  <div key={scan.id} className="bg-gray-50 p-4 rounded-xl shadow-md border border-gray-200">
                    {preview ? (
                      <div className="relative overflow-hidden rounded-lg mb-4">
                        <img src={preview} alt={scan.filename} className="w-full h-36 object-cover" />
                        <div className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-bold ${
                          scan.overall_prediction.toLowerCase() === 'real' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                        }`}>
                          {scan.overall_prediction}
                        </div>
                      </div>
                    ) : (
                      <div className="relative overflow-hidden rounded-lg mb-4 bg-gray-200 h-36 flex items-center justify-center">
                        <span className="text-gray-600 text-sm font-medium uppercase">{scan.media_type} Scan</span>
                      </div>
                    )}
                    <p className="text-sm font-semibold text-gray-800 truncate">{scan.filename}</p>
                    <p className="text-xs text-gray-500 mb-2">{new Date(scan.created_at).toLocaleString()}</p>
                    <p className="text-base font-semibold text-gray-900">
                      Confidence: {(scan.average_confidence * 100).toFixed(2)}%
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-600 mb-4">No scan history yet.</p>
              <Link to="/upload" className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">
                Start New Scan
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResultsPage;
