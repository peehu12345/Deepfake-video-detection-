import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  AudioWaveform,
  Bot,
  CheckCircle2,
  Info,
  Mic,
  RotateCcw,
  ShieldAlert,
  UploadCloud,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, getAuthHeaders, logoutUser } from "../api";
import WorkspaceShell from "./WorkspaceShell";

function SegmentCard({ segment, index, audioBuffer, sampleRate }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const sourceRef = useRef(null);
  const audioContextRef = useRef(null);

  useEffect(() => {
    if (!audioBuffer || !canvasRef.current) return;

    let animationId = null;

    const setupVisualizer = async () => {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const segmentLength = sampleRate;
      const start = index * segmentLength;
      const end = Math.min(start + segmentLength, audioBuffer.length);
      const segmentData = audioBuffer.getChannelData(0).slice(start, end);

      if (segmentData.length === 0) return () => {};

      const segmentBuffer = audioContext.createBuffer(1, segmentData.length, sampleRate);
      segmentBuffer.getChannelData(0).set(segmentData);

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const source = audioContext.createBufferSource();
      source.buffer = segmentBuffer;
      source.loop = true;
      source.connect(analyser);
      source.start();

      audioContextRef.current = audioContext;
      sourceRef.current = source;

      const drawSpectrum = () => {
        const canvas = canvasRef.current;
        if (!canvas || !analyser) return;

        const ctx = canvas.getContext('2d');
        analyser.getByteFrequencyData(dataArray);

        ctx.fillStyle = '#090D18';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = dataArray[i];
          ctx.fillStyle = segment.prediction.toLowerCase() === 'real' ? '#10b981' : '#f43f5e';
          ctx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
          x += barWidth + 1;
        }

        animationId = requestAnimationFrame(drawSpectrum);
      };

      animationRef.current = requestAnimationFrame(drawSpectrum);
    };

    setupVisualizer();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (sourceRef.current) sourceRef.current.stop();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [audioBuffer, sampleRate, index, segment.prediction]);

  const segFake = segment.prediction.toLowerCase() === 'fake';

  return (
    <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl">
      <div className="relative overflow-hidden rounded-xl mb-3 bg-[#090D18] h-36 flex items-center justify-center border border-slate-200">
        <canvas ref={canvasRef} width={300} height={140} className="w-full h-full" />
        <span
          className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase ${
            segFake ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
          }`}
        >
          {segment.prediction}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span className="font-mono text-slate-500">Segment {index + 1}</span>
        <span className="font-mono font-semibold text-slate-900">{(segment.confidence * 100).toFixed(1)}%</span>
      </div>
    </div>
  );
}

function AudioUploadPage() {
  const navigate = useNavigate();
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [results, setResults] = useState(null);
  const [audioBuffer, setAudioBuffer] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [modelNotice, setModelNotice] = useState('');
  const fileInputRef = useRef(null);

  const applyFile = (file) => {
    if (!file) return;
    setAudioFile(file);
    setErrorMessage('');
    setModelNotice('');
    setAudioPreview(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => applyFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    applyFile(e.dataTransfer.files?.[0]);
  };

  const resetForm = () => {
    setResults(null);
    setAudioFile(null);
    setAudioPreview(null);
    setAudioBuffer(null);
    setErrorMessage('');
    setModelNotice('');
  };

  useEffect(() => {
    let cancelled = false;
    const decodeAudio = async () => {
      if (!audioFile || !results || audioBuffer) return;
      try {
        const arrayBuffer = await audioFile.arrayBuffer();
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const buffer = await audioContext.decodeAudioData(arrayBuffer);
        if (!cancelled) setAudioBuffer(buffer);
        audioContext.close();
      } catch (error) {
        console.error('Audio decode error:', error);
      }
    };
    decodeAudio();
    return () => { cancelled = true; };
  }, [audioFile, results, audioBuffer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!audioFile) {
      setErrorMessage("Please select an audio file first.");
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage('');
    setModelNotice('');

    const formData = new FormData();
    formData.append("file", audioFile);

    try {
      const response = await fetch(`${API_BASE_URL}/api/audio-upload/`, {
        method: "POST",
        body: formData,
        headers: getAuthHeaders(),
      });

      const responseText = await response.text();
      let data = null;
      try {
        data = JSON.parse(responseText);
      } catch {
        if (!response.ok) {
          setErrorMessage(`Server error (Status: ${response.status}).`);
          return;
        }
      }

      if (response.ok && data?.average_confidence !== undefined) {
        setResults(data);
      } else if (response.status === 401) {
        logoutUser();
        navigate('/login');
      } else if (response.status === 503) {
        setModelNotice(data?.detail || "Audio classifier weights are not installed on the server yet.");
      } else {
        setErrorMessage(data?.detail || data?.error || "Audio analysis failed.");
      }
    } catch (error) {
      setErrorMessage("Network error: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const isFake = results?.overall_prediction?.toLowerCase() === 'fake';

  return (
    <WorkspaceShell
      badge="AUDIO FORENSICS"
      title="Audio Deepfake Detection"
      subtitle="Inspect voice clips segment-by-segment for synthetic speech and voice cloning artifacts."
    >
      {modelNotice && (
        <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-slate-800 text-sm space-y-3">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 mb-1">Audio Model Setup Pending</p>
              <p className="text-slate-600">{modelNotice}</p>
            </div>
          </div>
          <div className="flex gap-2 pl-8">
            <Button size="sm" variant="outline" className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50" onClick={() => navigate('/upload')}>
              Try Video Scan
            </Button>
            <Button size="sm" variant="outline" className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50" onClick={() => navigate('/imageupload')}>
              Try Image Scan
            </Button>
          </div>
        </div>
      )}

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
              accept="audio/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={isLoading}
            />

            {!audioPreview ? (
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
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40'
                }`}
              >
                <div className="mx-auto h-16 w-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mb-4">
                  <UploadCloud className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-base sm:text-lg font-semibold text-slate-900 mb-1.5">
                  Drop your audio file here, or click to browse
                </p>
                <p className="text-sm text-slate-500">
                  Supports WAV, MP3, OGG, FLAC, M4A up to 100 MB
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Mic className="h-4 w-4 text-blue-600 shrink-0" />
                    <span className="text-sm font-medium text-slate-800 truncate">{audioFile?.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    aria-label="Remove audio"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                  <audio src={audioPreview} controls className="w-full" />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !audioFile}
              className="w-full h-12 mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-base shadow-md shadow-blue-600/20 disabled:opacity-40"
            >
              {isLoading ? 'Analyzing Audio...' : 'Analyze Audio'}
            </Button>
          </form>

          <aside className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                  <AudioWaveform className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-indigo-600 font-semibold">Acoustic Analysis</p>
                  <p className="text-sm font-semibold text-slate-900">1-Second Segment Windowing</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-mono text-amber-800 shrink-0">
                Requires .h5 Weights
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-2 text-emerald-700 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  <UserCheck className="h-4 w-4" />
                  Genuine Human Speech
                </div>
                <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <li>• Natural breath intervals, micro-pitch jitter &amp; vocal timbre</li>
                  <li>• Continuous ambient room noise floor across utterances</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                <div className="flex items-center gap-2 text-rose-700 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  <Bot className="h-4 w-4" />
                  AI Voice Cloning Markers
                </div>
                <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                  <li>• Neural vocoder phase glitches &amp; metallic high-frequency cuts</li>
                  <li>• Unnatural syllable cadence and sudden room-tone dropouts</li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 leading-relaxed">
              Note: Video &amp; Image ViT models are active on the cloud server; audio inference activates once <code className="text-blue-700 font-mono">audio_classifier.h5</code> weights are uploaded.
            </div>
          </aside>
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {results.is_simulation && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm text-center">
              Demo Simulation Mode: Trained `.h5` audio models are not loaded on the server yet.
            </div>
          )}

          <div className="glass-panel rounded-3xl p-5 sm:p-8 space-y-6 bg-white">
            <div
              className={`rounded-2xl p-5 sm:p-6 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isFake
                  ? 'bg-gradient-to-r from-rose-50 to-white border-rose-200'
                  : 'bg-gradient-to-r from-emerald-50 to-white border-emerald-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center ${isFake ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {isFake ? <ShieldAlert className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Audio Verdict</p>
                  <h2 className={`font-display text-2xl font-bold ${isFake ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {isFake ? 'SYNTHETIC AUDIO DETECTED' : 'AUTHENTIC VOICE'}
                  </h2>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-xs font-mono uppercase text-slate-500">Avg Confidence</p>
                <p className="font-mono text-3xl font-bold text-slate-900">
                  {(results.average_confidence * 100).toFixed(2)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {results.results.map((segment, index) => (
                <SegmentCard
                  key={index}
                  segment={segment}
                  index={index}
                  audioBuffer={audioBuffer}
                  sampleRate={audioBuffer?.sampleRate || 16000}
                />
              ))}
            </div>
          </div>

          <div className="max-w-md mx-auto">
            <Button
              type="button"
              onClick={resetForm}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-md shadow-blue-600/20"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Analyze Another Audio
            </Button>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}

export default AudioUploadPage;
