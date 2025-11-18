import React from 'react';
import { Token } from '../types';
import { ChevronDown } from 'lucide-react';

interface TokenSelectorProps {
  tokens: Token[];
  selectedToken: Token;
  onSelect: (token: Token) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const TokenSelector: React.FC<TokenSelectorProps> = ({ 
  tokens, 
  selectedToken, 
  onSelect,
  isOpen,
  setIsOpen
}) => {
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-dark-input hover:bg-[#2a2a2a] transition-colors px-3 py-2 rounded-xl border border-white/5 min-w-[140px]"
      >
        <img 
          src={selectedToken.iconUrl} 
          alt={selectedToken.symbol} 
          className="w-6 h-6 rounded-full" 
        />
        <span className="font-bold text-white">{selectedToken.symbol}</span>
        <ChevronDown className="w-4 h-4 text-gray-400 ml-auto" />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-[200px] bg-dark-card border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden py-1">
          {tokens.map((token) => (
            <button
              key={token.symbol}
              onClick={() => {
                onSelect(token);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
            >
              <img 
                src={token.iconUrl} 
                alt={token.symbol} 
                className="w-6 h-6 rounded-full" 
              />
              <div className="flex flex-col">
                <span className="font-bold text-white text-sm">{token.symbol}</span>
                <span className="text-xs text-gray-500">{token.name}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TokenSelector;
