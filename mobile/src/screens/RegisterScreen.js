import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { AuthContext } from '../../App';
import api from '../services/api';

export default function RegisterScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', role: 'buyer', location: '' });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.firstName || !form.lastName) return Alert.alert('Error', 'Please fill required fields');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      await login(data.user, data.token);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Join the PetSphere community</Text>
      <View style={styles.form}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>First Name *</Text>
            <TextInput style={styles.input} value={form.firstName} onChangeText={v => setForm({ ...form, firstName: v })} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Last Name *</Text>
            <TextInput style={styles.input} value={form.lastName} onChangeText={v => setForm({ ...form, lastName: v })} />
          </View>
        </View>
        <Text style={styles.label}>Email *</Text>
        <TextInput style={styles.input} value={form.email} onChangeText={v => setForm({ ...form, email: v })} keyboardType="email-address" autoCapitalize="none" />
        <Text style={styles.label}>Password *</Text>
        <TextInput style={styles.input} value={form.password} onChangeText={v => setForm({ ...form, password: v })} secureTextEntry />
        <Text style={styles.label}>Role</Text>
        <View style={styles.roleRow}>
          {['buyer', 'seller', 'breeder', 'vet'].map(r => (
            <TouchableOpacity key={r} style={[styles.roleChip, form.role === r && styles.roleChipActive]} onPress={() => setForm({ ...form, role: r })}>
              <Text style={[styles.roleText, form.role === r && styles.roleTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>Location</Text>
        <TextInput style={styles.input} value={form.location} onChangeText={v => setForm({ ...form, location: v })} placeholder="City, State" />
        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Sign In</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F9FAFB', padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#6B7280', textAlign: 'center', marginBottom: 24 },
  form: { backgroundColor: '#fff', borderRadius: 16, padding: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  row: { flexDirection: 'row', gap: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10, padding: 14, fontSize: 15, backgroundColor: '#FAFAFA' },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  roleChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 50, backgroundColor: '#F3F4F6' },
  roleChipActive: { backgroundColor: '#4F46E5' },
  roleText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  roleTextActive: { color: '#fff', fontWeight: '600' },
  button: { backgroundColor: '#4F46E5', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  link: { textAlign: 'center', marginTop: 24, color: '#6B7280', fontSize: 14 },
  linkBold: { color: '#4F46E5', fontWeight: '600' },
});
