import React from 'react';
import { Camera, Wand2 } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2 text-blue-500">
              <Camera className="h-8 w-8" />
              <Wand2 className="h-5 w-5 absolute ml-5 mt-4 text-purple-400" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl font-bold text-white tracking-tight">MagicTravel</h1>
              <p className="text-xs text-gray-400 font-medium">AI Photo Cleaner</p>
            </div>
          </div>
          <div>
            <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noreferrer"
              className="text-xs text-gray-500 hover:text-blue-400 transition-colors"
            >
              Powered by Gemini 3 Pro
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};