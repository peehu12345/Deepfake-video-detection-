export const faqItems = [
  {
    question: "How does DeepFakeDetector separate real human media from AI deepfakes?",
    answer: "Uploaded videos are sampled into frames using FFmpeg, cropped around faces, and evaluated by our Vision Transformer (vit_deepfake_v2_onnx) classifier to distinguish biological human features from generative diffusion and face-swap artifacts."
  },
  {
    question: "Which file formats are supported for scanning?",
    answer: "Video scans accept MP4, MOV, AVI, MKV, and WEBM clips up to 100 MB. Image forensics accept JPG, PNG, WEBP, and BMP files. Audio inspection supports WAV, MP3, OGG, FLAC, and M4A once audio classifier weights are installed."
  },
  {
    question: "Are my uploaded media files and scan results private?",
    answer: "Yes. Every workspace is isolated behind JWT token authentication, and your scan metadata and verdicts are stored per user in our FastAPI + SQLite backend."
  },
  {
    question: "Can I share verification results with clients or teams?",
    answer: "Yes. Both the Video and Image scan views include a one-click PDF audit report generator that exports the overall verdict, frame snapshots, and confidence distribution chart."
  },
  {
    question: "Is audio deepfake detection enabled right now?",
    answer: "Video and Image Vision Transformer detection are live in production immediately. Audio inference endpoints are built and ready once trained audio_classifier.h5 weights are uploaded to the server."
  },
  {
    question: "Are the pricing and payment modals connected to live billing?",
    answer: "The Plans & Billing section includes a complete Card, UPI, and Enterprise Invoice checkout preview UI ready to connect with Stripe or Razorpay webhooks for commercial deployment."
  }
];