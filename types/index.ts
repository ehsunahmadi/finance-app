// types/index.ts


export interface StockDetails {
  time: string;
  symbolEn: string;
  nameEn: string;
  symbolId: string;
  id: string;
  groupName: string;
  marketValue: number;
  eps: number;
  pe: number;
  priceMin: number;
  priceMax: number;
  priceYesterday: number;
  priceFirst: number;
  lastTradePrice: number;
  closingPrice: number;
  tradeCount: number;
  volume: number;
  value: number;
  lastTradeChange: number;
  lastTradePercent: number;
  closingPriceChange: number;
  closingPricePercent: number;
  buyIndividualCount: number;
  buyCorporateCount: number;
  sellIndividualCount: number;
  sellCorporateCount: number;
  buyIndividualVolume: number;
  buyCorporateVolume: number;
  sellIndividualVolume: number;
  sellCorporateVolume: number;
  orderBook: {
    buyRows: { count: number; volume: number; price: number }[];
    sellRows: { count: number; volume: number; price: number }[];
  };
}

// types/index.ts

export type Currency = 'USD' | 'IRR';

export interface ApiMeta {
  timestamp: string;
  baseCurrency: Currency;
  exchangeRate: number; // No longer nullable, we'll handle fallbacks client-side
  rateSource: 'live' | 'mock' | 'hardcoded';
}
export type Color = 'green' | 'red' | 'gray'
// Our enhanced type for display purposes
export interface DisplayStock extends StockDetails {
  change: number;
  percentChange: number;
  color: Color;
  closingPriceAlternate: number; // The price in the *other* currency for quick display
}