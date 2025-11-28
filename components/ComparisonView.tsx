import React, { useState } from 'react';
import { Eye, EyeOff, Maximize2, Loader2, Lock } from 'lucide-react';

interface ComparisonViewProps {
  originalImage: string;
  processedImage: string | null;
  className?: string;
  isLoading?: boolean;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ 
  originalImage, 
  processedImage, 
  className = '',
  isLoading = false
}) => {
  const [showOriginal, setShowOriginal] = useState(false);
  // Zoom state can be kept if we want a full-screen modal later, but for now toggle object-fit could work
  // For this specific request, we just make sure it fits the container.
  const [objectFit, setObjectFit] = useState<'contain' | 'cover'>('contain');

  const displayImage = showOriginal ? originalImage : (processedImage || originalImage);

  return (
    <div className={`relative rounded-xl overflow-hidden bg-black/40 border border-gray-800 shadow-2xl group ${className}`}>
      {/* Main Image Display */}
      <div 
        className="relative w-full h-full flex items-center justify-center"
      >
        <img 
          src={displayImage} 
          alt="Display" 
          className={`max-w-full max-h-full transition-all duration-500 ${objectFit === 'contain' ? 'object-contain' : 'object-cover'} ${isLoading ? 'opacity-30 blur-md scale-[0.98]' : 'opacity-100 scale-100'}`}
        />
        
        {/* Loading / Processing Overlay */}
        {(isLoading) && (
           <div className="absolute inset-0 flex flex-col items-center justify-center z-30 cursor-wait bg-gray-950/90 backdrop-blur-sm">
              {/* Animated Scanline Effect Background */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/10 to-transparent opacity-20 animate-pulse pointer-events-none"></div>
              
              <div className="relative bg-gray-900/90 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 shadow-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300 ring-1 ring-blue-500/20">
                 <div className="relative">
                   <div className="absolute inset-0 bg-blue-500/30 blur-xl rounded-full animate-pulse"></div>
                   <Loader2 className="relative w-10 h-10 text-blue-400 animate-spin mb-3" />
                 </div>
                 <h3 className="text-lg font-bold text-white mb-1">AI 正在绘图</h3>
                 <p className="text-sm text-gray-400 text-center">正在施展魔法，请勿操作...</p>
                 <div className="mt-3 px-3 py-1 bg-gray-800 rounded-full flex items-center gap-2 text-xs text-gray-400">
                    <Lock className="w-3 h-3" />
                    <span>交互已锁定</span>
                 </div>
              </div>
           </div>
        )}
      </div>

      {/* Controls Overlay - Hidden or Disabled during loading */}
      <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-2 bg-gray-900/80 backdrop-blur-xl px-4 py-2 rounded-full border border-gray-700 shadow-xl z-20 transition-all duration-300 ${isLoading ? 'translate-y-20 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
        <button
          onClick={() => setShowOriginal(!showOriginal)}
          className="p-2 hover:bg-gray-700 rounded-full text-white transition-colors active:scale-95 touch-manipulation"
          title="按住对比"
          onMouseDown={() => setShowOriginal(true)}
          onMouseUp={() => setShowOriginal(false)}
          onTouchStart={() => setShowOriginal(true)}
          onTouchEnd={() => setShowOriginal(false)}
        >
          {showOriginal ? <Eye className="w-5 h-5 text-blue-400" /> : <EyeOff className="w-5 h-5 text-gray-300" />}
        </button>
        <div className="w-px h-4 bg-gray-600"></div>
        <span className="text-xs md:text-sm font-medium text-gray-300 min-w-[3rem] text-center select-none tracking-wide">
          {showOriginal ? '原图' : '效果'}
        </span>
         <div className="w-px h-4 bg-gray-600"></div>
         <button
          onClick={() => setObjectFit(prev => prev === 'contain' ? 'cover' : 'contain')}
          className="p-2 hover:bg-gray-700 rounded-full text-white transition-colors active:scale-95 touch-manipulation"
          title="切换视图大小"
        >
          <Maximize2 className="w-5 h-5 text-gray-300" />
        </button>
      </div>

      {/* Status Badge */}
      <div className="absolute top-4 right-4 z-20 pointer-events-none">
         {isLoading ? (
            <span className="px-3 py-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full text-xs font-bold backdrop-blur-md flex items-center gap-2 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
              处理中...
            </span>
         ) : processedImage ? (
           <span className="px-3 py-1.5 bg-green-500/20 text-green-300 border border-green-500/30 rounded-full text-xs font-bold backdrop-blur-md shadow-lg">
             处理完成
           </span>
         ) : (
           <span className="px-3 py-1.5 bg-gray-500/20 text-gray-300 border border-gray-500/30 rounded-full text-xs font-bold backdrop-blur-md shadow-lg">
             准备就绪
           </span>
         )}
      </div>
    </div>
  );
};