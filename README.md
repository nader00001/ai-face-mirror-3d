# AI Face Mirror 3D — AI facial expression mirror

![Deploy](https://github.com/nader00001/ai-face-mirror-3d/actions/workflows/deploy.yml/badge.svg)
![Angular](https://img.shields.io/badge/Angular-16-DD0031)
![Three.js](https://img.shields.io/badge/Three.js-0.155-000000)
![face-api.js](https://img.shields.io/badge/AI-face--api.js-4f46e5)

**Live demo:** https://nader00001.github.io/ai-face-mirror-3d/

A 3D avatar that **mirrors your facial expressions in real time**. The webcam stream is analysed in the browser by pre-trained neural networks (face detection, 68 facial landmarks, expression classification); the dominant expression drives the animation of a Three.js avatar. Expressions can also be triggered manually — the interface was designed for children (Arabic labels) to learn to recognise emotions.

## ✨ Features

- **Real-time expression recognition** in the browser with `face-api.js` (TinyFaceDetector + landmarks + expression net) — no server, no image ever leaves the device.
- **Confidence threshold** and change-only events, so the avatar does not flicker between expressions.
- **3D rendering with Three.js**: GLB avatar, per-expression animations (laugh, sad, surprised, angry, disgusted, running, playing).
- Detection loop runs **outside Angular's zone** to keep change detection cheap.
- Manual mode with expression buttons (double-click to reset).
- Automatic **build & deployment to GitHub Pages** with GitHub Actions.

## 🏗️ Architecture

```
src/app/
├── services/
│   ├── face-detection.service.ts     Loads the neural networks once, detects the face & expressions
│   ├── expression-mapper.service.ts  Picks the dominant expression (with confidence threshold)
│   └── scene-manager.service.ts      Three.js scene helpers
├── modules/
│   ├── face-detector/                Webcam capture + detection loop → emits expression changes
│   └── face-visualizer/              Three.js avatar & animations
└── app.component.*                   Camera / manual modes
```

```mermaid
flowchart LR
    Cam[Webcam] --> FD[FaceDetector<br/>face-api.js]
    FD -->|dominant expression| App[AppComponent]
    Buttons[Manual buttons] --> App
    App -->|expression| Viz[FaceVisualizer<br/>Three.js]
```

## 🚀 Run locally

```bash
npm install
npm start        # http://localhost:4200 — allow camera access, then click "Imiter mon visage (IA)"
```

The neural-network weights are loaded from the jsDelivr CDN, so an internet connection is required.

## 📦 Credits

- [face-api.js](https://github.com/justadudewhohacks/face-api.js) — pre-trained face & expression models (MIT).
- 3D avatars: free third-party GLB models.
