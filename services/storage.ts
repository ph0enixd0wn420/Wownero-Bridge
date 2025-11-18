import { User, Transaction } from '../types';

const USERS_KEY = 'wownero_users';
const SESSION_KEY = 'wownero_session';
const TRANSACTIONS_KEY = 'wownero_transactions';

// Simulating a secure hash for demo purposes
const hashPassword = async (password: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const authService = {
  async signUp(name: string, email: string, password: string): Promise<User> {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    
    if (users.find((u: any) => u.email === email)) {
      throw new Error('User already exists');
    }

    const passwordHash = await hashPassword(password);
    
    const newUser = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash, // storing hash, not plain text
      createdAt: Date.now(),
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto login
    const { passwordHash: _, ...userWithoutPass } = newUser;
    localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPass));
    return userWithoutPass;
  },

  async login(email: string, password: string): Promise<User> {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const passwordHash = await hashPassword(password);
    
    const user = users.find((u: any) => u.email === email && u.passwordHash === passwordHash);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const { passwordHash: _, ...userWithoutPass } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPass));
    return userWithoutPass;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser(): User | null {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }
};

export const dbService = {
  addTransaction(transaction: Omit<Transaction, 'id' | 'timestamp'>): Transaction {
    const transactions = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    
    const newTx: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    transactions.unshift(newTx); // Add to beginning
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    return newTx;
  },

  getUserTransactions(userId: string): Transaction[] {
    const transactions = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    return transactions.filter((tx: Transaction) => tx.userId === userId);
  }
};