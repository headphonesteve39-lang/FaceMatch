import React from 'react';
import { Camera, Users, Zap, Shield } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20">
          <div className="flex justify-center mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-2xl">
              <Camera size={48} className="text-white" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Face<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Match</span>
          </h1>
          
          <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">
            Discover your digital twin in our crowd-sourced database. Upload your photo and find your perfect match using advanced AI face recognition technology.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Users className="text-blue-300 mb-4 mx-auto" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">Crowd-Sourced</h3>
              <p className="text-blue-200 text-sm">Compare against thousands of faces in our growing community database</p>
            </div>
            
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Zap className="text-purple-300 mb-4 mx-auto" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">AI-Powered</h3>
              <p className="text-blue-200 text-sm">Advanced neural networks for accurate facial feature matching</p>
            </div>
            
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Shield className="text-green-300 mb-4 mx-auto" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">Privacy First</h3>
              <p className="text-blue-200 text-sm">Your data is processed securely and never shared without consent</p>
            </div>
          </div>
          
          <button
            onClick={onGetStarted}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
          >
            Get Started
          </button>
          
          <p className="text-blue-200 text-sm mt-6 opacity-80">
            By using FaceMatch, you agree to our privacy policy and terms of service
          </p>
        </div>
      </div>
    </div>
  );
};