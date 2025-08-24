import * as faceapi from 'face-api.js';
import { FaceData, MatchResult } from '../types';

export class FaceRecognitionService {
  private static instance: FaceRecognitionService;
  private initialized = false;

  static getInstance(): FaceRecognitionService {
    if (!FaceRecognitionService.instance) {
      FaceRecognitionService.instance = new FaceRecognitionService();
    }
    return FaceRecognitionService.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ]);
      this.initialized = true;
    } catch (error) {
      console.error('Failed to load face recognition models:', error);
      throw new Error('Face recognition initialization failed');
    }
  }

  async detectFace(image: HTMLImageElement): Promise<number[] | null> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const detections = await faceapi
        .detectSingleFace(image, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      return detections ? Array.from(detections.descriptor) : null;
    } catch (error) {
      console.error('Face detection error:', error);
      return null;
    }
  }

  calculateSimilarity(descriptor1: number[], descriptor2: number[]): number {
    const euclideanDistance = faceapi.euclideanDistance(descriptor1, descriptor2);
    return Math.max(0, 1 - euclideanDistance);
  }

  findBestMatch(
    targetDescriptor: number[],
    faceDatabase: FaceData[],
    threshold: number = 0.6
  ): MatchResult | null {
    let bestMatch: MatchResult | null = null;
    let highestSimilarity = 0;

    for (const faceData of faceDatabase) {
      const similarity = this.calculateSimilarity(targetDescriptor, faceData.face_descriptor);
      
      if (similarity > threshold && similarity > highestSimilarity) {
        highestSimilarity = similarity;
        bestMatch = { similarity, faceData };
      }
    }

    return bestMatch;
  }
}