import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ComparisonView } from './components/ComparisonView';
import { PresetPanel } from './components/PresetPanel';
import { Button } from './components/Button';
import { HistoryStrip } from './components/HistoryStrip';
import { AdminModal } from './components/AdminModal';
import { AppState, HistoryItem, PresetPrompt } from './types';
import { generateImageEdit, checkApiKey, requestApiKey } from './services/geminiService';
import { Download, RefreshCw, AlertCircle, Key, Undo2, ArrowLeft, Home } from 'lucide-react';

// Default Presets
const DEFAULT_PRESETS: PresetPrompt[] = [
  { id: 'pose', label: '调整姿势', icon: 'User', prompt: 'Make the person in the photo look more natural and relaxed, slightly changing their pose to be more casual. Keep the face consistent.' },
  { id: 'film', label: '胶片质感', icon: 'Film', prompt: 'Apply a vintage film photography aesthetic to the image, adding subtle grain, warmer tones, and a nostalgic vibe.' },
  { id: 'sunset', label: '落日氛围', icon: 'Sun', prompt: 'Change the lighting of the scene to look like golden hour sunset, with warm orange and pink hues.' },
  { id: 'sky', label: '梦幻天空', icon: 'Cloud', prompt: 'Replace the sky with a dramatic, beautiful dreamy sky with fluffy clouds.' },
  { id: 'balloons', label: '添加气球', icon: 'Gift', prompt: 'Add some colorful floating balloons in the background to make the scene more festive.' },
  { id: 'cyber', label: '赛博朋克', icon: 'Zap', prompt: 'Transform the environment into a cyberpunk style with neon lights and futuristic elements.' },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  
  // Data State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [presets, setPresets] = useState<PresetPrompt[]>(DEFAULT_PRESETS);
  
  // UI State
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState<string | null>(null);

  // Initialize Key Check & Load Presets
  useEffect(() => {
    const initKey = async () => {
      try {
        const keyExists = await checkApiKey();
        setHasKey(keyExists);
      } catch (e) {
        console.error("Failed to check API key", e);
      }
    };
    initKey();

    const savedPresets = localStorage.getItem('magicTravelPresets');
    if (savedPresets) {
      try {
        setPresets(JSON.parse(savedPresets));
      } catch (e) {
        console.error("Failed to parse presets", e);
      }
    }
  }, []);

  const handleConnectKey = async () => {
    try {
      await requestApiKey();
      const keyExists = await checkApiKey();
      setHasKey(true);
    } catch (error: any) {
      console.error("Key selection failed", error);
      setErrorMsg("连接 API Key 失败，请重试。");
    }
  };

  const updatePresets = (newPresets: PresetPrompt[]) => {
    setPresets(newPresets);
    localStorage.setItem('magicTravelPresets', JSON.stringify(newPresets));
  };

  const handleImageSelect = async (file: File) => {
    if (!hasKey) {
      await handleConnectKey();
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const originalItem: HistoryItem = {
        id: 'original-' + Date.now(),
        url: base64,
        thumbnail: base64,
        prompt: '原图',
        timestamp: Date.now(),
        isOriginal: true
      };
      
      setHistory([originalItem]);
      setSelectedHistoryId(originalItem.id);
      setAppState(AppState.PROCESSING);
      setErrorMsg(null);

      // Auto trigger pedestrian removal
      await processImage(base64, file.type, "Remove all background pedestrians, tourists, and crowds from this image. Keep the main subject and the background scenery intact and realistic. Fill in the gaps naturally. Output only the image.", "自动去人");
    };
    reader.readAsDataURL(file);
  };

  const processImage = useCallback(async (base64: string, mimeType: string, prompt: string, label: string = "AI 编辑") => {
    try {
      setAppState(AppState.PROCESSING);
      setErrorMsg(null);
      setLoadingLabel(label);
      
      const resultBase64 = await generateImageEdit(base64, mimeType, prompt);
      
      const newItem: HistoryItem = {
        id: 'edit-' + Date.now(),
        url: resultBase64,
        thumbnail: resultBase64,
        prompt: label,
        timestamp: Date.now(),
        isOriginal: false
      };

      setHistory(prev => [...prev, newItem]);
      setSelectedHistoryId(newItem.id);
      setAppState(AppState.EDITING);
    } catch (error: any) {
      console.error("Processing failed:", error);
      setErrorMsg(error.message || "处理图片时发生错误，请稍后重试");
      setAppState(AppState.ERROR);
    } finally {
      setLoadingLabel(null);
    }
  }, []);

  const handleApplyPreset = (prompt: string, label: string = "自定义编辑") => {
    const currentItem = history.find(item => item.id === selectedHistoryId);
    if (!currentItem) return;
    processImage(currentItem.url, 'image/png', prompt, label);
  };

  const handleReset = () => {
    if (confirm("确定要重新开始吗？当前的所有编辑记录将丢失。")) {
      setAppState(AppState.IDLE);
      setHistory([]);
      setSelectedHistoryId(null);
      setErrorMsg(null);
    }
  };

  const handleDownload = () => {
    const currentItem = history.find(item => item.id === selectedHistoryId);
    if (currentItem) {
      const link = document.createElement('a');
      link.href = currentItem.url;
      link.download = `magic-travel-${currentItem.prompt}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    if (appState === AppState.PROCESSING) return;
    setSelectedHistoryId(item.id);
    if (appState === AppState.ERROR) {
      setAppState(AppState.EDITING);
      setErrorMsg(null);
    }
  };

  const handleUndo = () => {
    const idx = history.findIndex(h => h.id === selectedHistoryId);
    if (idx > 0) handleSelectHistory(history[idx - 1]);
  };

  // Derived state
  const originalItem = history.find(h => h.isOriginal);
  const currentItem = history.find(h => h.id === selectedHistoryId);
  const isProcessing = appState === AppState.PROCESSING;
  const isEditingMode = appState === AppState.PROCESSING || appState === AppState.EDITING || appState === AppState.ERROR;

  // --- Render for Idle / Upload State ---
  if (!isEditingMode) {
    return (
      <div className="min-h-screen text-gray-100 font-sans relative flex flex-col">
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-gray-950 to-black -z-10" />
        <Header />
        
        <main className="flex-1 flex flex-col items-center justify-center p-4">
          <AdminModal 
            isOpen={isAdminOpen} 
            onClose={() => setIsAdminOpen(false)}
            presets={presets}
            onAddPreset={(p) => updatePresets([...presets, p])}
            onDeletePreset={(id) => updatePresets(presets.filter(p => p.id !== id))}
          />

          {!hasKey && (
            <div className="max-w-2xl w-full bg-blue-900/20 border border-blue-500/30 rounded-xl p-4 mb-8 flex items-center justify-between gap-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-blue-400" />
                <span className="text-sm text-gray-300">请连接 Google Gemini API Key 以继续</span>
              </div>
              <Button size="sm" onClick={handleConnectKey}>连接</Button>
            </div>
          )}

          <div className="w-full max-w-3xl glass-panel rounded-3xl p-8 md:p-12 text-center border border-gray-800 shadow-2xl animate-fade-in">
            <h2 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 pb-2 mb-6">
              MagicTravel
            </h2>
            <p className="text-lg text-gray-400 mb-10 max-w-lg mx-auto">
              AI 智能消除路人，一键替换天空，让您的旅行照片瞬间升级。
            </p>
            <div className="max-w-md mx-auto">
               <ImageUploader onImageSelect={handleImageSelect} />
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-800 flex justify-center gap-6">
               <button onClick={() => setIsAdminOpen(true)} className="text-sm text-gray-500 hover:text-white transition-colors">
                  管理预设
               </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // --- Render for Editing / Processing State ---
  // Uses a fixed viewport height layout to prevent scrolling
  return (
    <div className="h-[100dvh] w-full text-gray-100 font-sans bg-gray-950 flex flex-col overflow-hidden relative">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-gray-950 to-black -z-10" />
      
      <AdminModal 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)}
        presets={presets}
        onAddPreset={(p) => updatePresets([...presets, p])}
        onDeletePreset={(id) => updatePresets(presets.filter(p => p.id !== id))}
      />

      <Header />

      {/* Main Content Area - Split for Desktop / Stack for Mobile */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 relative">
        
        {/* Left/Top: Image Canvas (Takes remaining space) */}
        <div className="flex-1 relative bg-black/20 flex flex-col">
           {/* Mobile Top Bar (Back & Reset) */}
           <div className="absolute top-0 left-0 right-0 p-2 z-20 flex justify-between lg:hidden pointer-events-none">
              <button onClick={handleReset} className="pointer-events-auto p-2 bg-black/40 backdrop-blur-md rounded-full text-white/80 hover:text-white">
                <ArrowLeft className="w-5 h-5"/>
              </button>
              {appState === AppState.ERROR && (
                <div className="pointer-events-auto bg-red-900/80 text-white text-xs px-3 py-1 rounded-full flex items-center shadow-lg backdrop-blur-md">
                   <AlertCircle className="w-3 h-3 mr-1"/> {errorMsg}
                </div>
              )}
           </div>

           {/* Canvas */}
           <div className="flex-1 relative w-full h-full p-2 lg:p-6 overflow-hidden flex items-center justify-center">
             {originalItem && currentItem && (
               <ComparisonView 
                 originalImage={originalItem.url} 
                 processedImage={currentItem.isOriginal ? null : currentItem.url} 
                 isLoading={isProcessing}
                 className="w-full h-full"
               />
             )}
           </div>
        </div>

        {/* Right: Desktop Sidebar (Controls) */}
        <div className="hidden lg:flex w-96 shrink-0 bg-gray-900/50 backdrop-blur-xl border-l border-gray-800 flex-col h-full z-20">
           <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-6">
              {/* History Section */}
              <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/50">
                 <HistoryStrip 
                   history={history} 
                   selectedId={selectedHistoryId!} 
                   onSelect={handleSelectHistory} 
                 />
              </div>
              
              {/* Controls */}
              <PresetPanel 
                layout="desktop"
                presets={presets}
                onApplyPreset={handleApplyPreset} 
                isLoading={isProcessing}
                loadingLabel={loadingLabel}
                onOpenAdmin={() => setIsAdminOpen(true)}
                className="flex-1"
              />
           </div>

           {/* Bottom Actions Desktop */}
           <div className="p-5 border-t border-gray-800 bg-gray-900/80 space-y-3">
              <div className="flex gap-3">
                  <Button variant="secondary" onClick={handleReset} className="flex-1" icon={<RefreshCw className="w-4 h-4"/>}>
                    重新开始
                  </Button>
                  <Button 
                    onClick={handleDownload} 
                    disabled={isProcessing}
                    icon={<Download className="w-4 h-4"/>}
                    className="flex-[2] bg-gradient-to-r from-blue-600 to-purple-600 border-0 shadow-lg"
                  >
                    下载
                  </Button>
              </div>
              {appState === AppState.ERROR && errorMsg && (
                 <div className="text-xs text-red-400 text-center">{errorMsg}</div>
              )}
           </div>
        </div>

        {/* Bottom: Mobile Control Bar (Fixed height / Shrink-0) */}
        <div className="lg:hidden shrink-0 bg-gray-900/95 backdrop-blur-2xl border-t border-gray-800 pb-[env(safe-area-inset-bottom)] z-30 flex flex-col shadow-[0_-4px_20px_rgba(0,0,0,0.5)]">
           
           {/* Row 1: History (Horizontal compact) */}
           <div className="px-3 py-2 border-b border-gray-800/50">
              <HistoryStrip 
                history={history} 
                selectedId={selectedHistoryId!} 
                onSelect={handleSelectHistory} 
                compact={true}
              />
           </div>

           {/* Row 2: Presets & Input */}
           <div className="p-3 space-y-3">
              <PresetPanel 
                layout="mobile"
                presets={presets}
                onApplyPreset={handleApplyPreset} 
                isLoading={isProcessing}
                loadingLabel={loadingLabel}
                onOpenAdmin={() => setIsAdminOpen(true)}
              />
              
              {/* Row 3: Main Actions */}
              <div className="flex items-center gap-3 pt-1">
                 <Button variant="secondary" size="md" onClick={handleUndo} disabled={history.findIndex(h => h.id === selectedHistoryId) <= 0} className="px-3 rounded-xl bg-gray-800">
                    <Undo2 className="w-5 h-5"/>
                 </Button>
                 
                 <Button 
                    onClick={handleDownload} 
                    disabled={isProcessing}
                    className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-sm py-2.5 shadow-lg shadow-purple-900/20"
                  >
                    <Download className="w-4 h-4 mr-2"/> 下载
                  </Button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default App;