import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  Image as ImageIcon,
  RotateCcw,
  ShieldAlert,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, getAuthHeaders, getMediaUrl, logoutUser } from "../api";
import WorkspaceShell from "./WorkspaceShell";

function ImageUploadPage() {
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const applyFile = (file?: File | null) => {
    if (!file) return;
    setImageFile(file);
    setErrorMessage("");
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    applyFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    applyFile(e.dataTransfer.files?.[0]);
  };

  const resetForm = () => {
    setResults(null);
    setImageFile(null);
    setImagePreview(null);
    setErrorMessage("");
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#FFFFFF",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Deepfake_Image_Report_${Date.now()}.pdf`);
    } catch (err: any) {
      setErrorMessage("Could not generate PDF: " + (err?.message || "Unknown error"));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setErrorMessage("Please select an image first.");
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

  const isFake = results?.overall_prediction?.toLowerCase() === "fake";
  const fakeProb = results?.combined_fake_prob ?? 0;
  const realProb = 1 - fakeProb;

  return (
    <WorkspaceShell
      badge="IMAGE FORENSICS"
      title="Image Deepfake Detection"
      subtitle="Analyze portraits and photos using Vision Transformer AI to uncover synthetic manipulation."
    >
      {errorMessage && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!results && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-8 w-full">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={isLoading}
            />

            {!imagePreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40"
                }`}
              >
                <div className="mx-auto h-16 w-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-4">
                  <UploadCloud className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-base sm:text-lg font-semibold text-slate-900 mb-1.5">
                  Drop your image here, or click to browse
                </p>
                <p className="text-sm text-slate-500">
                  Supports JPG, PNG, WEBP, BMP up to 100 MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ImageIcon className="h-4 w-4 text-blue-600 shrink-0" />
                    <span className="text-sm font-medium text-slate-800 truncate">{imageFile?.name}</span>
                    <span className="text-xs font-mono text-slate-500 shrink-0">
                      ({((imageFile?.size || 0) / 1024).toFixed(0)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-200">
                  <img src={imagePreview} alt="Preview" className="w-full max-h-96 object-contain mx-auto" />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !imageFile}
              className="w-full h-12 mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-base shadow-md shadow-blue-600/20 disabled:opacity-40"
            >
              {isLoading ? "Analyzing Image..." : "Analyze Image"}
            </Button>
          </form>

          <aside className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
                  <Cpu className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">Active Pipeline</p>
                  <p className="text-sm font-semibold text-slate-900">ViT Image Forensics (ONNX)</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-mono text-emerald-700 shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Real vs AI
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-2 text-emerald-700 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  <UserCheck className="h-4 w-4" />
                  Authentic Human Capture
                </div>
                <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <li>• Consistent sensor noise grain across foreground &amp; background</li>
                  <li>• Natural facial proportions, teeth alignment &amp; corneal catchlights</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex items-center gap-2 text-rose-700 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  <Bot className="h-4 w-4" />
                  AI Generation / Manipulation
                </div>
                <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <li>• Frequency-domain diffusion artifacts &amp; unnatural bokeh blur</li>
                  <li>• Symmetric skin oversmoothing and warped ear/collar edges</li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-slate-500 font-mono text-[10px] uppercase">Scoring</p>
                <p className="text-slate-900 font-medium mt-0.5">Dual Real/Fake Probabilities</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-slate-500 font-mono text-[10px] uppercase">Deliverable</p>
                <p className="text-slate-900 font-medium mt-0.5">1-Click Client PDF Audit</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {results && (
        <div className="w-full space-y-6">
          {results.is_simulation && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm text-center">
              Demo Simulation Mode: Trained AI weights are not loaded yet.
            </div>
          )}

          <div ref={reportRef} className="glass-panel rounded-3xl p-5 sm:p-8 space-y-6 bg-white">
            <div
              className={`rounded-2xl p-5 sm:p-6 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isFake
                  ? "bg-gradient-to-r from-rose-50 to-white border-rose-200"
                  : "bg-gradient-to-r from-emerald-50 to-white border-emerald-200"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    isFake ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {isFake ? <ShieldAlert className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-500">
                    Verification Result
                  </p>
                  <h2 className={`font-display text-2xl sm:text-3xl font-bold ${isFake ? "text-rose-700" : "text-emerald-700"}`}>
                    {isFake ? "DEEPFAKE DETECTED" : "AUTHENTIC IMAGE"}
                  </h2>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-xs font-mono uppercase text-slate-500">Confidence</p>
                <p className="font-mono text-3xl font-bold text-slate-900">
                  {(results.average_confidence * 100).toFixed(2)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-200">
                <img
                  src={getMediaUrl(`images/${results.results?.[0]?.filename || "processed.jpg"}`)}
                  alt="Analyzed media"
                  className="w-full h-96 object-contain mx-auto"
                  crossOrigin="anonymous"
                />
              </div>

              <div className="space-y-5 bg-slate-50 border border-slate-200 rounded-2xl p-5">
                <h3 className="font-display text-lg font-semibold text-slate-900">Probability Breakdown</h3>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-emerald-700 font-semibold">AUTHENTIC (REAL)</span>
                    <span className="text-slate-900 font-semibold">{(realProb * 100).toFixed(2)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${realProb * 100}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-rose-700 font-semibold">MANIPULATED (FAKE)</span>
                    <span className="text-slate-900 font-semibold">{(fakeProb * 100).toFixed(2)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full" style={{ width: `${fakeProb * 100}%` }} />
                  </div>
                </div>
                <p className="text-xs text-slate-600 pt-2 border-t border-slate-200">
                  Evaluated with Vision Transformer (`vit_deepfake_v2_onnx`) forensic classifier.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              type="button"
              onClick={handleDownloadPDF}
              className="flex-1 h-12 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold shadow-sm"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF Report
            </Button>
            <Button
              type="button"
              onClick={resetForm}
              className="flex-1 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-md shadow-blue-600/20"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Scan Another Image
            </Button>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

export default ImageUploadPage;
