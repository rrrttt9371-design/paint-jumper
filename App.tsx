import React from 'react';
import PaintPlatformer from './PaintPlatformer';

const App: React.FC = () => {
  return (
    <div className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden">
      <PaintPlatformer />
    </div>
  );
};

export default App;