import React, { useState, useCallback, useEffect } from 'react';
import { ArrowRightLeft, Loader2, Zap, UserCircle, History, LogOut, Wallet, Send, ArrowDownCircle, Copy, Check } from 'lucide-react';
import Background from './components/Background';
import TokenSelector from './components/TokenSelector';
import ConversionResult from './components/ConversionResult';
import AuthModal from './components/AuthModal';
import HistoryModal from './components/HistoryModal';
import { SUPPORTED_TOKENS, WOWNERO_TOKEN, NONLOGS_URL } from './constants';
import { Token, Status, ConversionResponse, User, Transaction } from './types';
import { getConversionPlan } from './services/geminiService';
import { authService, dbService } from './services/storage';

const App: React.FC = () => {
  const [amount, setAmount] = useState<string>('');
  const [selectedToken, setSelectedToken] = useState<Token>(SUPPORTED_TOKENS[0]);
  const [isTokenOpen, setIsTokenOpen] = useState(false);
  const [status, setStatus] = useState<Status>(Status.IDLE);
  const [result, setResult] = useState<ConversionResponse | null>(null);

  // Auth & User State
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [walletAction, setWalletAction] = useState<'IDLE' | 'SENDING' | 'RECEIVING'>('IDLE');
  const [copied, setCopied] = useState(false);

  // Init Auth
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadTransactions(currentUser.id);
    }
  }, []);

  const loadTransactions = (userId: string) => {
    const txs = dbService.getUserTransactions(userId);
    setTransactions(txs);
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    loadTransactions(loggedInUser.id);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTransactions([]);
    setResult(null);
    setAmount('');
    setWalletAction('IDLE');
  };

  const handleConvert = useCallback(async () => {
    if (!amount || isNaN(Number(amount))) return;
    
    setStatus(Status.LOADING);
    setResult(null);
    setWalletAction('IDLE'); // Reset wallet action if reclaculating

    try {
      const data = await getConversionPlan(amount, selectedToken.symbol);
      setResult(data);
      setStatus(Status.SUCCESS);

      // Save transaction if user is logged in
      if (user) {
        const newTx = dbService.addTransaction({
          userId: user.id,
          fromTokenSymbol: selectedToken.symbol,
          fromAmount: amount,
          toTokenSymbol: 'WOW',
          estimatedToAmount: data.estimatedAmount || '???',
          estimatedFees: data.estimatedFees || 'Unknown',
        });
        setTransactions(prev => [newTx, ...prev]);
      }
    } catch (error) {
      console.error(error);
      setStatus(Status.ERROR);
    }
  }, [amount, selectedToken, user]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const simulateSend = () => {
    setWalletAction('SENDING');
    setTimeout(() => {
      setWalletAction('IDLE');
      alert(`Transaction sent via ${user?.walletProvider === 'CAKE' ? 'Cake Wallet' : 'Stack Wallet'}!`);
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans relative text-white">
      <Background />
      
      {/* Header */}
      <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-wownero rounded-lg flex items-center justify-center font-bold text-black text-xl font-mono border-2 border-white shadow-[0_0_15px_rgba(245,132,26,0.4)]">W</div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold tracking-tight hidden md:block leading-none">Wownero <span className="text-wownero">Bridge</span></h1>
            <span className="text-[10px] text-gray-400 font-mono hidden md:block">Powered by NonLogs.io</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {user ? (
            <>
               <button 
                onClick={() => setShowHistoryModal(true)}
                className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </button>
              
              <div className="flex items-center gap-3 bg-dark-card border border-white/10 rounded-full pl-4 pr-2 py-1.5">
                {user.walletProvider && <Wallet className="w-4 h-4 text-gray-500" />}
                <span className="text-sm font-bold text-wownero">{user.name}</span>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button 
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-2 text-sm font-bold bg-wownero text-black px-5 py-2.5 rounded-full hover:bg-wownero-dim transition-colors shadow-lg shadow-wownero/20"
            >
              <UserCircle className="w-4 h-4" />
              Connect / Login
            </button>
          )}
        </div>
      </header>

      <main className="w-full max-w-2xl relative z-10 mt-20 md:mt-0">
        <div className="text-center mb-8">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
            Convert ERC20 to <span className="text-wownero">Privacy</span>
          </h2>
          <p className="text-gray-400 max-w-md mx-auto text-lg">
            Route liquidity via <a href={NONLOGS_URL} target="_blank" rel="noreferrer" className="text-wownero hover:underline font-bold">NonLogs.io</a> using AI optimization.
          </p>
        </div>

        {/* Swap Card */}
        <div className="bg-dark-card/80 backdrop-blur-xl border border-white/10 rounded-3xl p-2 shadow-2xl relative overflow-hidden">
          
          <div className="bg-dark-bg/50 rounded-[20px] p-6 border border-white/5 space-y-6">
            
            {/* From Section */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-400 px-1">
                <span>You pay</span>
                <span>ERC20 Network</span>
              </div>
              <div className="flex gap-4 items-center bg-dark-input p-4 rounded-2xl border border-transparent focus-within:border-wownero/50 transition-colors">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  className="bg-transparent text-4xl font-bold text-white outline-none w-full placeholder-gray-600"
                />
                <TokenSelector 
                  tokens={SUPPORTED_TOKENS}
                  selectedToken={selectedToken}
                  onSelect={setSelectedToken}
                  isOpen={isTokenOpen}
                  setIsOpen={setIsTokenOpen}
                />
              </div>
            </div>

            {/* Divider */}
            <div className="relative h-8 flex items-center justify-center">
               <div className="absolute h-[1px] bg-white/10 w-full"></div>
               <div className="bg-dark-card border border-white/10 p-2 rounded-full relative z-10 text-gray-400">
                 <ArrowRightLeft className="w-4 h-4" />
               </div>
            </div>

            {/* To Section (Read Only) */}
            <div className="space-y-2">
               <div className="flex justify-between text-sm text-gray-400 px-1">
                <span>You receive (Estimate)</span>
                <span>Wownero Network</span>
              </div>
              <div className="flex gap-4 items-center bg-dark-input/50 p-4 rounded-2xl border border-white/5">
                 <div className="flex-1 text-4xl font-bold text-gray-500 font-mono truncate">
                   {status === Status.SUCCESS && result?.estimatedAmount 
                     ? result.estimatedAmount 
                     : status === Status.SUCCESS 
                       ? '≈ ???' 
                       : '...'}
                 </div>
                 <div className="flex items-center gap-2 bg-black/20 px-3 py-2 rounded-xl border border-white/5 min-w-[140px]">
                    <img 
                      src={WOWNERO_TOKEN.iconUrl} 
                      alt="WOW" 
                      className="w-6 h-6 rounded-full" 
                    />
                    <span className="font-bold text-white">WOW</span>
                 </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {user?.walletProvider ? (
                // WALLET CONNECTED ACTIONS
                <div className="space-y-3">
                   {status === Status.SUCCESS ? (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={simulateSend}
                          disabled={walletAction === 'SENDING'}
                          className="bg-wownero hover:bg-wownero-dim text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                        >
                           {walletAction === 'SENDING' ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                           ) : (
                              <Send className="w-5 h-5" />
                           )}
                           Send {selectedToken.symbol}
                        </button>
                        <button
                          onClick={() => setWalletAction('RECEIVING')}
                          className="bg-dark-input hover:bg-white/5 border border-white/10 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                        >
                           <ArrowDownCircle className="w-5 h-5" />
                           Receive WOW
                        </button>
                      </div>
                   ) : (
                      <button
                        onClick={handleConvert}
                        disabled={status === Status.LOADING || !amount}
                        className="w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 bg-wownero hover:bg-wownero-dim text-black transition-all"
                      >
                        {status === Status.LOADING ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-black" />}
                        Calculate Route
                      </button>
                   )}
                </div>
              ) : (
                // STANDARD ACTIONS
                <>
                  <button
                    onClick={handleConvert}
                    disabled={status === Status.LOADING || !amount}
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all duration-200
                      ${status === Status.LOADING 
                        ? 'bg-gray-800 text-gray-400 cursor-not-allowed' 
                        : 'bg-wownero hover:bg-wownero-dim text-black shadow-[0_0_20px_rgba(245,132,26,0.3)] hover:shadow-[0_0_30px_rgba(245,132,26,0.5)]'
                      }`}
                  >
                    {status === Status.LOADING ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing NonLogs.io...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 fill-black" />
                        Get Quote from NonLogs
                      </>
                    )}
                  </button>
                  {!user && status === Status.SUCCESS && (
                    <p className="text-center text-xs text-gray-500">
                      <button onClick={() => setShowAuthModal(true)} className="text-wownero hover:underline">Connect Wallet</button> to execute this trade.
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Wallet Receive Modal/Overlay inside the card */}
            {walletAction === 'RECEIVING' && user && (
              <div className="absolute inset-0 bg-dark-card z-20 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
                <h3 className="text-xl font-bold mb-2">Receive Wownero</h3>
                <p className="text-sm text-gray-400 mb-6">Scan to receive to your {user.walletProvider === 'CAKE' ? 'Cake' : 'Stack'} Wallet</p>
                
                <div className="bg-white p-2 rounded-xl mb-6">
                  {/* Placeholder for QR - using a generic QR image API or just a div */}
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${user.walletAddress}`} 
                    alt="QR Code" 
                    className="w-32 h-32"
                  />
                </div>

                <div className="flex items-center gap-2 bg-dark-input p-2 rounded-lg border border-white/10 max-w-full">
                   <code className="text-xs text-gray-300 font-mono truncate max-w-[200px]">{user.walletAddress}</code>
                   <button onClick={() => handleCopy(user.walletAddress || '')} className="p-1.5 hover:bg-white/10 rounded-md transition-colors">
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                   </button>
                </div>

                <button onClick={() => setWalletAction('IDLE')} className="mt-8 text-sm text-gray-400 hover:text-white">
                  Close
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Results Section */}
        <div className="min-h-[200px]">
           {status === Status.SUCCESS && <ConversionResult data={result} />}
           {status === Status.ERROR && (
             <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl text-center">
               Unable to fetch market data from NonLogs. Please try again later.
             </div>
           )}
        </div>

      </main>

      {/* Modals */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        onLogin={handleLogin} 
      />
      <HistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        transactions={transactions}
      />

    </div>
  );
};

export default App;