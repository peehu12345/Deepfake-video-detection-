import API from "../api";

export const mainServices = {
  uploadAudio(payload: FormData) {
    return API.post("/api/audio-upload/", payload);
  },
  uploadImage(payload: FormData) {
    return API.post("/api/upload-image/", payload);
  },
  uploadVideo(payload: FormData) {
    return API.post("/api/upload/", payload);
  },
};
