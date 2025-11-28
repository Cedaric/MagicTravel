import React from 'react';
import { HistoryItem } from '../types';
import { Clock, CheckCircle2 } from 'lucide-react';

interface HistoryStripProps {
  history: HistoryItem[];
  selectedId: string;
  onSelect: (item: HistoryItem) => void;
  compact?: boolean;
}

export const HistoryStrip: React.FC<HistoryStripProps> = ({ history, selectedId, onSelect, compact = false }) => {
  if (history.length === 0) return null;

  return (
    <div className="w-full">
      {!compact && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <Clock className="w-4 h-4 text-gray-400" />
          <h4 className="text-sm font-medium text-gray-300">版本历史</h4>
          <span className="text-xs text-gray-500 ml-auto">点击选择版本进行下载或继续编辑</span>
        </div>
      )}
      
      <div className={`flex ${compact ? 'space-x-2 pb-1' : 'space-x-3 pb-4'} overflow-x-auto scrollbar-hide px-1`}>
        {history.map((item, index) => {
          const isSelected = item.id === selectedId;
          const sizeClass = compact ? 'w-16 h-16' : 'w-24 h-24';
          
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className={`
                relative group flex-shrink-0 ${sizeClass} rounded-lg overflow-hidden border-2 transition-all duration-200
                ${isSelected 
                  ? 'border-blue-500 ring-2 ring-blue-500/30 ring-offset-1 ring-offset-gray-900' 
                  : 'border-gray-700 hover:border-gray-500 opacity-70 hover:opacity-100'}
              `}
            >
              <img 
                src={item.thumbnail} 
                alt={`Version ${index}`} 
                className="w-full h-full object-cover"
              />
              
              {!compact && (
                <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  <span className="text-[10px] text-white font-medium truncate">
                    {item.isOriginal ? '原图' : (item.prompt.length > 10 ? item.prompt.slice(0, 10) + '...' : item.prompt)}
                  </span>
                </div>
              )}

              {isSelected && (
                <div className="absolute top-1 right-1 bg-blue-500 rounded-full p-0.5">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};