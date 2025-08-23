// app/stock/[symbolId].tsx

import type { ApiMeta, Currency, StockDetails } from '@/types';
import { formatNumber } from '@/utils/format';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
const KeyMetric = ({ label, value }: { label: string; value: string | number }) => (
  <View style={styles.metricBox}>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value}</Text>
  </View>
);

// New Component: Day Range Chart
const DayRangeChart = ({ min, max, current }: { min: number; max: number; current: number }) => {
  const range = max - min;
  if (range === 0) return null; // Avoid division by zero
  const position = ((current - min) / range) * 100;

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartLabels}>
        <Text style={styles.chartLabelText}>{min.toFixed(2)}</Text>
        <Text style={styles.chartLabelText}>Day Range</Text>
        <Text style={styles.chartLabelText}>{max.toFixed(2)}</Text>
      </View>
      <View style={styles.chartBar}>
        <View style={[styles.chartIndicator, { left: `${position}%` }]} />
      </View>
    </View>
  );
};
// Reusable component for displaying a single statistic
const StatRow = ({ label, value }: { label: string; value: string | number }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

export default function StockDetailScreen() {
  const { symbolId, currency = 'USD' } = useLocalSearchParams<{ symbolId: string, currency: Currency }>();
  const [stock, setStock] = useState<StockDetails | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!symbolId) return;
    const fetchStockDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/stocks/${symbolId}?currency=${currency}`);
        if (!response.ok) throw new Error(`Symbol not found or network error (${response.status})`);
        
        const { meta, data }: { meta: ApiMeta; data: StockDetails[] } = await response.json();
        
        if (data.length > 0) {
          setStock(data[0]!);
          setMeta(meta);
        } else {
          throw new Error('Symbol data not found in API response.');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchStockDetail();
  }, [symbolId]);

  if (!stock || !meta) return <ActivityIndicator />;
  const prefix = meta.baseCurrency === 'USD' ? '$' : '';
  const suffix = meta.baseCurrency === 'IRR' ? ' ریال' : '';

  if (error || !stock) {
    return <Text style={[styles.container, styles.errorText]}>Error: {error || 'Stock not found'}</Text>;
  }
  // Calculate change and color for the header

  const change = stock.closingPrice - stock.priceYesterday;
  const irrPrice = meta.exchangeRate ? stock.closingPrice * meta.exchangeRate : null;
    const percentChange = stock.priceYesterday === 0 ? 0 : (change / stock.priceYesterday) * 100;
  const color = change > 0 ? '#10b981' : change < 0 ? '#ef4444' : '#888';

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: stock.symbolEn }} />

      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerSymbol}>{stock.symbolEn}</Text>
        <Text style={styles.headerName}>{stock.nameEn}</Text>
         <Text style={styles.headerPrice}>
          {prefix}{formatNumber(stock.closingPrice, meta.baseCurrency)}{suffix}
        </Text>
        <Text style={[styles.headerChange, { color }]}>
          {change >= 0 ? '+' : ''}{formatNumber(change, meta.baseCurrency)} ({percentChange.toFixed(2)}%)
        </Text>
         <Text style={styles.headerPrice}>${stock.closingPrice.toFixed(4)}</Text>
      {irrPrice && <Text style={styles.headerSubPrice}>{formatNumber(irrPrice, 'IRR')} IRR</Text>}
      </View>

      <DayRangeChart 
        min={stock.priceMin} 
        max={stock.priceMax} 
        current={stock.closingPrice} 
      />

          <View style={styles.section}>
        <Text style={styles.sectionTitle}>Key Metrics</Text>
        <View style={styles.metricsGrid}>
          <KeyMetric label="Market Cap" value={`${prefix}${formatNumber(stock.marketValue, meta.baseCurrency)}`} />
          <KeyMetric label="Volume" value={formatNumber(stock.volume, meta.baseCurrency)} />
          <KeyMetric label="P/E Ratio" value={stock.pe > 0 ? stock.pe.toFixed(2) : 'N/A'} />
          <KeyMetric label="Prev. Close" value={`${prefix}${formatNumber(stock.priceYesterday,meta.baseCurrency )}`} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: '#000' },
  section: { marginVertical: 12, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  // ... (header styles) ...
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    width: '48%', // Two columns with a small gap
    marginBottom: 12,
  },
  metricLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 4,
  },
  metricValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  chartContainer: {
    marginTop: 16,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  chartLabelText: {
    color: '#888',
    fontSize: 12,
  },
  chartBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  chartIndicator: {
    position: 'absolute',
    width: 2,
    height: 12,
    backgroundColor: '#fff',
    borderRadius: 1,
    top: -2,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    marginBottom: 24,
  },
  headerSymbol: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerName: {
    fontSize: 16,
    color: '#888',
    marginBottom: 16,
  },
  headerPrice: {
    fontSize: 48,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerChange: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statsContainer: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  statLabel: {
    fontSize: 16,
    color: '#888',
  },
  statValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
    headerSubPrice: {
    fontSize: 16,
    color: '#888',
    fontWeight: 'bold',
  },

  
});