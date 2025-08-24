import React, { useState, useRef } from 'react';
import { Upload, Camera, ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { FaceRecognitionService } from '../lib/faceRecognition';
import { supabase } from '../lib/supabase';
import { FaceData, MatchResult } from '../types';

interface UploadScreenProps {
  onBack: () => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onBack }) => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [userName, setUserName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const faceRecognition = FaceRecognitionService.getInstance();

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
      setMatchResult(null);
    }
  };

  const uploadImageToStorage = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `face_${Date.now()}.${fileExt}`;
    const filePath = `faces/${fileName}`;

    const { error } = await supabase.storage
      .from('face-images')
      .upload(filePath, file);

    if (error) throw error;

    const { data: publicUrl } = supabase.storage
      .from('face-images')
      .getPublicUrl(filePath);

    return publicUrl.publicUrl;
  };

  const saveFaceToDatabase = async (imageUrl: string, descriptor: number[], name?: string) => {
    const { error } = await supabase
      .from('faces')
      .insert({
        image_url: imageUrl,
        face_descriptor: descriptor,
        user_name: name || 'Anonymous',
      });

    if (error) throw error;
  };

  const loadFaceDatabase = async (): Promise<FaceData[]> => {
    const { data, error } = await supabase
      .from('faces')
      .select('*');

    if (error) throw error;
    return data || [];
  };

  const processImage = async () => {
    if (!selectedImage || !imagePreview) return;

    setIsProcessing(true);
    toast.loading('Analyzing your face...', { id: 'processing' });

    try {
      // Initialize face recognition
      await faceRecognition.initialize();

      // Create image element
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imagePreview;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Detect face and get descriptor
      const descriptor = await faceRecognition.detectFace(img);
      
      if (!descriptor) {
        toast.error('No face detected in the image. Please upload a clear photo with a visible face.', { id: 'processing' });
        return;
      }

      toast.loading('Searching for matches...', { id: 'processing' });

      // Load existing faces from database
      const faceDatabase = await loadFaceDatabase();

      // Find best match
      const bestMatch = faceRecognition.findBestMatch(descriptor, faceDatabase, 0.6);

      if (bestMatch) {
        setMatchResult(bestMatch);
        toast.success(`Match found! ${(bestMatch.similarity * 100).toFixed(1)}% similarity`, { id: 'processing' });
      } else {
        toast.error('Sorry, no match was found.', { id: 'processing' });
        
        // Upload image and save to database for future matches
        try {
          const imageUrl = await uploadImageToStorage(selectedImage);
          await saveFaceToDatabase(imageUrl, descriptor, userName);
          toast.success('Your face has been added to the database for future matches!');
        } catch (error) {
          console.error('Error saving face to database:', error);
        }
      }

    } catch (error) {
      console.error('Face processing error:', error);
      toast.error('An error occurred while processing your image. Please try again.', { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={onBack}
            className="flex items-center text-blue-300 hover:text-white transition-colors duration-200 mr-4"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-white">Find Your Match</h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-6">Upload Your Photo</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-blue-200 mb-2">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {!imagePreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-400 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-300 transition-colors duration-200 bg-white/5"
              >
                <Upload size={48} className="text-blue-400 mx-auto mb-4" />
                <p className="text-white mb-2">Click to upload your photo</p>
                <p className="text-blue-300 text-sm">Supports JPG, PNG, WebP (max 10MB)</p>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-2xl"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-lg transition-colors duration-200"
                >
                  <Camera size={20} />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            <button
              onClick={processImage}
              disabled={!selectedImage || isProcessing}
              className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={20} className="animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Camera size={20} className="mr-2" />
                  Find My Match
                </>
              )}
            </button>
          </div>

          {/* Results Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-white mb-6">Match Results</h2>
            
            {matchResult ? (
              <div className="space-y-4">
                <div className="flex items-center text-green-400 mb-4">
                  <CheckCircle size={24} className="mr-2" />
                  <span className="font-semibold">Match Found!</span>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <img
                    src={matchResult.faceData.image_url}
                    alt="Match"
                    className="w-32 h-32 object-cover rounded-xl mx-auto mb-4"
                  />
                  <div className="text-center">
                    <p className="text-white font-semibold mb-2">
                      {matchResult.faceData.user_name || 'Anonymous User'}
                    </p>
                    <p className="text-blue-300 text-sm mb-2">
                      Similarity: {(matchResult.similarity * 100).toFixed(1)}%
                    </p>
                    <p className="text-blue-200 text-xs">
                      Uploaded: {new Date(matchResult.faceData.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Camera size={48} className="text-blue-400 mx-auto mb-4 opacity-50" />
                <p className="text-blue-300">Upload a photo to find your match</p>
                <p className="text-blue-400 text-sm mt-2">
                  Our AI will compare your face against thousands of others
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};