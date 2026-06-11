import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput } from 'react-native';
import api from '../services/api';

export default function MarketplaceScreen({ navigation }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [species, setSpecies] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = { limit: 20 };
    if (species) params.species = species;
    api.get('/marketplace', { params }).then(r => { setListings(r.data.listings || []); setLoading(false); }).catch(() => setLoading(false));
  }, [species]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pet Marketplace</Text>
      <View style={styles.filterRow}>
        {['', 'dog', 'cat', 'bird'].map(s => (
          <TouchableOpacity key={s} style={[styles.filterChip, species === s && styles.filterChipActive]} onPress={() => setSpecies(s)}>
            <Text style={[styles.filterText, species === s && styles.filterTextActive]}>{s || 'All'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={listings}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={{ padding: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ListingDetail', { id: item.id })}>
              <View style={styles.cardImage}><Text style={{ fontSize: 28 }}>🐾</Text></View>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.cardBreed}>{item.breed}</Text>
              <Text style={styles.cardPrice}>{item.price > 0 ? `$${item.price}` : 'Free'}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.empty}>No listings found</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  title: { fontSize: 24, fontWeight: '800', padding: 16, paddingBottom: 8 },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 50, backgroundColor: '#F3F4F6' },
  filterChipActive: { backgroundColor: '#4F46E5' },
  filterText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 10, margin: 6, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  cardImage: { height: 110, backgroundColor: '#EEF2FF', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  cardBreed: { fontSize: 11, color: '#6B7280' },
  cardPrice: { fontSize: 15, fontWeight: '700', color: '#4F46E5', marginTop: 4 },
  empty: { textAlign: 'center', color: '#9CA3AF', marginTop: 40, fontSize: 15 },
});
