import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { AuthContext } from '../../App';

export default function ProfileScreen() {
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.firstName?.[0] || '?'}</Text>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badge}><Text style={styles.badgeText}>{user?.role}</Text></View>
      </View>

      <View style={styles.menuSection}>
        {[
          { icon: '🐾', label: 'My Pets', desc: 'Manage your pet profiles' },
          { icon: '❤️', label: 'Health Records', desc: 'Vaccinations & medical history' },
          { icon: '🌳', label: 'Family Tree', desc: 'Pet lineage tracking' },
          { icon: '🛒', label: 'My Orders', desc: 'Track your purchases' },
          { icon: '⚙️', label: 'Settings', desc: 'Account preferences' },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={styles.menuItem}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>PetSphere v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { alignItems: 'center', paddingVertical: 32, backgroundColor: '#fff', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 50, backgroundColor: '#4F46E5', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700' },
  email: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  badge: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 50, backgroundColor: 'rgba(79,70,229,0.1)' },
  badgeText: { color: '#4F46E5', fontWeight: '600', fontSize: 13, textTransform: 'capitalize' },
  menuSection: { backgroundColor: '#fff', borderRadius: 14, marginHorizontal: 16, marginBottom: 16, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuIcon: { fontSize: 22 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuDesc: { fontSize: 12, color: '#9CA3AF', marginTop: 1 },
  menuArrow: { fontSize: 22, color: '#D1D5DB' },
  logoutBtn: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 16 },
  logoutText: { color: '#EF4444', fontWeight: '600', fontSize: 16 },
  version: { textAlign: 'center', color: '#D1D5DB', fontSize: 12, marginBottom: 40 },
});
