# Avatar Interview Assistant — Frontend

This project is the front-end of an interview preparation application implemented as a multi-agent system leveraging Azure services and the Semantic Kernel. React frontend for the Avatar Interview Assistant. Provides user flows for profile/resume input, interview simulation with an avatar, proctoring checks in-browser, and display of evaluation results.

---

## Features

- Resume upload and manual resume entry
- Interview simulation with Avatar (Azure Speech SDK)
- Record responses (speech & text)
- Client-side proctoring: face detection, multi-face, gaze-away, phone detection (object detection), audio noise detection, screen-share checks
- Consent flow (modal) before camera/mic access

---

## Requirements

- Node.js 14+ (Node 18 recommended)
- npm or yarn
- Browser with `getUserMedia` & `getDisplayMedia` support (Chrome/Edge recommended)
- Optional: Azure Speech key (for Avatar voice) — set `REACT_APP_SPEECH_KEY`/`REACT_APP_SPEECH_REGION`

---

## Environment variables

Create `.env` inside the **frontend** folder (`frontend/.env`):

```bash
REACT_APP_API_URL=http://localhost:8000   # or http://backend:8000 when using docker-compose
REACT_APP_SPEECH_KEY=your_speech_key
REACT_APP_SPEECH_REGION=your_speech_region
```

---

## Install & run

```
cd frontend
npm install
npm start

```
- Build for production:
```
npm run build
# serve build via nginx / static host
```

---

## Models (face-api)

Put the face-api model files in public/models/:

- tiny_face_detector_model-weights_manifest.json + corresponding .bin shards

- face_landmark_68_model-weights_manifest.json + .bin shards

- ssd_mobilenetv1_model-weights_manifest.json + .bin shards

(Your Proctoring.js attempts to load models via /models.)

---

## Proctoring notes

- All heavy detection happens in-browser (face-api + TensorFlow coco-ssd + MediaPipe where used).

- The frontend sends structured events (e.g., multiple_faces, no_face_detected, phone_detected, gaze_away, audio_noise_loud, screen_share) to /api/proctoring/events.

- No raw video is uploaded by default — only structured event objects are posted. This is privacy-preserving by design; update your privacy policy accordingly.

---

## Running with Docker

- If using docker-compose bring up services (frontend and backend) from project root.

- When containers are in the same compose network the frontend should use http://backend:8000 (service name). Locally (not Docker) use http://localhost:8000.



# Structure

```
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Avatar/
│   │   │   │   └── AvatarComponent.js
│   │   │   ├── Interview/
│   │   │   │   ├── InterviewQuestions.js
│   │   │   │   ├── ResponseRecorder.js
│   │   │   │   └── Timer.js
│   │   │   ├── Resume/
│   │   │   │   ├── ResumeUploader.js
│   │   │   │   └── ResumeAnalysis.js
│   │   │   ├── Results/
│   │   │   │   ├── EvaluationSummary.js
│   │   │   │   └── ImprovementSuggestions.js
│   │   │   ├── common/
│   │   │   │   ├── ConsentModal.js
│   │   │   │   ├── Header.js
│   │   │   │   ├── Footer.js
│   │   │   │   └── LoadingIndicator.js
│   │   │   ├── Proctoring/
│   │   │   │   ├── AudioMonitor.js
│   │   │   │   ├── DeviceDetection.js
│   │   │   │   ├── EyeTracking.js
│   │   │   │   ├── PreInterviewCheck.js
│   │   │   │   ├── Proctoring.js
│   │   │   │   ├── ProctoringControl.js
│   │   │   │   └── ScreenShareCheck.js
│   │   ├── contexts/
│   │   │   ├── AuthContext.js
│   │   │   └── InterviewContext.js
│   │   ├── hooks/
│   │   │   ├── useSpeechRecognition.js
│   │   │   └── useTimer.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── ProfilePage.js
│   │   │   ├── InterviewPage.js
│   │   │   └── ResultsPage.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── speechService.js
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   └── validators.j
│   │   ├── App.js
│   │   ├── index.js
│   │   └── styles.css
│   ├── Dockerfile
│   ├── jsconfig.json
│   ├── nginx.conf
│   ├── package-lock.json
│   ├── package.json
│   └── README.md

```


