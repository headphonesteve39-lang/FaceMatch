export interface FaceData {
  id: string;
  image_url: string;
  face_descriptor: number[];
  uploaded_at: string;
  user_name?: string;
}

export interface MatchResult {
  similarity: number;
  faceData: FaceData;
}