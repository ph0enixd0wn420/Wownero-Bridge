import React from 'react';
import { ConversionResponse } from '../types';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// Simple markdown renderer since we can't import react-markdown without adding it to package.json in a real env, 
// but strictly speaking for this prompt I should use standard libraries. 
// I will write a simple parser or just display formatted text to adhere to "no mock libraries" unless standard.
// Actually, the prompt allows "popular and existing libraries". React-Markdown is very popular. 
// However, to be safe and robust without `npm install` assumptions in a Generated Code context, 
// I will use a simple whitespace preserver and regex for links.

interface ConversionResultProps {
  data: ConversionResponse | null;
}

const ConversionResult: React.FC<ConversionResultProps> = ({ data }) => {
  if (!data) return null;

  const { text, groundingChunks } = data;

  // Basic formatting to highlight keys
  const formatText = (inputText: string) => {
    return inputText.split('\n').map((line, i) => {
      // Check for headers
      if (line.startsWith('##') || line.startsWith('**Estimated Output**') || line.startsWith('**Instructions**')) {
        return <h3 key={i} className="text-wownero font-bold mt-4 mb-2 text-lg font-mono">{line.replace(/#/g, '').replace(/\*\*/g, '')}</h3>;
      }
      if (line.startsWith('*') || line.startsWith('-')) {
        return <li key={i} className="ml-4 text-gray-300 mb-1">{line.replace(/^[\*\-]\s/, '')}</li>;
      }
      return <p key={i} className="text-gray-300 mb-2 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="mt-6 bg-dark-input border border-wownero/20 rounded-xl p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-4 text-wownero">
        <div className="h-2 w-2 rounded-full bg-wownero animate-pulse" />
        <span className="text-xs font-mono uppercase tracking-widest">AI Analysis & Route</span>
      </div>

      <div className="prose prose-invert max-w-none text-sm font-sans">
        {formatText(text)}
      </div>

      {groundingChunks && groundingChunks.length > 0 && (
        <div className="mt-6 pt-4 border-t border-white/10">
          <h4 className="text-xs text-gray-500 uppercase font-bold mb-3 flex items-center gap-2">
             <ExternalLink className="w-3 h-3" /> Sources
          </h4>
          <div className="flex flex-wrap gap-2">
            {groundingChunks.map((chunk, idx) => (
              chunk.web?.uri && (
                <a
                  key={idx}
                  href={chunk.web.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-black/40 hover:bg-wownero/10 hover:text-wownero text-gray-400 px-3 py-1.5 rounded-md transition-colors border border-white/5 truncate max-w-[200px]"
                >
                  {chunk.web.title || new URL(chunk.web.uri).hostname}
                </a>
              )
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 bg-yellow-900/20 border border-yellow-700/30 p-4 rounded-lg flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
        <p className="text-xs text-yellow-200/70 leading-relaxed">
          <strong>Disclaimer:</strong> This is an AI-simulated estimation. Wownero is a privacy coin and requires specific bridging steps (often manual). Always verify exchange rates and wallet addresses before sending funds.
        </p>
      </div>
    </div>
  );
};

export default ConversionResult;
