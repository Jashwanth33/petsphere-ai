import React from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PrivacyPolicyScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Privacy Policy</Text>
      </View>
      <ScrollView style={styles.content}>
        <Text style={styles.lastUpdated}>Last updated: January 2026</Text>

        <Text style={styles.section}>1. Introduction</Text>
        <Text style={styles.paragraph}>PetSphere ("we", "our", "us") operates the PetSphere mobile application. This Privacy Policy explains how we collect, use, and protect your information.</Text>

        <Text style={styles.section}>2. Information We Collect</Text>
        <Text style={styles.bullet}>• Name, email, phone number</Text>
        <Text style={styles.bullet}>• Pet information (name, breed, photos)</Text>
        <Text style={styles.bullet}>• Location (city/pincode)</Text>
        <Text style={styles.bullet}>• KYC documents for seller verification</Text>
        <Text style={styles.bullet}>• Payment information (via Razorpay)</Text>

        <Text style={styles.section}>3. How We Use Your Data</Text>
        <Text style={styles.bullet}>• To provide marketplace services</Text>
        <Text style={styles.bullet}>• To process payments</Text>
        <Text style={styles.bullet}>• To connect you with veterinarians</Text>
        <Text style={styles.bullet}>• To improve our AI features</Text>

        <Text style={styles.section}>4. Data Sharing</Text>
        <Text style={styles.paragraph}>We share data only with: Razorpay (payments), veterinarians (consultations), and law enforcement when required by Indian law.</Text>

        <Text style={styles.section}>5. Your Rights</Text>
        <Text style={styles.bullet}>• Access your data</Text>
        <Text style={styles.bullet}>• Correct inaccurate information</Text>
        <Text style={styles.bullet}>• Delete your account</Text>
        <Text style={styles.bullet}>• Export your data</Text>

        <Text style={styles.section}>6. Contact Us</Text>
        <Text style={styles.paragraph}>Email: privacy@petsphere.in{'\n'}Address: PetSphere India Pvt Ltd, Koramangala, Bangalore 560034</Text>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 PetSphere India Pvt Ltd</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  backBtn: { color: '#4F46E5', fontSize: 16, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '800' },
  content: { padding: 20 },
  lastUpdated: { fontSize: 13, color: '#9CA3AF', marginBottom: 20 },
  section: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginTop: 20, marginBottom: 8 },
  paragraph: { fontSize: 14, lineHeight: 22, color: '#4B5563', marginBottom: 8 },
  bullet: { fontSize: 14, lineHeight: 24, color: '#4B5563', paddingLeft: 8 },
  footer: { marginTop: 40, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#E5E7EB', alignItems: 'center' },
  footerText: { fontSize: 12, color: '#9CA3AF' },
});
