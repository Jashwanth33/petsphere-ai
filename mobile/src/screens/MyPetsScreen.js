import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { AuthContext } from '../../App';
import api from '../services/api';

export default function MyPetsScreen() {
  const { user } = useContext(AuthContext);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/pets', { params: { ownerId: user?.id } }).then(r => { setPets(r.data.pets || []); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#4F46E5" /></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Pets</Text>
      <FlatList
        data={pets}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.petCard}>
            <View style={styles.petAvatar}><Text style={{ fontSize: 28 }}>🐾</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.petName}>{item.name}</Text>
              <Text style={styles.petBreed}>{item.breed} • {item.species}</Text>
              <View style={styles.badgeRow}>
                {item.vaccination_status === 'fully_vaccinated' && <View style={styles.badge}><Text style={styles.badgeText}>Vaccinated</Text></View>}
                <View style={[styles.badge, styles.badgePrimary]}><Text style={[styles.badgeText, { color: '#fff' }]}>{item.health_status}</Text></View>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🐾</Text>
            <Text style={styles.emptyText}>No pets yet</Text>
            <Text style={styles.emptySub}>Add your first pet from the web app</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '800', padding: 16, paddingBottom: 8 },
  petCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, gap: 14, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  petAvatar: { width: 60, height: 60, borderRadius: 14, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  petName: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  petBreed: { fontSize: 13, color: '#6B7280', marginBottom: 6 },
  badgeRow: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 50, backgroundColor: 'rgba(16,185,129,0.1)' },
  badgePrimary: { backgroundColor: '#4F46E5' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#10B981' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  emptySub: { fontSize: 14, color: '#9CA3AF', marginTop: 4 },
});
