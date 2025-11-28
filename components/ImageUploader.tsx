import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcess(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcess(e.target.files[0]);
    }
  };

  const validateAndProcess = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }
    onImageSelect(file);
  };

  return (
    <div 
      className={`relative group cursor-pointer border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ease-in-out
        ${isDragging 
          ? 'border-blue-500 bg-blue-500/10 scale-[1.01]' 
          : 'border-gray-700 hover:border-blue-400 hover:bg-gray-800/50'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        type="file" 
        className="hidden" 
        ref={inputRef} 
        accept="image/*"
        onChange={handleChange}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full bg-gray-800 transition-colors group-hover:bg-blue-900/30 ${isDragging ? 'bg-blue-900/50' : ''}`}>
          {isDragging ? (
            <Upload className="w-10 h-10 text-blue-400 animate-bounce" />
          ) : (
            <ImageIcon className="w-10 h-10 text-gray-400 group-hover:text-blue-400" />
          )}
        </div>
        <div className="space-y-1">
          <p className="text-lg font-medium text-white">点击或拖拽上传照片</p>
          <p className="text-sm text-gray-400">支持 JPG, PNG, WebP (最大 10MB)</p>
        </div>
      </div>
    </div>
  );
};