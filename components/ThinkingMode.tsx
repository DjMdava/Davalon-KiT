import React, { useState } from 'react';
import Button from './ui/Button';
import { thinkingChat } from '../services/geminiService';

const ThinkingMode: React.FC = () => {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setResponse(null);
    try {
      const res = await thinkingChat(input);
      setResponse(res);
    } catch (e) {
      setResponse("An error occurred while thinking.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-slate-800 rounded-2xl shadow-xl border border-slate-700 overflow-hidden">
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-8 text-center border-b border-slate-700">
        <h2 className="text-3xl font-bold text-white mb-2">Deep Think Mode</h2>
        <p className="text-blue-200">Powered by Gemini 3 Pro with Extended Thinking Budget (32k tokens)</p>
      </div>
      
      <div className="p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300">Complex Query</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a complex math problem, a coding challenge, or a logic puzzle..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none"
          />
        </div>
        
        <div className="flex justify-end">
           <Button 
            onClick={handleAsk} 
            isLoading={isLoading}
            className="bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
           >
             Start Thinking
           </Button>
        </div>

        {/* Output Section */}
        <div className="min-h-[200px] bg-slate-900 rounded-xl border border-slate-700 p-6 relative">
           {isLoading && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm z-10 rounded-xl">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-blue-400 font-medium animate-pulse">Analyzing logic paths...</p>
             </div>
           )}
           
           {response ? (
             <div className="prose prose-invert max-w-none">
               <div className="whitespace-pre-wrap text-slate-300">{response}</div>
             </div>
           ) : (
             <div className="text-center text-slate-600 italic mt-10">
               The model's reasoning process is highly detailed. Responses may take a moment.
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ThinkingMode;