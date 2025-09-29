const config = {
  CHECK_INTERVAL_MS: 1000, // how often detection runs (ms)
  MISSING_FACE_SECONDS: 5, // seconds of consecutive missing face before event
  EVENT_THROTTLE_MS: 6000, // minimum ms between identical events
  GAZE_AWAY_RATIO: 0.22, // nose offset ratio of box width considered "gaze away"
  MIN_FACE_AREA_RATIO: 0.02, // if face area < this fraction of frame -> too small / far
  AUDIO_RMS_THRESHOLD: 0.05, // RMS threshold for loud audio (tune empirically)
};

export default config;
