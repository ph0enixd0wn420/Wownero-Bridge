import React from 'react';
import { X, Clock, ArrowRight, DollarSign } from 'lucide-react';
import { Transaction } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, transactions }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-dark-card h-full shadow-2xl border-l border-white/10 flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Clock className="w-5 h-5 text-wownero" />
            Transaction Log
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-2 hover:bg-white/5 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {transactions.length === 0 ? (
            <div className="text-center text-gray-500 mt-20">
              <p>No history found.</p>
              <p className="text-sm">Convert some tokens to see them here.</p>
            </div>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="bg-dark-input border border-white/5 p-4 rounded-xl hover:border-wownero/30 transition-colors group">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs text-gray-400 font-mono">
                    {new Date(tx.timestamp).toLocaleString()}
                  </span>
                  <span className="text-xs bg-green-900/30 text-green-400 px-2 py-0.5 rounded border border-green-500/20">
                    Estimated
                  </span>
                </div>
                
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex flex-col">
                    <span className="text-lg font-bold text-white">{tx.fromAmount}</span>
                    <span className="text-xs text-gray-500 font-bold">{tx.fromTokenSymbol}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-wownero transition-colors" />
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-bold text-wownero">{tx.estimatedToAmount}</span>
                    <span className="text-xs text-gray-500 font-bold">{tx.toTokenSymbol}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center gap-2 text-xs text-gray-400">
                  <DollarSign className="w-3 h-3" />
                  Fees: {tx.estimatedFees}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;