// face-detection.service.ts
import { Injectable } from '@angular/core';
import * as faceapi from 'face-api.js';

/**
 * Pre-trained face-api.js weights (TinyFaceDetector, 68-point landmarks, expression net),
 * served from a CDN so the repository does not have to ship binary model files.
 */
export const FACE_API_MODELS_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';

@Injectable({ providedIn: 'root' })
export class FaceDetectionService {
  private loading?: Promise<void>;
  private readonly options = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });

  /** Loads the neural networks once, even if several components ask for them. */
  initialize(): Promise<void> {
    this.loading ??= Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(FACE_API_MODELS_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(FACE_API_MODELS_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(FACE_API_MODELS_URL)
    ]).then(() => undefined);
    return this.loading;
  }

  /** Detects the most prominent face in the frame and returns its expression probabilities. */
  async detectExpressions(input: HTMLVideoElement): Promise<faceapi.FaceExpressions | null> {
    const detection = await faceapi
      .detectSingleFace(input, this.options)
      .withFaceLandmarks()
      .withFaceExpressions();

    return detection?.expressions ?? null;
  }
}
