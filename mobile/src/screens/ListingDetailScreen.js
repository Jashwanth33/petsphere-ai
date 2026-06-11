import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../services/api';

export default function ListingDetailScreen({ route }) {
  const { id } = route.params;
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/marketplace/${id}`).then(r => { setListing(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#4F46E5" /></View>;
  if (!listing) return <View style={styles.center}><Text>Listing not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.imageBox}><Text style={{ fontSize: 64 }}>🐾</Text></View>
      <View style={styles.content}>
        <Text style={styles.title}>{listing.title}</Text>
        <Text style={styles.price}>{listing.price > 0 ? `$${listing.price}` : 'Free Adoption'}</Text>
        <View style={styles.badgeRow}>
          {listing.is_vaccinated && <View style={styles.badge}><Text style={styles.badgeText}>Vaccinated</Text></View>}
          {listing.is_verified && <View style={[styles.badge, styles.badgePrimary]}><Text style={[styles.badgeText, { color: '#fff' }]}>Verified</Text></View>}
        </View>

        <View style={styles.detailsGrid}>
          {[
            ['Species', listing.species],
            ['Breed', listing.breed],
            ['Gender', listing.gender],
            ['Age', listing.age_months ? `${listing.age_months} mo` : 'Unknown'],
            ['Location', listing.location],
          ].map(([label, value]) => (
            <View key={label} style={styles.detailItem}>
              <Text style={styles.detailLabel}>{label}</Text>
              <Text style={styles.detailValue}>{value || 'N/A'}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sellerCard}>
          <Text style={styles.sectionTitle}>Seller</Text>
          <Text style={styles.sellerName}>{listing.seller_name} {listing.seller_last_name}</Text>
          {listing.seller_rating > 0 && <Text style={styles.rating}>★ {parseFloat(listing.seller_rating).toFixed(1)}</Text>}
          {listing.business_name && <Text style={styles.business}>{listing.business_name}</Text>}
        </View>

        <TouchableOpacity style={styles.contactBtn}>
          <Text style={styles.contactBtnText}>Contact Seller</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageBox: { height: 280, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  price: { fontSize: 28, fontWeight: '800', color: '#4F46E5', marginBottom: 12 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 50, backgroundColor: 'rgba(16,185,129,0.1)' },
  badgePrimary: { backgroundColor: '#4F46E5' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#10B981' },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  detailItem: { width: '48%', backgroundColor: '#fff', padding: 14, borderRadius: 10 },
  detailLabel: { fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: '600' },
  sellerCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  sellerName: { fontSize: 16, fontWeight: '600' },
  rating: { color: '#F59E0B', marginTop: 4 },
  business: { color: '#6B7280', fontSize: 13 },
  contactBtn: { backgroundColor: '#4F46E5', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 40 },
  contactBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
