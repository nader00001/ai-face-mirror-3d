// face-detector.component.ts
import { Component, ElementRef, EventEmitter, NgZone, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FaceDetectionService } from '../../services/face-detection.service';
import { ExpressionMapperService } from '../../services/expression-mapper.service';
import { FaceExpression } from '../../models/face-expression.enum';

type DetectorState = 'loading' | 'running' | 'no-camera' | 'error';

/**
 * Webcam → face-api.js → dominant facial expression.
 * Emits only when the expression changes, so the 3D avatar is not re-animated on every frame.
 */
@Component({
  selector: 'app-face-detector',
  templateUrl: './face-detector.component.html',
  styleUrls: ['./face-detector.component.css']
})
export class FaceDetectorComponent implements OnInit, OnDestroy {
  @Output() expressionChanged = new EventEmitter<FaceExpression>();
  @ViewChild('video', { static: true }) videoRef!: ElementRef<HTMLVideoElement>;

  state: DetectorState = 'loading';
  current: FaceExpression | null = null;

  private stream?: MediaStream;
  private timer?: ReturnType<typeof setTimeout>;
  private destroyed = false;

  constructor(
    private faceDetection: FaceDetectionService,
    private expressionMapper: ExpressionMapperService,
    private zone: NgZone
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } });
    } catch {
      this.state = 'no-camera';
      return;
    }

    try {
      const video = this.videoRef.nativeElement;
      video.srcObject = this.stream;
      await video.play();
      await this.faceDetection.initialize();
      this.state = 'running';
      // The detection loop runs outside Angular to avoid a change detection cycle every frame.
      this.zone.runOutsideAngular(() => this.detectLoop());
    } catch (error) {
      console.error('Face detection failed to start', error);
      this.state = 'error';
    }
  }

  private async detectLoop(): Promise<void> {
    if (this.destroyed) return;

    const expressions = await this.faceDetection.detectExpressions(this.videoRef.nativeElement);
    if (expressions) {
      const dominant = this.expressionMapper.getDominantExpression(expressions);
      if (dominant !== this.current) {
        this.zone.run(() => {
          this.current = dominant;
          this.expressionChanged.emit(dominant);
        });
      }
    }

    this.timer = setTimeout(() => this.detectLoop(), 200);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    clearTimeout(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
  }
}
