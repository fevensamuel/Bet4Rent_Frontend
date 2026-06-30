// src/screens/RefundRequestScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function RefundRequestScreen({ navigation, route }: any) {
  const { user } = useAuth();
  const { bookingId, purchaseId, item } = route?.params || {};

  const [description, setDescription] = useState('');
  const [misleadingPhotos, setMisleadingPhotos] = useState<string[]>([]);
  const [realityPhotos, setRealityPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pickImage = async (type: 'misleading' | 'reality') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], // ✅ fixed deprecation
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0].uri) {
      if (type === 'misleading') {
        setMisleadingPhotos([...misleadingPhotos, result.assets[0].uri]);
      } else {
        setRealityPhotos([...realityPhotos, result.assets[0].uri]);
      }
      setErrorMsg(null);
    }
  };

  const handleRemovePhoto = (index: number, type: 'misleading' | 'reality') => {
    if (type === 'misleading') {
      setMisleadingPhotos(misleadingPhotos.filter((_, i) => i !== index));
    } else {
      setRealityPhotos(realityPhotos.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      setErrorMsg('Please provide a detailed description explaining the discrepancy.');
      return;
    }
    if (misleadingPhotos.length < 2) {
      setErrorMsg('Please upload at least 2 misleading photos (advertised state).');
      return;
    }
    if (realityPhotos.length < 2) {
      setErrorMsg('Please upload at least 2 reality photos (actual state).');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);

      // Build FormData
      const formData = new FormData();
      if (bookingId) formData.append('booking_id', bookingId);
      if (purchaseId) formData.append('purchase_id', purchaseId);
      formData.append('description', description);

      // Append photos
      misleadingPhotos.forEach((uri) => {
        formData.append('misleading_photos', { uri, name: 'misleading.jpg', type: 'image/jpeg' } as any);
      });
      realityPhotos.forEach((uri) => {
        formData.append('reality_photos', { uri, name: 'reality.jpg', type: 'image/jpeg' } as any);
      });

      await api.requestRefund(formData);
      setSubmittedStatus('Pending Admin Review');
      Alert.alert('✅ Success', 'Your refund request has been submitted.');
      navigation.goBack();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit refund request.');
    } finally {
      setSubmitting(false);
    }
  };

  // If submitted, show status
  if (submittedStatus) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={64} color="#B59A7A" />
          <Text style={styles.successTitle}>Dispute Submitted!</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>Status: {submittedStatus}</Text>
          </View>
          <Text style={styles.successDesc}>
            Your refund request and photographic evidence have been transmitted. Our Administrator is reviewing the discrepancy.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color="#1F2937" />
      </TouchableOpacity>

      <Text style={styles.title}>Request Refund</Text>
      <Text style={styles.subtitle}>3-Day Refund Policy – provide evidence</Text>

      {errorMsg && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={16} color="#E11D48" />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.label}>Detailed Description *</Text>
        <TextInput
          style={styles.textArea}
          multiline
          numberOfLines={4}
          placeholder="Explain what was misleading or misrepresented..."
          placeholderTextColor="#9CA3AF"
          value={description}
          onChangeText={setDescription}
        />
      </View>

      {/* Misleading Photos */}
      <View style={styles.card}>
        <Text style={styles.label}>Misleading Photos (Advertised) *</Text>
        <Text style={styles.helperText}>Upload at least 2 photos of what was advertised.</Text>
        <View style={styles.photoGrid}>
          {misleadingPhotos.map((uri, i) => (
            <View key={i} style={styles.photoItem}>
              <Image source={{ uri }} style={styles.photo} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => handleRemovePhoto(i, 'misleading')}>
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addPhotoBtn} onPress={() => pickImage('misleading')}>
            <Ionicons name="camera" size={24} color="#B59A7A" />
            <Text style={styles.addPhotoText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Reality Photos */}
      <View style={styles.card}>
        <Text style={styles.label}>Reality Photos (Actual State) *</Text>
        <Text style={styles.helperText}>Upload at least 2 photos of the actual state.</Text>
        <View style={styles.photoGrid}>
          {realityPhotos.map((uri, i) => (
            <View key={i} style={styles.photoItem}>
              <Image source={{ uri }} style={styles.photo} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => handleRemovePhoto(i, 'reality')}>
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addPhotoBtn} onPress={() => pickImage('reality')}>
            <Ionicons name="camera" size={24} color="#B59A7A" />
            <Text style={styles.addPhotoText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Dispute</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  content: { padding: 20, paddingBottom: 40 },
  backButton: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#6B7280', marginBottom: 20 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: { fontSize: 12, color: '#E11D48', marginLeft: 8, flex: 1 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  label: { fontSize: 14, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  textArea: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  helperText: { fontSize: 12, color: '#6B7280', marginBottom: 8 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoItem: { width: 80, height: 80, borderRadius: 8, overflow: 'hidden', position: 'relative' },
  photo: { width: '100%', height: '100%' },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#E11D48',
    borderRadius: 12,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBtn: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  addPhotoText: { fontSize: 10, color: '#6B7280', marginTop: 4 },
  submitButton: {
    backgroundColor: '#B59A7A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  successTitle: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', marginTop: 16 },
  successDesc: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#FEF3C7', borderRadius: 20, marginTop: 12 },
  statusBadgeText: { fontSize: 12, fontWeight: 'bold', color: '#D97706' },
});