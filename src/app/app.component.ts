import { Component } from '@angular/core';
import { FaceExpression } from './models/face-expression.enum';

/** Maps the expression detected by the webcam AI to the avatar animation keys. */
const DETECTED_TO_ANIMATION: Record<FaceExpression, string> = {
  [FaceExpression.HAPPY]: 'rire',
  [FaceExpression.SAD]: 'triste',
  [FaceExpression.ANGRY]: 'colere',
  [FaceExpression.SURPRISED]: 'surpris',
  [FaceExpression.DISGUSTED]: 'degout',
  [FaceExpression.NEUTRAL]: 'neutre'
};

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'facial-expression-translator';

  expressions = [
    { key: 'rire', emoji: '😄', label: 'يضحك' },
    { key: 'triste', emoji: '😢', label: 'حزين' },
    { key: 'neutre', emoji: '😐', label: 'محايد' },
    { key: 'surpris', emoji: '😯', label: 'مندهش' },
    { key: 'colere', emoji: '😡', label: 'غاضب' },
    { key: 'degout', emoji: '🤢', label: 'مقزز' },
    { key: 'course', emoji: '🏃', label: 'يركض' },
    { key: 'jouer', emoji: '🎮', label: 'يلعب' }
  ];


  availableModels = [
    { path: 'assets/models/n_anniversary_40.glb', name: 'Modèle 1' },
    { path: 'assets/models/ai_-_ada.glb', name: 'Modèle 2' }
  ];

  currentExpression = 'neutre';
  selectedModel = 'assets/models/n_anniversary_40.glb';
  showControls = true;
  /** When true, the avatar mirrors the user's face captured by the webcam. */
  cameraMode = false;
  showWireframe = false;
  isLoading = false;
  loadingProgress = 0;
  lastClickTime = 0;
  lastExpression = '';

  setExpression(expression: string): void {
    const now = Date.now();

    // Si c'est le même bouton et que le double-clic est détecté (moins de 300ms entre les clics)
    if (expression === this.lastExpression && now - this.lastClickTime < 300) {
      this.currentExpression = 'neutre'; // Réinitialise à l'expression neutre
      this.lastClickTime = 0;
      return;
    }

    this.lastExpression = expression;
    this.lastClickTime = now;
    this.currentExpression = expression;
  }

  changeModel(): void {
    this.isLoading = true;
    this.loadingProgress = 0;
    this.currentExpression = 'neutre';
    this.lastExpression = '';
    this.lastClickTime = 0;
  }

  onModelLoaded(): void {
    this.isLoading = false;
    this.loadingProgress = 100;
  }

  modelLoadError(error: any) {
    console.error('Failed to load model:', error);
    this.isLoading = false;
    alert(`Le modèle n'a pas pu être chargé. Erreur: ${error.message}`);
  }

  toggleCamera(): void {
    this.cameraMode = !this.cameraMode;
    this.currentExpression = 'neutre';
  }

  onExpressionDetected(expression: FaceExpression): void {
    this.currentExpression = DETECTED_TO_ANIMATION[expression] ?? 'neutre';
  }

  toggleControls(): void {
    this.showControls = !this.showControls;
  }

  toggleWireframe(): void {
    this.showWireframe = !this.showWireframe;
  }
}
