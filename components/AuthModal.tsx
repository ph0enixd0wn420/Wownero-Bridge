import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, Smartphone, Wallet } from 'lucide-react';
import { authService } from '../services/storage';
import { User, WalletProvider } from '../types';
import { WALLETS } from '../constants';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [activeTab, setActiveTab] = useState<'EMAIL' | 'WALLET'>('EMAIL');
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let user;
      if (isLogin) {
        user = await authService.login(email, password);
      } else {
        if (!name) throw new Error('Name is required');
        user = await authService.signUp(name, email, password);
      }
      onLogin(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = async (provider: string) => {
    setLoading(true);
    // Simulate connection delay
    setTimeout(async () => {
      try {
        // In a real app, this would use WalletConnect or deep links
        const mockAddress = "8" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        
        // Create a temporary session user
        const walletUser: User = {
          id: crypto.randomUUID(),
          name: `${provider === 'CAKE' ? 'Cake' : 'Stack'} User`,
          walletProvider: provider as WalletProvider,
          walletAddress: mockAddress,
          createdAt: Date.now()
        };
        
        onLogin(walletUser);
        onClose();
      } catch (e) {
        setError("Failed to connect wallet");
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-dark-card border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
          <button 
            onClick={() => setActiveTab('EMAIL')}
            className={`pb-2 text-sm font-bold transition-colors relative ${activeTab === 'EMAIL' ? 'text-wownero' : 'text-gray-400 hover:text-white'}`}
          >
            Email / Password
            {activeTab === 'EMAIL' && <div className="absolute bottom-[-17px] left-0 w-full h-0.5 bg-wownero" />}
          </button>
          <button 
            onClick={() => setActiveTab('WALLET')}
            className={`pb-2 text-sm font-bold transition-colors relative ${activeTab === 'WALLET' ? 'text-wownero' : 'text-gray-400 hover:text-white'}`}
          >
            Connect Wallet
            {activeTab === 'WALLET' && <div className="absolute bottom-[-17px] left-0 w-full h-0.5 bg-wownero" />}
          </button>
        </div>

        {activeTab === 'EMAIL' ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-bold mb-4 text-center">
              {isLogin ? 'Welcome Back' : 'Join the Resistance'}
            </h2>
            
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1">Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-dark-input border border-white/5 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-wownero/50 transition-colors"
                    placeholder="DogeOne"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-gray-400 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-dark-input border border-white/5 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-wownero/50 transition-colors"
                  placeholder="user@wownero.org"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-400 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-dark-input border border-white/5 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-wownero/50 transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded-lg border border-red-500/20">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-wownero hover:bg-wownero-dim text-black font-bold py-3 rounded-xl transition-all mt-4 disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up')}
            </button>
            
            <div className="mt-6 text-center text-sm text-gray-400">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-wownero hover:underline font-bold"
              >
                {isLogin ? 'Sign Up' : 'Log In'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 py-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-2">Select Wallet</h2>
              <p className="text-sm text-gray-400">Login securely with your preferred non-custodial wallet.</p>
            </div>

            {WALLETS.map(wallet => (
              <button
                key={wallet.id}
                onClick={() => handleWalletConnect(wallet.id)}
                disabled={loading}
                className="w-full flex items-center gap-4 bg-dark-input hover:bg-white/5 border border-white/5 hover:border-wownero/50 p-4 rounded-xl transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-white p-1 flex items-center justify-center overflow-hidden">
                  <img src={wallet.iconUrl} alt={wallet.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="font-bold text-lg">{wallet.name}</span>
                  <span className="text-xs text-gray-500 group-hover:text-gray-300 transition-colors">{wallet.description}</span>
                </div>
                {loading && <div className="ml-auto animate-spin rounded-full h-5 w-5 border-b-2 border-wownero"></div>}
              </button>
            ))}
            
            <div className="bg-yellow-900/10 border border-yellow-700/20 p-3 rounded-lg mt-4 flex gap-3">
               <Smartphone className="w-5 h-5 text-yellow-500 shrink-0" />
               <p className="text-xs text-yellow-200/70">
                 Note: Ensure your mobile wallet app is installed. This will simulate a WalletConnect session.
               </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;