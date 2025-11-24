import React, { useState, useRef } from 'react';
import { GenerationModel, ImageSize } from '../types';
import { ARTISTIC_STYLES, ASPECT_RATIOS, IMAGE_SIZES } from '../constants';
import { generateOrEditImage } from '../services/geminiService';
import Button from './ui/Button';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(ARTISTIC_STYLES[0]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [selectedModel, setSelectedModel] = useState<GenerationModel>(GenerationModel.FLASH_IMAGE);
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  
  // Reference Image State
  const [refImage, setRefImage] = useState<string | null>(null);
  const [refImageMime, setRefImageMime] = useState<string | null>(null);
  
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        setRefImage(base64);
        setRefImageMime(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearRefImage = () => {
    setRefImage(null);
    setRefImageMime(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!prompt && !refImage) {
      setError("Please provide a prompt or an image.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedImage(null);

    try {
      const result = await generateOrEditImage({
        prompt,
        style: selectedStyle,
        aspectRatio: selectedAspectRatio.value,
        apiAspectRatio: selectedAspectRatio.apiValue,
        model: selectedModel,
        imageSize: selectedSize,
        referenceImageBase64: refImage || undefined,
        referenceImageMime: refImageMime || undefined
      });
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "Failed to generate image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `davalon-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isPro = selectedModel === GenerationModel.PRO_IMAGE;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-slate-700">
        <div className="p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-700 pb-6">
            <h2 className="text-2xl font-bold text-white tracking-tight">Image Studio</h2>
            <div className="flex items-center gap-3 bg-slate-900/50 p-1.5 rounded-lg">
               <button
                  onClick={() => setSelectedModel(GenerationModel.FLASH_IMAGE)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    !isPro ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Nano Banana (Flash)
                </button>
                <button
                  onClick={() => setSelectedModel(GenerationModel.PRO_IMAGE)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    isPro ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Nano Banana Pro
                </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Inputs */}
            <div className="space-y-6">
              
              {/* Reference Image Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Reference Image (Optional for Edit)</label>
                {!refImage ? (
                   <div 
                   onClick={() => fileInputRef.current?.click()}
                   className="border-2 border-dashed border-slate-600 hover:border-indigo-500 hover:bg-slate-700/30 rounded-xl p-8 text-center cursor-pointer transition-all group"
                 >
                   <div className="text-slate-500 group-hover:text-indigo-400 mb-2">
                     <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                     </svg>
                   </div>
                   <span className="text-sm text-slate-400">Click to upload reference</span>
                   <input 
                     type="file" 
                     ref={fileInputRef} 
                     onChange={handleFileChange} 
                     className="hidden" 
                     accept="image/png, image/jpeg, image/webp" 
                   />
                 </div>
                ) : (
                  <div className="relative group rounded-xl overflow-hidden border border-slate-600">
                    <img src={`data:${refImageMime};base64,${refImage}`} alt="Reference" className="w-full h-48 object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button variant="danger" onClick={clearRefImage} className="text-xs">Remove Image</Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Text Prompt */}
              <div className="space-y-2">
                 <label className="block text-sm font-medium text-slate-300">Description</label>
                 <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={refImage ? "E.g., 'Add a retro filter', 'Remove the person in background'" : "Describe the image you want to create..."}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-28"
                 />
              </div>

              {/* Controls Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs uppercase font-bold text-slate-500 tracking-wider">Format</label>
                  <select
                    value={selectedAspectRatio.value}
                    onChange={(e) => setSelectedAspectRatio(ASPECT_RATIOS.find(r => r.value === e.target.value) || ASPECT_RATIOS[0])}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {ASPECT_RATIOS.map((ratio) => (
                      <option key={ratio.value} value={ratio.value}>{ratio.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs uppercase font-bold text-slate-500 tracking-wider">Style</label>
                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {ARTISTIC_STYLES.map((style) => (
                      <option key={style} value={style}>{style}</option>
                    ))}
                  </select>
                </div>

                {isPro && (
                   <div className="space-y-2 col-span-2">
                   <label className="block text-xs uppercase font-bold text-slate-500 tracking-wider">Resolution</label>
                   <div className="grid grid-cols-3 gap-2">
                     {IMAGE_SIZES.map((size) => (
                       <button
                         key={size}
                         onClick={() => setSelectedSize(size)}
                         className={`py-2 px-1 text-sm rounded-lg border transition-all ${
                           selectedSize === size 
                             ? 'bg-purple-600 border-purple-500 text-white' 
                             : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                         }`}
                       >
                         {size}
                       </button>
                     ))}
                   </div>
                 </div>
                )}
              </div>
            </div>

            {/* Right Column: Output */}
            <div className="flex flex-col h-full min-h-[400px]">
               <div className="flex-1 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center p-2 relative overflow-hidden group min-h-[300px]">
                  {isLoading ? (
                    <div className="flex flex-col items-center gap-4 text-indigo-400">
                       <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                       <p className="text-sm font-medium animate-pulse">Generating Masterpiece...</p>
                    </div>
                  ) : generatedImage ? (
                    <div className="relative w-full h-full flex items-center justify-center bg-black rounded-lg overflow-hidden">
                      <img src={generatedImage} alt="Generated" className="max-w-full max-h-full object-contain shadow-2xl" />
                    </div>
                  ) : (
                    <div className="text-center p-8">
                       <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                         <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                         </svg>
                       </div>
                       <p className="text-slate-500 text-sm">Your creation will appear here</p>
                    </div>
                  )}
               </div>

               {generatedImage && (
                 <div className="mt-4 flex justify-end">
                    <button 
                      onClick={handleDownload}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 border border-indigo-500"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Image
                    </button>
                 </div>
               )}

               {error && (
                 <div className="mt-4 p-3 bg-red-900/50 border border-red-700/50 text-red-200 rounded-lg text-sm text-center">
                   {error}
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 bg-slate-900 border-t border-slate-700 flex justify-end sticky bottom-0 z-10">
          <Button 
            onClick={handleGenerate} 
            isLoading={isLoading} 
            className="w-full md:w-auto min-w-[200px] shadow-lg shadow-indigo-500/20"
          >
             {refImage ? "Edit Image" : "Generate Image"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;