import { FaceData, MatchResult } from '../types';
import { FaceRecognitionService } from '../lib/faceRecognition';

export class FaceMatcher {
  private faceRecognition: FaceRecognitionService;

  constructor() {
    this.faceRecognition = FaceRecognitionService.getInstance();
  }

  /**
   * Find the best matching face from a database of faces
   */
  async findBestMatch(
    targetDescriptor: number[],
    faceDatabase: FaceData[],
    threshold: number = 0.6
  ): Promise<MatchResult | null> {
    if (!targetDescriptor || targetDescriptor.length === 0) {
      return null;
    }

    let bestMatch: MatchResult | null = null;
    let highestSimilarity = 0;

    for (const faceData of faceDatabase) {
      if (!faceData.face_descriptor || faceData.face_descriptor.length === 0) {
        continue;
      }

      const similarity = this.faceRecognition.calculateSimilarity(
        targetDescriptor,
        faceData.face_descriptor
      );

      if (similarity > threshold && similarity > highestSimilarity) {
        highestSimilarity = similarity;
        bestMatch = { similarity, faceData };
      }
    }

    return bestMatch;
  }

  /**
   * Find multiple matches above the threshold
   */
  async findMultipleMatches(
    targetDescriptor: number[],
    faceDatabase: FaceData[],
    threshold: number = 0.6,
    maxResults: number = 5
  ): Promise<MatchResult[]> {
    if (!targetDescriptor || targetDescriptor.length === 0) {
      return [];
    }

    const matches: MatchResult[] = [];

    for (const faceData of faceDatabase) {
      if (!faceData.face_descriptor || faceData.face_descriptor.length === 0) {
        continue;
      }

      const similarity = this.faceRecognition.calculateSimilarity(
        targetDescriptor,
        faceData.face_descriptor
      );

      if (similarity > threshold) {
        matches.push({ similarity, faceData });
      }
    }

    // Sort by similarity (highest first) and limit results
    return matches
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, maxResults);
  }

  /**
   * Calculate similarity between two face descriptors
   */
  calculateSimilarity(descriptor1: number[], descriptor2: number[]): number {
    return this.faceRecognition.calculateSimilarity(descriptor1, descriptor2);
  }

  /**
   * Validate if a face descriptor is valid
   */
  isValidDescriptor(descriptor: number[]): boolean {
    return descriptor && descriptor.length > 0 && descriptor.every(val => typeof val === 'number' && !isNaN(val));
  }
}