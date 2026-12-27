import React from "react";
import { Upload, Cpu, FileText } from "lucide-react";

export const steps = [
    {
      number: "01",
      icon: <Upload className="h-5 w-5" />,
      title: "Upload Video or Image",
      description: "Drag and drop MP4, MOV, JPG, or PNG files directly into your authenticated forensic workspace."
    },
    {
      number: "02",
      icon: <Cpu className="h-5 w-5" />,
      title: "Run ViT ONNX Pipeline",
      description: "FFmpeg extracts key frames, detects facial regions, and evaluates real vs synthetic probabilities."
    },
    {
      number: "03",
      icon: <FileText className="h-5 w-5" />,
      title: "Inspect & Export PDF",
      description: "Review confidence charts across sampled frames, save to history, and download a clean PDF audit."
    }
];