import React, { useState } from 'react';
import { PresetPrompt } from '../types';
import { Button } from './Button';
import { Sparkles, Send, Settings2, Sliders, Palette, Zap, Sun, Cloud, Gift, Film, User, Heart, Camera, Music, Smile, Coffee, Star } from 'lucide-react';

interface PresetPanelProps {
  presets: PresetPrompt[];
  onApplyPreset: (prompt: string, label?: string) => void;
  isLoading: boolean;
  loadingLabel?: string | null;
  onOpenAdmin: () => void;
  layout?: 'desktop' | 'mobile';
  className?: string;
}

// Icon mapping helper
const IconMap: Record<string, React.ElementType> = {
  Sliders, Palette, Zap, Sun, Cloud, Gift, Film, User, Heart, Camera, Music, Smile, Coffee, Star, Sparkles
};

export const PresetPanel: React.FC<PresetPanelProps> = ({ 
  presets, 
  onApplyPreset, 
  isLoading, 
  loadingLabel,
  onOpenAdmin,
  layout = 'desktop',
  className = ''
}) => {
  const [customPrompt, setCustomPrompt] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customPrompt.trim()) {
      onApplyPreset(customPrompt, "自定义编辑");
      setCustomPrompt(''); // Clear input for better UX
    }
  };

  const isDesktop = layout === 'desktop';

  return (
    <div className={`flex flex-col ${isDesktop ? 'h-full' : 'w-full'} ${className}`}>
      
      {/* Header - Only show full header on desktop */}
      {isDesktop && (
        <div className="flex items-center justify-between mb-5 px-1">
          <div className="flex items-center gap-2">
            <div className="bg-purple-500/10 p-1.5 rounded-lg">
               <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">AI 魔法编辑</h3>
          </div>
          <button 
            onClick={onOpenAdmin}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors"
            title="管理预设"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Header: just a tiny label or admin button */}
      {!isDesktop && (
        <div className="flex items-center justify-between mb-2 px-1">
           <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">一键特效</span>
           <button onClick={onOpenAdmin} className="text-gray-500 p-1 hover:text-white"><Settings2 className="w-3 h-3"/></button>
        </div>
      )}

      {/* Presets List */}
      <div className={`
        ${isDesktop 
          ? 'grid grid-cols-2 gap-3 mb-6 flex-1 overflow-y-auto custom-scrollbar content-start' 
          : 'flex flex-row gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x'}
      `}>
        {!isDesktop && <div className="w-0.5 shrink-0"></div> /* Spacer for scroll start */}
        
        {presets.map((preset) => {
          const IconComponent = IconMap[preset.icon] || Sparkles;
          const isThisLoading = isLoading && loadingLabel === preset.label;
          
          return (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset.prompt, preset.label)}
              disabled={isLoading}
              className={`
                relative flex items-center gap-3 rounded-xl border text-left group transition-all duration-200 shrink-0
                ${isDesktop 
                  ? 'p-3 w-full bg-gray-800/40 border-gray-700/50 hover:border-purple-500/50 hover:bg-gray-800/80' 
                  : 'flex-col justify-center gap-2 p-2 w-20 h-20 bg-gray-800/60 border-gray-700 hover:bg-gray-800 snap-start'}
                ${isThisLoading ? 'bg-purple-900/20 border-purple-500/50 cursor-wait' : ''}
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {isThisLoading && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center z-10 backdrop-blur-[1px]">
                  <div className="animate-spin w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full"></div>
                </div>
              )}
              
              <div className={`
                rounded-lg flex items-center justify-center transition-colors shrink-0
                ${isDesktop ? 'w-9 h-9' : 'w-8 h-8'}
                ${isThisLoading ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-700/50 text-gray-400 group-hover:bg-purple-500/20 group-hover:text-purple-400'}
              `}>
                <IconComponent className={isDesktop ? "w-4 h-4" : "w-4 h-4"} />
              </div>
              <span className={`font-medium truncate ${isDesktop ? 'text-sm' : 'text-[10px] w-full text-center'} ${isThisLoading ? 'text-purple-300' : 'text-gray-300 group-hover:text-white'}`}>
                {preset.label}
              </span>
            </button>
          );
        })}
        {!isDesktop && <div className="w-0.5 shrink-0"></div> /* Spacer for scroll end */}
      </div>

      {/* Custom Prompt Input */}
      <div className={`${isDesktop ? 'mt-auto pt-5 border-t border-gray-800' : 'mt-2'}`}>
        {isDesktop && <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-1">自定义指令</h4>}
        
        <form onSubmit={handleCustomSubmit} className="relative group flex gap-2">
          {isDesktop ? (
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="描述修改细节... (例: 把天空变成星空)"
              className="w-full bg-black/20 border border-gray-700/50 rounded-xl p-4 text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none h-28 transition-all"
              disabled={isLoading}
            />
          ) : (
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="自定义指令..."
              className="flex-1 bg-black/30 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
              disabled={isLoading}
            />
          )}
          
          <div className={isDesktop ? "absolute bottom-3 right-3" : ""}>
            <Button 
              type="submit" 
              variant="primary" 
              size={isDesktop ? "sm" : "md"}
              className={`${isDesktop ? '!px-3 !py-1.5' : '!px-4'} !rounded-xl bg-purple-600 hover:bg-purple-500 shadow-none`}
              disabled={!customPrompt.trim() || isLoading}
              isLoading={isLoading && loadingLabel === "自定义编辑"}
              icon={!isDesktop && !isLoading ? <Send className="w-4 h-4"/> : undefined}
            >
              {isDesktop && <Send className="w-4 h-4" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};