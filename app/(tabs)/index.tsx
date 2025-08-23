import { SegmentedControl } from '@/components/SegmentedControl'; // We will create this component
import type { ApiMeta, Color, Currency, DisplayStock, StockDetails } from '@/types';
import { formatNumber } from '@/utils/format'; // Import our new smart formatter
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';


export default function MarketScreen() {
  const [stocks, setStocks] = useState<DisplayStock[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('USD');

  const fetchStocks = useCallback(async (currency: Currency) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_BASE_URL}/stocks?currency=${currency}`);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const { meta, data }: { meta: ApiMeta; data: StockDetails[] } = await response.json();
      console.log( { meta, data })
      setMeta(meta);

      const enhancedData = data.map((stock) => {
        const change = stock.closingPrice - stock.priceYesterday;
        const percentChange = stock.priceYesterday === 0 ? 0 : (change / stock.priceYesterday) * 100;
        const color: Color = change > 0 ? 'green' : change < 0 ? 'red' : 'gray';
        
        // Calculate the closing price in the alternate currency
        const closingPriceAlternate = currency === 'USD' 
          ? stock.closingPrice * meta.exchangeRate 
          : stock.closingPrice / meta.exchangeRate;

        return { ...stock, change, percentChange, color, closingPriceAlternate };
      });

      setStocks(enhancedData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStocks(selectedCurrency);
  }, [selectedCurrency, fetchStocks]);

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.title}>Tehran Stock Exchange</Text>
      <SegmentedControl
        options={['USD', 'IRR']}
        value={selectedCurrency}
        onChange={(val: Currency) => ( setSelectedCurrency(val))}
      />
    </View>
  );


  if (error) {
    return <Text style={[styles.centered, styles.errorText]}>Error: {error}</Text>;
  }

return (
  <SafeAreaView style={styles.container}>
      <FlatList
        data={stocks}
        keyExtractor={(item) => item.symbolId}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={() => loading ? <ActivityIndicator size="large" color="#fff" /> : null}
        renderItem={({ item }) => (
  <Link href={`/stock/${item.symbolId}?currency=${selectedCurrency}`} asChild>
      <Pressable>
        <View style={styles.itemContainer}>
          <View style={styles.leftColumn}>
            <Text style={styles.symbolText}>{item.symbolEn}</Text>
            <Text style={styles.nameText} numberOfLines={1}>{item.nameEn}</Text>
          </View>
          <View style={styles.rightColumn}>
            <Text style={styles.priceText}>
              {selectedCurrency === 'USD' ? '$' : ''}
              {formatNumber(item.closingPrice, selectedCurrency)}
              {selectedCurrency === 'IRR' ? ' ریال' : ''}
            </Text>
            <Text style={styles.priceAlternateText}>
              ({selectedCurrency === 'IRR' ? '$' : ''}
              {formatNumber(item.closingPriceAlternate, selectedCurrency === 'IRR' ? 'USD' : 'IRR')}
              {selectedCurrency === 'USD' ? ' IRR' : ''})
            </Text>
          </View>
        </View>
      </Pressable>
    </Link>
        )}
      />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Use a dark theme for a professional finance look
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  leftColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  rightColumn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  nameText: {
    fontSize: 14,
    color: '#888',
    maxWidth: '90%',
  },
  priceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  changeContainer: {
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 4,
    minWidth: 120, // Ensure containers have a similar width
    alignItems: 'center',
  },
  changeText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
    priceIrrText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
    priceAlternateText: { fontSize: 12, color: '#888', textAlign: 'right' },
  headerContainer: { padding: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
});