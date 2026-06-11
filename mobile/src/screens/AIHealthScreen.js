import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import api from '../services/api';

export default function AIHealthScreen() {
  const [species, setSpecies] = useState('dog');
  const [symptom, setSymptom] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const symptoms = ['vomiting', 'not eating', 'fever', 'skin infection', 'diarrhea', 'coughing'];

  const handleCheck = async (s) => {
    const selectedSymptom = s || symptom;
    if (!selectedSymptom) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/health-assistant', { species, symptom: selectedSymptom });
      setResult(data);
    } catch {}
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>AI Health Assistant</Text>
      <Text style={styles.subtitle}>Get instant health guidance for your pet</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Pet Species</Text>
        <View style={styles.row}>
          {['dog', 'cat'].map(s => (
            <TouchableOpacity key={s} style={[styles.chip, species === s && styles.chipActive]} onPress={() => setSpecies(s)}>
              <Text style={[styles.chipText, species === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Common Symptoms</Text>
        <View style={styles.row}>
          {symptoms.map(s => (
            <TouchableOpacity key={s} style={[styles.chip, symptom === s && styles.chipActive]} onPress={() => { setSymptom(s); handleCheck(s); }}>
              <Text style={[styles.chipText, symptom === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Or type a symptom</Text>
        <View style={styles.searchRow}>
          <TextInput style={styles.searchInput} value={symptom} onChangeText={setSymptom} placeholder="Enter symptom..." />
          <TouchableOpacity style={styles.searchBtn} onPress={() => handleCheck()}>
            <Text style={styles.searchBtnText}>{loading ? '...' : 'Check'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 20 }} />}

      {result && (
        <View style={styles.resultCard}>
          <View style={[styles.urgencyBadge, result.urgencyLevel === 'high' ? styles.urgencyHigh : result.urgencyLevel === 'medium' ? styles.urgencyMed : styles.urgencyLow]}>
            <Text style={styles.urgencyText}>Urgency: {result.urgencyLevel?.toUpperCase()}</Text>
          </View>
          <Text style={styles.resultSection}>Possible Causes</Text>
          {result.possibleCauses?.map((c, i) => (
            <Text key={i} style={styles.causeItem}>• {c}</Text>
          ))}
          <Text style={styles.resultSection}>Advice</Text>
          <Text style={styles.advice}>{result.advice}</Text>
          <Text style={styles.recommendation}>{result.recommendation}</Text>
        </View>
      )}

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>⚠️ This AI provides general information only. Always consult a veterinarian for accurate diagnosis.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  title: { fontSize: 24, fontWeight: '800', padding: 16, paddingBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', paddingHorizontal: 16, marginBottom: 16 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 50, backgroundColor: '#F3F4F6' },
  chipActive: { backgroundColor: '#4F46E5' },
  chipText: { fontSize: 13, color: '#6B7280', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchInput: { flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10, padding: 12, fontSize: 14 },
  searchBtn: { backgroundColor: '#4F46E5', borderRadius: 10, paddingHorizontal: 20, justifyContent: 'center' },
  searchBtnText: { color: '#fff', fontWeight: '600' },
  resultCard: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 16, padding: 20, marginBottom: 16 },
  urgencyBadge: { padding: 10, borderRadius: 10, marginBottom: 12 },
  urgencyHigh: { backgroundColor: 'rgba(239,68,68,0.1)' },
  urgencyMed: { backgroundColor: 'rgba(245,158,11,0.1)' },
  urgencyLow: { backgroundColor: 'rgba(16,185,129,0.1)' },
  urgencyText: { fontWeight: '700', fontSize: 14 },
  resultSection: { fontSize: 16, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  causeItem: { fontSize: 14, color: '#374151', paddingVertical: 3 },
  advice: { fontSize: 14, color: '#374151', lineHeight: 22 },
  recommendation: { fontSize: 14, fontWeight: '600', color: '#4F46E5', marginTop: 12 },
  disclaimer: { marginHorizontal: 16, marginBottom: 40, padding: 14, backgroundColor: 'rgba(245,158,11,0.08)', borderRadius: 10 },
  disclaimerText: { fontSize: 12, color: '#6B7280', lineHeight: 18 },
});
