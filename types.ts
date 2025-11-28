export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  EDITING = 'EDITING',
  ERROR = 'ERROR'
}

export interface PresetPrompt {
  id: string;
  label: string;
  icon: string; // Storing icon name as string for serialization
  prompt: string;
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export interface HistoryItem {
  id: string;
  url: string; // Base64 or Blob URL
  thumbnail: string;
  prompt: string;
  timestamp: number;
  isOriginal: boolean;
}

export type ProcessingMode = 'REMOVE_PEDESTRIANS' | 'CUSTOM_EDIT';