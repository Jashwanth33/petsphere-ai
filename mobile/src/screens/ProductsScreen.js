import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../services/api';

export default function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = { limit: 20 };
    if (category) params.category = category;
    api.get('/products', { params }).then(r => { setProducts(r.data.products || []); setLoading(false); }).catch(() => setLoading(false));
  }, [category]);

  const categories = ['', 'food', 'accessories', 'clothing', 'toys', 'grooming'];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pet Shop</Text>
      <View style={styles.filterRow}>
        {categories.map(c => (
          <TouchableOpacity key={c} style={[styles.filterChip, category === c && styles.filterChipActive]} onPress={() => setCategory(c)}>
            <Text style={[styles.filterText, category === c && styles.filterTextActive]}>{c || 'All'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={products}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={{ padding: 8 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardImage}><Text style={{ fontSize: 28 }}>🛒</Text></View>
              <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.cardBrand}>{item.brand}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardPrice}>${item.price}</Text>
                {item.rating > 0 && <Text style={styles.rating}>★ {parseFloat(item.rating).toFixed(1)}</Text>}
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No products found</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  title: { fontSize: 24, fontWeight: '800', padding: 16, paddingBottom: 8 },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 50, backgroundColor: '#F3F4F6' },
  filterChipActive: { backgroundColor: '#4F46E5' },
  filterText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 10, margin: 6, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  cardImage: { height: 100, backgroundColor: '#EEF2FF', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  cardName: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  cardBrand: { fontSize: 11, color: '#6B7280' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  cardPrice: { fontSize: 16, fontWeight: '700', color: '#4F46E5' },
  rating: { fontSize: 12, color: '#F59E0B' },
  empty: { textAlign: 'center', color: '#9CA3AF', marginTop: 40, fontSize: 15 },
});
