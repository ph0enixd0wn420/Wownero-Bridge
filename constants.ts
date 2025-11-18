import { Token } from './types';

export const SUPPORTED_TOKENS: Token[] = [
  {
    symbol: 'ETH',
    name: 'Ethereum',
    iconUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=026',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD',
    iconUrl: 'https://cryptologos.cc/logos/tether-usdt-logo.png?v=026',
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    iconUrl: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png?v=026',
  },
  {
    symbol: 'SHIB',
    name: 'Shiba Inu',
    iconUrl: 'https://cryptologos.cc/logos/shiba-inu-shib-logo.png?v=026',
  },
  {
    symbol: 'PEPE',
    name: 'Pepe',
    iconUrl: 'https://cryptologos.cc/logos/pepe-pepe-logo.png?v=026',
  },
];

export const WOWNERO_TOKEN: Token = {
  symbol: 'WOW',
  name: 'Wownero',
  iconUrl: 'https://cryptologos.cc/logos/wownero-wow-logo.png?v=035', // Fallback or specific URL
};

export const WALLETS = [
  {
    id: 'CAKE',
    name: 'Cake Wallet',
    iconUrl: 'https://cakewallet.com/images/cake_logo.png',
    description: 'Open source crypto wallet'
  },
  {
    id: 'STACK',
    name: 'Stack Wallet',
    iconUrl: 'https://stackwallet.com/assets/img/stack-logo.png',
    description: 'Privacy-focused wallet'
  }
];

export const NONLOGS_URL = 'https://nonlogs.io';