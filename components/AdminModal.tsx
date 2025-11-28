import React, { useState } from 'react';
import { PresetPrompt } from '../types';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { Button } from './Button';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  presets: PresetPrompt[];
  onAddPreset: (preset: PresetPrompt) => void;
  onDeletePreset: (id: string) => void;
}

const AVAILABLE_ICONS = ['Star', 'Zap', 'Heart', 'Camera', 'Film', 'Sun', 'Cloud', 'Music', 'Smile', 'Coffee'];

export const AdminModal: React.FC<AdminModalProps> = ({ 
  isOpen, 
  onClose, 
  presets, 
  onAddPreset, 
  onDeletePreset 
}) => {
  const [newLabel, setNewLabel] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Star');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newPrompt.trim()) return;

    onAddPreset({
      id: Date.now().toString(),
      label: newLabel,
      prompt: newPrompt,
      icon: selectedIcon
    });

    setNewLabel('');
    setNewPrompt('');
    setSelectedIcon('Star');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">管理预设提示词</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Add New Section */}
          <section className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-green-400" />
              添加新预设
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">显示名称</label>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="例如: 赛博朋克"
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">图标</label>
                  <select
                    value={selectedIcon}
                    onChange={(e) => setSelectedIcon(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-blue-500"
                  >
                    {AVAILABLE_ICONS.map(icon => (
                      <option key={icon} value={icon}>{icon}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">提示词 (Prompt)</label>
                <textarea
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="详细描述 AI 应该如何修改图片..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-blue-500 resize-none h-20"
                />
              </div>
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={!newLabel.trim() || !newPrompt.trim()}
                  icon={<Save className="w-4 h-4" />}
                  size="sm"
                >
                  保存预设
                </Button>
              </div>
            </form>
          </section>

          {/* List Section */}
          <section>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">现有预设 ({presets.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {presets.map((preset) => (
                <div key={preset.id} className="flex items-start justify-between p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors group">
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded">{preset.icon}</span>
                      <h4 className="font-medium text-white truncate">{preset.label}</h4>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2" title={preset.prompt}>{preset.prompt}</p>
                  </div>
                  <button
                    onClick={() => onDeletePreset(preset.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
        
        <div className="p-4 border-t border-gray-800 bg-gray-900 rounded-b-2xl flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            完成
          </Button>
        </div>
      </div>
    </div>
  );
};