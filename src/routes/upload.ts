import { supabase } from '../lib/supabase';
import { FaceRecognitionService } from '../lib/faceRecognition';
import { FaceMatcher } from '../utils/matcher';
import { FaceData, MatchResult } from '../types';

export class UploadService {
  private faceRecognition: FaceRecognitionService;
  private faceMatcher: FaceMatcher;

  constructor() {
    this.faceRecognition = FaceRecognitionService.getInstance();
    this.faceMatcher = new FaceMatcher();
  }

  /**
   * Upload image to Supabase storage
   */
  async uploadImageToStorage(file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `face_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `faces/${fileName}`;

    const { error } = await supabase.storage
      .from('face-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    const { data: publicUrl } = supabase.storage
      .from('face-images')
      .getPublicUrl(filePath);

    return publicUrl.publicUrl;
  }

  /**
   * Save face data to database
   */
  async saveFaceToDatabase(
    imageUrl: string,
    descriptor: number[],
    userName?: string
  ): Promise<FaceData> {
    const faceData = {
      image_url: imageUrl,
      face_descriptor: descriptor,
      user_name: userName || 'Anonymous',
      uploaded_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('faces')
      .insert(faceData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save face data: ${error.message}`);
    }

    return data;
  }

  /**
   * Load all faces from database
   */
  async loadFaceDatabase(): Promise<FaceData[]> {
    const { data, error } = await supabase
      .from('faces')
      .select('*')
      .order('uploaded_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to load face database: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Process uploaded image and find matches
   */
  async processImageUpload(
    file: File,
    userName?: string
  ): Promise<{
    match: MatchResult | null;
    savedFace?: FaceData;
    error?: string;
  }> {
    try {
      // Initialize face recognition
      await this.faceRecognition.initialize();

      // Create image element for processing
      const imageUrl = URL.createObjectURL(file);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imageUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Failed to load image'));
      });

      // Detect face and get descriptor
      const descriptor = await this.faceRecognition.detectFace(img);
      
      // Clean up object URL
      URL.revokeObjectURL(imageUrl);

      if (!descriptor) {
        return {
          match: null,
          error: 'No face detected in the image. Please upload a clear photo with a visible face.'
        };
      }

      // Load existing faces from database
      const faceDatabase = await this.loadFaceDatabase();

      // Find best match
      const bestMatch = await this.faceMatcher.findBestMatch(descriptor, faceDatabase, 0.6);

      let savedFace: FaceData | undefined;

      // If no match found, save the face to database
      if (!bestMatch) {
        try {
          const uploadedImageUrl = await this.uploadImageToStorage(file);
          savedFace = await this.saveFaceToDatabase(uploadedImageUrl, descriptor, userName);
        } catch (saveError) {
          console.error('Error saving face to database:', saveError);
          // Don't throw here, just log the error
        }
      }

      return {
        match: bestMatch,
        savedFace
      };

    } catch (error) {
      console.error('Face processing error:', error);
      return {
        match: null,
        error: error instanceof Error ? error.message : 'An error occurred while processing your image'
      };
    }
  }

  /**
   * Get face statistics
   */
  async getFaceStatistics(): Promise<{
    totalFaces: number;
    recentUploads: number;
  }> {
    try {
      // Get total count
      const { count: totalFaces, error: countError } = await supabase
        .from('faces')
        .select('*', { count: 'exact', head: true });

      if (countError) {
        throw countError;
      }

      // Get recent uploads (last 24 hours)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const { count: recentUploads, error: recentError } = await supabase
        .from('faces')
        .select('*', { count: 'exact', head: true })
        .gte('uploaded_at', yesterday.toISOString());

      if (recentError) {
        throw recentError;
      }

      return {
        totalFaces: totalFaces || 0,
        recentUploads: recentUploads || 0
      };
    } catch (error) {
      console.error('Error getting face statistics:', error);
      return {
        totalFaces: 0,
        recentUploads: 0
      };
    }
  }
}