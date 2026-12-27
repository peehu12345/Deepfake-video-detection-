import React from 'react';
import { Activity, Lock, Zap, Layers, LineChart, FileCheck2 } from 'lucide-react';

export const features = [
  {
    icon: <Activity className="h-5 w-5" />,
    title: "Multi-Frame Video Inference",
    description: "Extracts up to 9 key frames with FFmpeg and scores each face crop independently through ONNX Runtime."
  },
  {
    icon: <Lock className="h-5 w-5" />,
    title: "Token-Scoped Workspaces",
    description: "JWT authentication ensures every uploaded file and historical verification log belongs strictly to your account."
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Vision Transformer Engine",
    description: "Runs vit_deepfake_v2_onnx to catch subtle diffusion smoothing, patch mismatches, and face-swap blending."
  },
  {
    icon: <Layers className="h-5 w-5" />,
    title: "Image, Video & Audio UI",
    description: "Unified forensic studio supporting video streams, high-resolution images, and segment-windowed audio checks."
  },
  {
    icon: <LineChart className="h-5 w-5" />,
    title: "Frame-Level Confidence Charts",
    description: "Inspect per-frame prediction bars and combined fake probability percentages before making a moderation decision."
  },
  {
    icon: <FileCheck2 className="h-5 w-5" />,
    title: "Instant PDF Audit Export",
    description: "Export structured verification reports with frame thumbnails and probability distributions in one click."
  }
];