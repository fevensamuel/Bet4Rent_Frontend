// src/screens/PostPropertyScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { commonStyles } from '../styles/common';
import { calculateCommission } from '../utils/commission';

const DISTRICTS = [
  { value: 'Addis Ababa', label: 'Addis Ababa (General/Central)' },
  { value: 'Bole', label: 'Bole, Addis Ababa' },
  { value: 'CMC', label: 'CMC, Addis Ababa' },
  { value: 'Kazanchis', label: 'Kazanchis, Addis Ababa' },
  { value: 'Old Airport', label: 'Old Airport, Addis Ababa' },
  { value: 'Mexico', label: 'Mexico, Addis Ababa' },
  { value: 'Ayat', label: 'Ayat, Addis Ababa' },
  { value: 'Summit', label: 'Summit, Addis Ababa' },
  { value: 'Lideta', label: 'Lideta, Addis Ababa' },
  { value: 'Sarbet', label: 'Sarbet, Addis Ababa' },
];

const CATEGORIES = ['Apartment', 'House', 'Villa', 'Studio'];

export default function PostPropertyScreen() {
  const navigation = useNavigation();
  const { user, updateProfile } = useAuth();
  const { isDarkMode } = useTheme();
  const isLandlord = user?.role === 'landlord';
  const [loading, setLoading] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  // ---- Form state ----
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerMonth, setPricePerMonth] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [bedrooms, setBedrooms] = useState<number | ''>(0);
  const [bathrooms, setBathrooms] = useState<number | ''>(0);
  const [kitchen, setKitchen] = useState<number | ''>(1);
  const [livingRoom, setLivingRoom] = useState<number | ''>(1);
  const [category, setCategory] = useState('Apartment');

  // ---- Images ----
  const [sectionImages, setSectionImages] = useState<Record<string, string[]>>({});
  const [uploading, setUploading] = useState(false);

  // ---- Checkboxes ----
  const [policyAgreed, setPolicyAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [confirmAccurate, setConfirmAccurate] = useState(false);

  // ---- Penalty calculation ----
  const calcPenalty = () => {
    const price = parseFloat(pricePerMonth) || 0;
    const comm = calculateCommission(price);
    const total = price + comm.commission;
    return total;
  };

  const getRequiredSections = () => {
    const list: { key: string; label: string; min: number; description: string }[] = [
      { key: 'overall', label: 'Overall property photos', min: 2, description: 'At least 2 overall photos of the place' },
    ];
    if (Number(kitchen) > 0) list.push({ key: 'kitchen', label: 'Kitchen', min: 1, description: 'At least 1 photo of the kitchen' });
    if (Number(livingRoom) > 0) list.push({ key: 'living_room', label: 'Living room', min: 1, description: 'At least 1 photo of the living room' });
    const beds = bedrooms === '' ? 0 : Number(bedrooms);
    for (let i = 1; i <= beds; i++) list.push({ key: `bedroom_${i}`, label: `Bedroom ${i}`, min: 1, description: `At least 1 photo of Bedroom ${i}` });
    const baths = bathrooms === '' ? 0 : Number(bathrooms);
    for (let i = 1; i <= baths; i++) list.push({ key: `bathroom_${i}`, label: `Bathroom ${i}`, min: 1, description: `At least 1 photo of Bathroom ${i}` });
    return list;
  };

  const pickImagesForSection = async (sectionKey: string) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      const uris = result.assets.map(a => a.uri);
      setSectionImages(prev => ({ ...prev, [sectionKey]: [...(prev[sectionKey] || []), ...uris] }));
    }
  };

  const removeSectionImage = (sectionKey: string, index: number) => {
    setSectionImages(prev => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] || []).filter((_, i) => i !== index),
    }));
  };

  // ---- Upgrade ----
  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      await updateProfile({ role: 'landlord' });
      Alert.alert('✅ Success', 'You are now a landlord!');
    } catch (err) {
      Alert.alert('Error', 'Failed to upgrade.');
    } finally {
      setUpgrading(false);
    }
  };

  // ---- Submit ----
  const handleSubmit = async () => {
    if (!title) { Alert.alert('Error', 'Title is required'); return; }
    if (!description) { Alert.alert('Error', 'Description is required'); return; }
    if (!pricePerMonth) { Alert.alert('Error', 'Price per Month is required'); return; }
    if (!city) { Alert.alert('Error', 'City is required'); return; }
    if (!address) { Alert.alert('Error', 'Address is required'); return; }

    const requiredSections = getRequiredSections();
    for (const sec of requiredSections) {
      const imgs = sectionImages[sec.key] || [];
      if (imgs.length < sec.min) {
        Alert.alert('Error', `Please select at least ${sec.min} images for "${sec.label}".`);
        return;
      }
    }

    if (!policyAgreed || !termsAgreed || !confirmAccurate) {
      Alert.alert('Error', 'Please confirm all terms and conditions.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price_per_month', String(pricePerMonth || 0));
      formData.append('city', city);
      formData.append('address', address);
      formData.append('google_maps_link', googleMapsLink || '');
      formData.append('bedrooms', String(bedrooms || 0));
      formData.append('bathrooms', String(bathrooms || 0));
      formData.append('kitchen', String(kitchen || 0));
      formData.append('living_room', String(livingRoom || 0));
      formData.append('category', category || 'Apartment');
      // Status will be 'pending' by default (simulate)
      const labels: string[] = [];
      requiredSections.forEach(sec => {
        const imgs = sectionImages[sec.key] || [];
        imgs.forEach(uri => {
          const uriParts = uri.split('.');
          const ext = uriParts[uriParts.length - 1];
          formData.append('uploaded_images', {
            uri,
            name: `photo_${Date.now()}.${ext}`,
            type: `image/${ext}`,
          } as any);
          labels.push(sec.label);
        });
      });
      formData.append('uploaded_images_labels', JSON.stringify(labels));

      await api.createListing(formData);
      Alert.alert('Success', 'Property posted! Pending admin approval.');
      // Reset
      setTitle('');
      setDescription('');
      setPricePerMonth('');
      setCity('');
      setAddress('');
      setGoogleMapsLink('');
      setBedrooms(0);
      setBathrooms(0);
      setKitchen(1);
      setLivingRoom(1);
      setCategory('Apartment');
      setSectionImages({});
      setPolicyAgreed(false);
      setTermsAgreed(false);
      setConfirmAccurate(false);
      // Navigate to MyListings (profile tab)
      navigation.navigate('MyListings' as never);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to post.');
    } finally {
      setUploading(false);
    }
  };

  // ---- If customer, upgrade ----
  if (!isLandlord) {
    return (
      <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.iconContainer, isDarkMode && styles.iconContainerDark]}>
            <Ionicons name="sparkles" size={40} color="#B59A7A" />
          </View>
          <Text style={[styles.title, isDarkMode && styles.titleDark]}>Unlock Host Privileges</Text>
          <Text style={[styles.subtitle, isDarkMode && styles.subtitleDark]}>
            Post your residential properties, villas, or cozy apartments in prime areas of Addis Ababa to start receiving bookings today.
          </Text>
          <View style={styles.checklist}>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={20} color="#B59A7A" />
              <Text style={[styles.checkText, isDarkMode && styles.checkTextDark]}>Zero entry listing fee</Text>
            </View>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={20} color="#B59A7A" />
              <Text style={[styles.checkText, isDarkMode && styles.checkTextDark]}>Immediate Chapa payment transfers</Text>
            </View>
            <View style={styles.checkItem}>
              <Ionicons name="checkmark-circle" size={20} color="#B59A7A" />
              <Text style={[styles.checkText, isDarkMode && styles.checkTextDark]}>Automatic coordinate verification safety</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade} disabled={upgrading}>
            {upgrading ? <ActivityIndicator color="#fff" /> : <Text style={styles.upgradeButtonText}>Become a Landlord Host (Instant Setup) →</Text>}
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // ---- Landlord form ----
  return (
    <KeyboardAvoidingView
      style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Ionicons name="clipboard" size={18} color="#B59A7A" />
            <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>Post Property</Text>
          </View>
          <Text style={[styles.headerSub, isDarkMode && styles.headerSubDark]}>Addis Ababa Real Estate Portal</Text>
        </View>

        {/* Section 1: Core Info */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>1. Core Information</Text>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Listing Title *</Text>
          <TextInput
            style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
            placeholder="e.g. Modern Sunset Apartment in Bole near Mall"
            placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
            value={title}
            onChangeText={setTitle}
          />
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Listing Description *</Text>
          <TextInput
            style={[commonStyles.input, styles.textArea, isDarkMode && commonStyles.inputDark]}
            placeholder="Describe accessibilities, security system, generator capability..."
            placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
          />
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Property Category</Text>
          <View style={styles.pickerRow}>
            {CATEGORIES.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.pickerOption, category === c && styles.pickerActive, isDarkMode && styles.pickerOptionDark]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.pickerText, category === c && styles.pickerTextActive, isDarkMode && styles.pickerTextDark]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Photos */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>📸 Room-by-room Property Images *</Text>
          {getRequiredSections().map(sec => {
            const imgs = sectionImages[sec.key] || [];
            const isComplete = imgs.length >= sec.min;
            return (
              <View key={sec.key} style={[styles.roomSection, isDarkMode && styles.roomSectionDark]}>
                <View style={styles.roomHeader}>
                  <Text style={[styles.roomLabel, isComplete && styles.roomComplete, isDarkMode && styles.roomLabelDark]}>
                    {isComplete ? '🟢' : '⚪'} {sec.label}
                  </Text>
                  <Text style={[styles.roomCount, isDarkMode && styles.roomCountDark]}>
                    {imgs.length} uploaded (min {sec.min})
                  </Text>
                </View>
                <View style={styles.roomImages}>
                  {imgs.map((uri, idx) => (
                    <View key={idx} style={[styles.roomImageWrapper, isDarkMode && styles.roomImageWrapperDark]}>
                      <Image source={{ uri }} style={styles.roomImage} />
                      <TouchableOpacity style={styles.removeImage} onPress={() => removeSectionImage(sec.key, idx)}>
                        <Ionicons name="close" size={14} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity style={[styles.addImageButton, isDarkMode && styles.addImageButtonDark]} onPress={() => pickImagesForSection(sec.key)}>
                    <Text style={[styles.addImageText, isDarkMode && styles.addImageTextDark]}>+</Text>
                    <Text style={[styles.addImageLabel, isDarkMode && styles.addImageLabelDark]}>ADD</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        {/* Pricing */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>2. Pricing Model (ETB)</Text>
          <View style={[styles.priceInput, isDarkMode && styles.priceInputDark]}>
            <Text style={[styles.currency, isDarkMode && styles.currencyDark]}>ETB</Text>
            <TextInput
              style={[styles.priceField, isDarkMode && styles.priceFieldDark]}
              placeholder="25000"
              placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              value={pricePerMonth}
              onChangeText={setPricePerMonth}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Rooms */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>3. Room Specifications</Text>
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>Bedrooms</Text>
              <TextInput
                style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                value={String(bedrooms)}
                onChangeText={v => setBedrooms(v === '' ? '' : Number(v))}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>Bathrooms</Text>
              <TextInput
                style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                value={String(bathrooms)}
                onChangeText={v => setBathrooms(v === '' ? '' : Number(v))}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>Kitchens</Text>
              <TextInput
                style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                value={String(kitchen)}
                onChangeText={v => setKitchen(v === '' ? '' : Number(v))}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>Living Rooms</Text>
              <TextInput
                style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                value={String(livingRoom)}
                onChangeText={v => setLivingRoom(v === '' ? '' : Number(v))}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>

        {/* Location */}
        <View style={[styles.section, isDarkMode && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>4. Geographic Location</Text>
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>District / Area *</Text>
              <View style={[styles.pickerWrapper, isDarkMode && styles.pickerWrapperDark]}>
                <Picker
                  selectedValue={city}
                  onValueChange={setCity}
                  style={isDarkMode ? { color: '#F0F0F5' } : undefined}
                >
                  <Picker.Item label="-- Choose District --" value="" />
                  {DISTRICTS.map(d => <Picker.Item key={d.value} label={d.label} value={d.value} />)}
                </Picker>
              </View>
            </View>
            <View style={styles.half}>
              <Text style={[styles.label, isDarkMode && styles.labelDark]}>Detailed Address *</Text>
              <TextInput
                style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                placeholder="e.g. Near Bole Medhanialem, Block 4"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                value={address}
                onChangeText={setAddress}
              />
            </View>
          </View>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Google Maps Link</Text>
          <TextInput
            style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
            placeholder="https://maps.google.com/..."
            placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
            value={googleMapsLink}
            onChangeText={setGoogleMapsLink}
          />
        </View>

        {/* Warning with penalty calculation */}
        <View style={[styles.warningCard, isDarkMode && styles.warningCardDark]}>
          <Ionicons name="warning" size={16} color="#E11D48" />
          <Text style={[styles.warningTitle, isDarkMode && styles.warningTitleDark]}>Misleading Photo Penalty Warning</Text>
          <Text style={[styles.warningDesc, isDarkMode && styles.warningDescDark]}>
            You are responsible for the accuracy of your listing. If a customer requests a refund due to misleading photos, you will be charged the full amount the customer paid (including commission).
          </Text>
          <Text style={[styles.warningPenalty, isDarkMode && styles.warningPenaltyDark]}>
            Estimated Penalty: 100% of listing price + commission = {calcPenalty().toLocaleString()} ETB
          </Text>
        </View>

        {/* Checkboxes */}
        <View style={[styles.checkboxSection, isDarkMode && styles.checkboxSectionDark]}>
          <TouchableOpacity style={styles.checkboxRow} onPress={() => setPolicyAgreed(!policyAgreed)}>
            <View style={[styles.checkbox, policyAgreed && styles.checkboxChecked]}>
              {policyAgreed && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
            <Text style={[styles.checkboxLabel, isDarkMode && styles.checkboxLabelDark]}>
              I understand the refund policy (liable for full refund + commission if photos mislead). *
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setTermsAgreed(!termsAgreed)}>
            <View style={[styles.checkbox, termsAgreed && styles.checkboxChecked]}>
              {termsAgreed && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
            <Text style={[styles.checkboxLabel, isDarkMode && styles.checkboxLabelDark]}>
              I agree to the Terms & Conditions (including the 3‑day refund policy). *
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.checkboxRow} onPress={() => setConfirmAccurate(!confirmAccurate)}>
            <View style={[styles.checkbox, confirmAccurate && styles.checkboxChecked]}>
              {confirmAccurate && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
            <Text style={[styles.checkboxLabel, isDarkMode && styles.checkboxLabelDark]}>
              I confirm my profile information is accurate.
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={uploading}>
          {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>🚀 Post Your Verified Residence</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Styles – only unique ones (most are the same as before)
const styles = StyleSheet.create({
  scrollContent: { padding: 24, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  iconContainer: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#FDEBD0', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  iconContainerDark: { backgroundColor: '#2A2A3A' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', textAlign: 'center' },
  titleDark: { color: '#F0F0F5' },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginTop: 8, marginBottom: 24, lineHeight: 20 },
  subtitleDark: { color: '#B0B0C0' },
  checklist: { width: '100%', marginBottom: 32 },
  checkItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checkText: { fontSize: 14, color: '#1F2937', marginLeft: 12 },
  checkTextDark: { color: '#F0F0F5' },
  upgradeButton: { backgroundColor: '#B59A7A', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, width: '100%', alignItems: 'center' },
  upgradeButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  // Form
  formContent: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
  headerTitleDark: { color: '#F0F0F5' },
  headerSub: { fontSize: 10, color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase' },
  headerSubDark: { color: '#808090' },
  section: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 },
  sectionDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  sectionTitle: { fontSize: 10, fontWeight: 'bold', color: '#B59A7A', textTransform: 'uppercase', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', paddingBottom: 8 },
  sectionTitleDark: { color: '#C4A882', borderBottomColor: '#2A2A3A' },
  label: { fontSize: 9, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4, marginTop: 4 },
  labelDark: { color: '#808090' },
  textArea: { height: 80, textAlignVertical: 'top' },
  pickerRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 },
  pickerOption: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 4 },
  pickerOptionDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  pickerActive: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  pickerText: { fontSize: 10, fontWeight: 'bold', color: '#6B7280' },
  pickerTextDark: { color: '#B0B0C0' },
  pickerTextActive: { color: '#FFFFFF' },
  roomSection: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 12 },
  roomSectionDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  roomHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  roomLabel: { fontSize: 11, fontWeight: 'bold', color: '#4B5563' },
  roomLabelDark: { color: '#B0B0C0' },
  roomComplete: { color: '#10B981' },
  roomCount: { fontSize: 9, fontWeight: 'bold', color: '#9CA3AF' },
  roomCountDark: { color: '#808090' },
  roomImages: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roomImageWrapper: { width: 60, height: 60, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#E5E7EB', position: 'relative' },
  roomImageWrapperDark: { borderColor: '#2A2A3A' },
  roomImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeImage: { position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 10, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  addImageButton: { width: 60, height: 60, borderRadius: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: '#B59A7A', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  addImageButtonDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  addImageText: { fontSize: 24, fontWeight: 'bold', color: '#B59A7A' },
  addImageTextDark: { color: '#808090' },
  addImageLabel: { fontSize: 8, fontWeight: 'bold', color: '#B59A7A', marginTop: 2 },
  addImageLabelDark: { color: '#808090' },
  priceInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 12 },
  priceInputDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  currency: { fontSize: 12, fontWeight: 'bold', color: '#6B7280', marginRight: 8 },
  currencyDark: { color: '#B0B0C0' },
  priceField: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1F2937' },
  priceFieldDark: { color: '#F0F0F5' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  pickerWrapper: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, overflow: 'hidden' },
  pickerWrapperDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  warningCard: { backgroundColor: '#FFFBEB', borderWidth: 2, borderColor: '#FCD34D', padding: 16, borderRadius: 16, marginBottom: 16 },
  warningCardDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  warningTitle: { fontSize: 12, fontWeight: 'bold', color: '#B45309', marginTop: 4, marginBottom: 4 },
  warningTitleDark: { color: '#F59E0B' },
  warningDesc: { fontSize: 11, color: '#78350F', lineHeight: 16 },
  warningDescDark: { color: '#B0B0C0' },
  warningPenalty: { fontSize: 11, fontWeight: 'bold', color: '#E11D48', backgroundColor: '#FFFFFF', padding: 8, borderRadius: 8, marginTop: 8, borderWidth: 1, borderColor: '#FECACA' },
  warningPenaltyDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A', color: '#FB7185' },
  checkboxSection: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 },
  checkboxSectionDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: '#D1D5DB', marginRight: 10, marginTop: 2, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  checkboxLabel: { flex: 1, fontSize: 11, fontWeight: '600', color: '#1F2937', lineHeight: 18 },
  checkboxLabelDark: { color: '#F0F0F5' },
  submitButton: { backgroundColor: '#B59A7A', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginBottom: 16 },
  submitButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase' },
});