import React, { useState } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { UploadScreen } from './components/UploadScreen';
import { Toast } from './components/Toast';

type Screen = 'welcome' | 'upload';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');

  const handleGetStarted = () => {
    setCurrentScreen('upload');
  };

  const handleBack = () => {
    setCurrentScreen('welcome');
  };

  return (
    <>
      {currentScreen === 'welcome' && (
        <WelcomeScreen onGetStarted={handleGetStarted} />
      )}
      {currentScreen === 'upload' && (
        <UploadScreen onBack={handleBack} />
      )}
      <Toast />
    </>
  );
}

export default App;