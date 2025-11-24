export enum GenerationModel {
  FLASH_IMAGE = 'gemini-2.5-flash-image',
  PRO_IMAGE = 'gemini-3-pro-image-preview',
}

export enum AnalysisModel {
  PRO_ANALYSIS = 'gemini-3-pro-preview',
}

export enum ThinkingModel {
  PRO_THINKING = 'gemini-3-pro-preview',
}

export interface AspectRatioOption {
  label: string;
  value: string; // The UI value
  apiValue: string; // The closest API supported value ("1:1", "3:4", "4:3", "9:16", "16:9")
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K',
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  image?: string;
  isThinking?: boolean;
}

export type Tab = 'generate' | 'analyze' | 'think';