import React, { useState, useRef } from 'react';
import Button from './ui/Button';
import { analyzeImage } from '../services/geminiService';

const ImageAnalyzer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Describe this image in detail.');
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = reader.result as string;
        setImage(res.split(',')[1]);
        setMimeType(file.type);
        setResult(null); // Clear previous results
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image || !mimeType) return;
    setIsLoading(true);
    try {
      const analysis = await analyzeImage(image, mimeType, prompt);
      setResult(analysis);
    } catch (e) {
      setResult("Error analyzing image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-slate-700 p-6 md:p-8 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white">Image Intelligence</h2>
        <p className="text-slate-400">Upload a photo to uncover insights using Gemini 3 Pro.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-4">
           {/* Upload Area */}
           <div 
             onClick={() => fileInputRef.current?.click()}
             className={`aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
               image 
                ? 'border-indigo-500 bg-slate-900' 
                : 'border-slate-600 hover:border-indigo-400 hover:bg-slate-700/30'
             }`}
           >
              {image ? (
                <img 
                  src={`data:${mimeType};base64,${image}`} 
                  alt="To Analyze" 
                  className="w-full h-full object-contain rounded-lg p-2"
                />
              ) : (
                <>
                  <svg className="w-10 h-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-slate-400 font-medium">Upload Image</span>
                </>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
           </div>

           <div className="flex gap-2">
             <input 
               type="text" 
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
               className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
               placeholder="What would you like to know?"
             />
             <Button onClick={handleAnalyze} disabled={!image} isLoading={isLoading}>Analyze</Button>
           </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 bg-slate-900 rounded-xl border border-slate-700 p-6 overflow-y-auto max-h-[400px]">
           {result ? (
             <div className="prose prose-invert prose-sm">
               <p className="whitespace-pre-wrap leading-relaxed text-slate-300">{result}</p>
             </div>
           ) : (
             <div className="h-full flex items-center justify-center text-slate-600 text-sm italic">
               Analysis results will appear here...
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;