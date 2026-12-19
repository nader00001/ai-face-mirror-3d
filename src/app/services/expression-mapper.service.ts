// expression-mapper.service.ts
import { Injectable } from '@angular/core';
import { FaceExpression } from '../models/face-expression.enum';
import { FaceExpressions } from 'face-api.js';

@Injectable({ providedIn: 'root' })
export class ExpressionMapperService {
  private expressionMap = {
    [FaceExpression.HAPPY]: {
      scale: [1.2, 1.2, 1.2],
      color: 0xffff00,
      animation: 'bounce'
    },
    [FaceExpression.SAD]: {
      scale: [0.9, 0.9, 0.9],
      color: 0x0000ff,
      animation: 'sink'
    },
    [FaceExpression.SURPRISED]: {
      scale: [1.1, 1.3, 1.1],
      color: 0xff0000,
      animation: 'pop'
    },
    [FaceExpression.ANGRY]: {
      scale: [1.1, 0.9, 1.1],
      color: 0xff3300,
      animation: 'shake'
    },
    [FaceExpression.DISGUSTED]: {
      scale: [1, 0.95, 1],
      color: 0x66aa33,
      animation: 'shake'
    },
    [FaceExpression.NEUTRAL]: {
      scale: [1, 1, 1],
      color: 0xffaa00,
      animation: 'none'
    }
  };

  getExpressionConfig(expression: FaceExpression) {
    return this.expressionMap[expression] || this.expressionMap[FaceExpression.NEUTRAL];
  }

  /**
   * Returns the most probable expression, or NEUTRAL when the model is not confident enough
   * (avoids the avatar flickering between expressions on ambiguous frames).
   */
  getDominantExpression(expressions: FaceExpressions, minConfidence = 0.6): FaceExpression {
    const candidates: [FaceExpression, number][] = [
      [FaceExpression.HAPPY, expressions.happy],
      [FaceExpression.SAD, expressions.sad],
      [FaceExpression.ANGRY, expressions.angry],
      [FaceExpression.SURPRISED, expressions.surprised],
      [FaceExpression.DISGUSTED, expressions.disgusted],
      [FaceExpression.NEUTRAL, expressions.neutral]
    ];

    const [best, probability] = candidates.reduce((a, b) => (b[1] > a[1] ? b : a));
    return probability >= minConfidence ? best : FaceExpression.NEUTRAL;
  }
}
