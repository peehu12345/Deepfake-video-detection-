import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, getAuthHeaders, getMediaUrl, logoutUser } from "../api";

function ImageUploadPage() {
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    setErrorMessage("");
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setErrorMessage("Please select an image first!");
      return;
    }
    if (isLoading) return;

    setIsLoading(true);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", imageFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/upload-image/`, {
        method: "POST",
        body: formData,
        headers: getAuthHeaders(),
      });

      const responseText = await response.text();
      let data: any = null;
      try {
        data = JSON.parse(responseText);
      } catch {
        setErrorMessage(`Upload failed (Status ${response.status}): Invalid response from server`);
        return;
      }

      if (response.status === 401) {
        logoutUser();
        navigate("/login");
        return;
      }

      if (response.ok && data?.average_confidence !== undefined) {
        setResults(data);
      } else {
        setErrorMessage(data?.detail || data?.error || "Upload failed");
      }
    } catch (error: any) {
      setErrorMessage("Error uploading image: " + (error?.message || "Network error"));
    } finally {
      setIsLoading(false);
    }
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
            Image Deepfake Detector
          </h1>
          <p className="text-xl text-gray-200 max-w-md mx-auto drop-shadow-md mb-4">
            Upload your image and uncover the truth with AI-powered analysis
          </p>
          <div className="flex justify-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate("/dashboard")}>
              Scan History
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate("/upload")}>
              Video Scan
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate("/audioanalysis")}>
              Audio Scan
            </Button>
          </div>
        </div>

        {errorMessage && (
          <div className="bg-red-500/90 text-white p-4 rounded-xl mb-6 max-w-md w-full text-center shadow-lg">
            {errorMessage}
          </div>
        )}

        {!results && (
          <form onSubmit={handleSubmit} className="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20 max-w-md w-full mx-auto">
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3 text-gray-700">
                🖼️ Select an Image File
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                disabled={isLoading}
              />
            </div>

            {imagePreview && (
              <div className="mb-6">
                <div className="bg-gray-900 rounded-xl overflow-hidden shadow-lg">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 md:h-64 object-cover" />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 font-semibold text-lg shadow-lg"
            >
              {isLoading ? "🔄 Analyzing..." : "🚀 Analyze Image"}
            </Button>
          </form>
        )}

        {results && (
          <div className="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20 max-w-2xl w-full mx-auto overflow-hidden">
            {results.is_simulation && (
              <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 text-sm font-medium text-center">
                Demo Simulation Mode: Trained `.h5` AI model weights are not loaded on the server yet.
              </div>
            )}

            <div className="text-center mb-8">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">Detection Results</h2>
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-6 rounded-xl shadow-lg inline-block">
                <p className="text-2xl">
                  <strong>Confidence:</strong> {(results.average_confidence * 100).toFixed(2)}%
                </p>
                <p className="text-2xl mt-2">
                  Overall:{" "}
                  <span className={`font-bold uppercase ${results.overall_prediction.toLowerCase() === "real" ? "text-green-300" : "text-red-300"}`}>
                    {results.overall_prediction}
                  </span>
                </p>
              </div>
            </div>

            {results.results && results.results.length > 0 && (
              <>
                <h3 className="text-3xl font-semibold mb-8 text-gray-800 text-center">Image Analysis</h3>
                <div className="grid grid-cols-1 gap-6 mb-10">
                  {results.results.map((analysis: any, index: number) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-xl shadow-md border border-gray-200 text-center">
                      <div className="relative overflow-hidden rounded-lg mb-4">
                        <img
                          src={getMediaUrl(`images/${analysis.filename || "processed.jpg"}`)}
                          alt={`Analysis ${index + 1}`}
                          className="w-full h-64 object-cover mx-auto"
                        />
                        <div className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-bold ${
                          analysis.prediction.toLowerCase() === "real" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                        }`}>
                          {analysis.prediction}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Analysis {index + 1}</p>
                      <p className="text-base font-semibold text-gray-900">
                        Confidence: {(analysis.confidence * 100).toFixed(2)}%
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            <Button
              type="button"
              onClick={() => {
                setResults(null);
                setImageFile(null);
                setImagePreview(null);
              }}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-xl hover:from-red-700 hover:to-red-800 font-semibold text-lg shadow-lg"
            >
              🔄 Upload Another Image
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageUploadPage;
