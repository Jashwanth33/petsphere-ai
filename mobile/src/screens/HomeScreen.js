import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ScrollView, ActivityIndicator } from 'react-native';
import api from '../services/api';

export default function HomeScreen({ navigation }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/marketplace?limit=6').then(r => { setListings(r.data.listings || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const features = [
    { icon: '🐾', title: 'Marketplace', desc: 'Buy & sell pets', screen: 'Marketplace' },
    { icon: '🛒', title: 'Pet Shop', desc: 'Food & accessories', screen: 'Shop' },
    { icon: '🤖', title: 'AI Health', desc: 'Symptom checker', screen: 'AI' },
    { icon: '💬', title: 'Community', desc: 'Share & connect', screen: 'Community' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Welcome to PetSphere</Text>
        <Text style={styles.heroSubtitle}>The AI-Powered Pet Ecosystem</Text>
      </View>

      <View style={styles.featuresRow}>
        {features.map((f, i) => (
          <TouchableOpacity key={i} style={styles.featureCard} onPress={() => navigation.navigate(f.screen)}>
            <Text style={styles.featureIcon}>{f.icon}</Text>
            <Text style={styles.featureTitle}>{f.title}</Text>
            <Text style={styles.featureDesc}>{f.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Featured Pets</Text>
      {loading ? <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 20 }} /> : (
        <FlatList
          data={listings}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.petCard} onPress={() => navigation.navigate('ListingDetail', { id: item.id })}>
              <View style={styles.petImage}>
                <Text style={{ fontSize: 32 }}>🐾</Text>
              </View>
              <Text style={styles.petName} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.petBreed}>{item.breed}</Text>
              <Text style={styles.petPrice}>{item.price > 0 ? `$${item.price}` : 'Free'}</Text>
            </TouchableOpacity>
          )}
        />
      )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  hero: { backgroundColor: '#4F46E5', padding: 32, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff' },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  featuresRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', padding: 16, marginTop: -20 },
  featureCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, width: '47%', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2, alignItems: 'center' },
  featureIcon: { fontSize: 32, marginBottom: 8 },
  featureTitle: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  featureDesc: { fontSize: 12, color: '#6B7280' },
  sectionTitle: { fontSize: 20, fontWeight: '700', paddingHorizontal: 16, marginTop: 16, marginBottom: 12 },
  petCard: { backgroundColor: '#fff', borderRadius: 16, padding: 12, marginRight: 12, width: 160, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  petImage: { height: 120, backgroundColor: '#EEF2FF', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  petName: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  petBreed: { fontSize: 12, color: '#6B7280' },
  petPrice: { fontSize: 16, fontWeight: '700', color: '#4F46E5', marginTop: 6 },
});
