// src/screens/ProfileCompletionScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface ProfileCompletionScreenProps {
  onBack?: () => void;
  onSuccess: () => void;
}

export default function ProfileCompletionScreen({
  onBack,
  onSuccess,
}: ProfileCompletionScreenProps) {
  const { user, updateProfile, loading, error: authError } = useAuth();

  const [phone, setPhone] = useState(user?.phone || '');
  const [faydaFin, setFaydaFin] = useState(user?.fayda_fin || '');
  const [idFrontUrl, setIdFrontUrl] = useState<string | null>(user?.id_front || null);
  const [idBackUrl, setIdBackUrl] = useState<string | null>(user?.id_back || null);
  const [cbeBankAccount, setCbeBankAccount] = useState(user?.cbe_bank_account || '');
  const [telebirrPhone, setTelebirrPhone] = useState(user?.telebirr_phone || (user?.phone || ''));
  const [cbeBirrPhone, setCbeBirrPhone] = useState(user?.cbe_birr_phone || (user?.phone || ''));
  const [isChecked, setIsChecked] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<'front' | 'back' | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id_front) setIdFrontUrl(user.id_front);
    if (user?.id_back) setIdBackUrl(user.id_back);
  }, [user]);

  const handleTelebirrChange = (value: string) => {
    setTelebirrPhone(value);
    setCbeBirrPhone(value);
  };

  // ---- ID picker (golden, no crop) ----
 const pickIDDocument = async (side: 'front' | 'back') => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission required', 'Camera roll access needed.');
    return;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 0.7,
  });
  if (!result.canceled && result.assets[0].uri) {
    setUploading(side);
    try {
      const formData = new FormData();
      const uriParts = result.assets[0].uri.split('.');
      const ext = uriParts[uriParts.length - 1];
      formData.append('id_document', {
        uri: result.assets[0].uri,
        name: `id_${side}.${ext}`,
        type: `image/${ext}`,
      } as any);
      formData.append('side', side);
      const response = await api.uploadIDDocument(formData);
      if (side === 'front') {
        setIdFrontUrl(response.id_front);
      } else {
        setIdBackUrl(response.id_back);
      }
      setSuccessMsg('ID uploaded');
    } catch (err) {
      Alert.alert('Upload Error', 'Failed to upload ID.');
    } finally {
      setUploading(null);
    }
  }
};

  // ---- Camera (optional, golden logic) ----
  const takePhoto = async (side: 'front' | 'back') => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera access is needed.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0].uri) {
      setUploading(side);
      setTimeout(() => {
        if (side === 'front') setIdFrontUrl(result.assets[0].uri);
        else setIdBackUrl(result.assets[0].uri);
        setUploading(null);
      }, 800);
    }
  };

  // ---- Handle submit (unchanged) ----
  const handleSubmit = async () => {
    setLocalError(null);

    if (!phone) { setLocalError('Phone number is required.'); return; }
    if (!faydaFin) { setLocalError('Fayda FIN is required.'); return; }
    if (!idFrontUrl || !idBackUrl) {
      setLocalError('Please upload both Front and Back photos of your ID or driving license.');
      return;
    }
    if (!cbeBankAccount) { setLocalError('CBE Bank Account is required.'); return; }
    if (!telebirrPhone) { setLocalError('Telebirr phone is required.'); return; }
    if (!cbeBirrPhone) { setLocalError('CBE Birr phone is required.'); return; }
    if (!isChecked || !termsChecked) {
      setLocalError('Please confirm accuracy and agree to the Terms & Conditions.');
      return;
    }

    const success = await updateProfile({
      phone,
      fayda_fin: faydaFin,
      id_front: idFrontUrl,
      id_back: idBackUrl,
      cbe_bank_account: cbeBankAccount,
      telebirr_phone: telebirrPhone,
      cbe_birr_phone: cbeBirrPhone,
      is_profile_complete: true,
    });

    if (success) onSuccess();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Feather name="arrow-left" size={20} color="#1F2937" />
          </TouchableOpacity>
        ) : <View style={{ width: 32 }} />}
        <Text style={styles.headerTitle}>Verify Resident Profile</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <Feather name="alert-triangle" size={16} color="#D97706" />
          <Text style={styles.warningText}>Identity Verification Required</Text>
          <Text style={styles.warningSub}>
            To host, buy, or lease listing assets under Ethiopian digital registry regulations, please complete your resident credentials.
          </Text>
        </View>

        {(localError || authError) && (
          <View style={styles.errorBox}>
            <Feather name="alert-circle" size={14} color="#E11D48" />
            <Text style={styles.errorText}>⚠️ {localError || authError}</Text>
          </View>
        )}

        <View style={styles.formCard}>
          {/* Phone */}
          <Text style={styles.label}>PHONE NUMBER</Text>
          <TextInput
            style={styles.input}
            placeholder="+251 911 234 567"
            placeholderTextColor="#9CA3AF"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {/* Fayda FIN */}
          <Text style={styles.label}>FAYDA IDENTITY NUMBER (FIN)</Text>
          <TextInput
            style={styles.input}
            placeholder="123456789012"
            placeholderTextColor="#9CA3AF"
            value={faydaFin}
            onChangeText={setFaydaFin}
          />

          {/* ID Upload Section - Matches the photo */}
          <Text style={styles.label}>UPLOAD YOUR ID OR DRIVING LISCENCE *</Text>
          <View style={styles.idRow}>
            <View style={styles.idColumn}>
              <Text style={styles.idSideLabel}>FRONT SIDE</Text>
              {idFrontUrl ? (
                <View style={styles.idReadyBox}>
                  <Image source={{ uri: idFrontUrl }} style={styles.idThumb} />
                  <View style={styles.idStatusBadge}>
                    <Text style={styles.idStatusText}>READY</Text>
                  </View>
                  <TouchableOpacity style={styles.idRemove} onPress={() => setIdFrontUrl(null)}>
                    <Feather name="x" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.idPicker} onPress={() => pickIDDocument('front')} disabled={uploading === 'front'}>
                  {uploading === 'front' ? <ActivityIndicator size="small" color="#B59A7A" /> : <Text style={styles.idPickerText}>ID Front</Text>}
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.idColumn}>
              <Text style={styles.idSideLabel}>BACK SIDE</Text>
              {idBackUrl ? (
                <View style={styles.idReadyBox}>
                  <Image source={{ uri: idBackUrl }} style={styles.idThumb} />
                  <View style={styles.idStatusBadge}>
                    <Text style={styles.idStatusText}>READY</Text>
                  </View>
                  <TouchableOpacity style={styles.idRemove} onPress={() => setIdBackUrl(null)}>
                    <Feather name="x" size={14} color="#fff" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.idPicker} onPress={() => pickIDDocument('back')} disabled={uploading === 'back'}>
                  {uploading === 'back' ? <ActivityIndicator size="small" color="#B59A7A" /> : <Text style={styles.idPickerText}>ID Back</Text>}
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* CBE Bank */}
          <Text style={styles.label}>COMMERCIAL BANK OF ETHIOPIA (CBE) BANK ACCOUNT</Text>
          <TextInput
            style={styles.input}
            placeholder="CBE-1000-12345"
            placeholderTextColor="#9CA3AF"
            value={cbeBankAccount}
            onChangeText={setCbeBankAccount}
          />

          {/* Telebirr */}
          <Text style={styles.label}>TELEBIRR REGISTERED PHONE NUMBER</Text>
          <TextInput
            style={styles.input}
            placeholder="+251 912 345 678"
            placeholderTextColor="#9CA3AF"
            value={telebirrPhone}
            onChangeText={handleTelebirrChange}
            keyboardType="phone-pad"
          />

          {/* CBE Birr */}
          <Text style={styles.label}>CBE BIRR PHONE NUMBER (Same as Telebirr)</Text>
          <View style={styles.cbeBirrRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="+251 912 345 678"
              placeholderTextColor="#9CA3AF"
              value={cbeBirrPhone}
              onChangeText={setCbeBirrPhone}
              keyboardType="phone-pad"
            />
            <TouchableOpacity style={styles.sameAsButton} onPress={() => setCbeBirrPhone(telebirrPhone)}>
              {/* <Text style={styles.sameAsButtonText}>Same as Telebirr</Text> */}
            </TouchableOpacity>
          </View>
        </View>

        {/* Checkboxes */}
        <View style={styles.checkboxSection}>
          <TouchableOpacity style={styles.checkboxRow} onPress={() => setTermsChecked(!termsChecked)}>
            <View style={[styles.checkbox, termsChecked && styles.checkboxChecked]}>
              {termsChecked && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text style={styles.checkboxLabel}>
              I agree to the Terms & Conditions (including the 3-day refund policy). *
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setIsChecked(!isChecked)}>
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
              {isChecked && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text style={styles.checkboxLabel}>
              I confirm that my profile information is accurate and up-to-date. *
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
          <Feather name="shield" size={16} color="#FFFFFF" />
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting Verification...' : 'Verify & Submit Profile KYC →'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// STYLES 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF9F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: { padding: 8 },
  headerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollContent: { padding: 16, paddingBottom: 40 },
  warningBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FCD34D',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  warningText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#B45309',
    marginTop: 4,
    marginBottom: 2,
  },
  warningSub: {
    fontSize: 10,
    color: '#78350F',
    lineHeight: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E11D48',
    marginLeft: 8,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 12,
  },
  // ---- ID upload ----
  idRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  idColumn: {
    flex: 1,
  },
  idSideLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  idPicker: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#B59A7A',
    borderRadius: 8,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idPickerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#B59A7A',
  },
  idReadyBox: {
    position: 'relative',
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  idThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  idStatusBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  idStatusText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  idRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
  // ---- CBE Birr row ----
  cbeBirrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sameAsButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#FDEBD0',
    borderRadius: 6,
  },
  sameAsButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#B59A7A',
  },
  // ---- Checkboxes ----
  checkboxSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginRight: 10,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#B59A7A',
    borderColor: '#B59A7A',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: 18,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B59A7A',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});