// src/components/RefundRequestModal.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';

interface RefundRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: {
    id: string;
    title: string;
    image?: string;
    amount: number;
    type: 'booking'; // only booking now
    landlordId?: string;
    landlordName?: string;
  };
  onSuccess: () => void;
}

export const RefundRequestModal: React.FC<RefundRequestModalProps> = ({
  isOpen,
  onClose,
  item,
  onSuccess,
}) => {
  const { isDarkMode } = useTheme();
  const [description, setDescription] = useState('');
  const [misleadingPhotos, setMisleadingPhotos] = useState<string[]>([]);
  const [realityPhotos, setRealityPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // --- Simulated photo (demo) ---
  const handleAddSimulatedPhoto = (type: 'misleading' | 'reality') => {
    const sampleMisleading = [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=400&q=80',
    ];
    const sampleReality = [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=400&q=80',
    ];
    if (type === 'misleading') {
      const nextImg = sampleMisleading[misleadingPhotos.length % sampleMisleading.length];
      setMisleadingPhotos([...misleadingPhotos, nextImg]);
    } else {
      const nextImg = sampleReality[realityPhotos.length % sampleReality.length];
      setRealityPhotos([...realityPhotos, nextImg]);
    }
    setErrorMsg(null);
  };

  // --- Real image picker ---
  const pickImage = async (type: 'misleading' | 'reality') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera roll access needed.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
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
      const formData = new FormData();
      formData.append('item_id', item.id);
      formData.append('item_type', 'booking');
      formData.append('listing_title', item.title);
      if (item.image) formData.append('listing_image', item.image);
      formData.append('customer_id', 'cust-1');
      formData.append('customer_name', 'Salem Kebede');
      formData.append('landlord_id', item.landlordId || 'landlord-1');
      formData.append('landlord_name', item.landlordName || 'Dawit Yohannes');
      formData.append('refund_amount', String(item.amount));
      formData.append('description', description);
      // Append photos
      misleadingPhotos.forEach((uri, idx) => {
        const uriParts = uri.split('.');
        const ext = uriParts[uriParts.length - 1];
        formData.append('misleading_photos', {
          uri,
          name: `misleading_${idx}.${ext}`,
          type: `image/${ext}`,
        } as any);
      });
      realityPhotos.forEach((uri, idx) => {
        const uriParts = uri.split('.');
        const ext = uriParts[uriParts.length - 1];
        formData.append('reality_photos', {
          uri,
          name: `reality_${idx}.${ext}`,
          type: `image/${ext}`,
        } as any);
      });

      await api.requestRefund(formData);
      setSubmittedStatus('Pending Admin Review');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit dispute. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.overlay, isDarkMode && styles.overlayDark]}>
        <View style={[styles.modalContainer, isDarkMode && styles.modalContainerDark]}>
          {/* Header */}
          <View style={[styles.header, isDarkMode && styles.headerDark]}>
            <View style={styles.headerLeft}>
              <View style={[styles.iconBadge, isDarkMode && styles.iconBadgeDark]}>
                <Feather name="alert-triangle" size={18} color="#D97706" />
              </View>
              <View>
                <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>
                  Request Refund (3-Day Policy)
                </Text>
                <Text style={[styles.headerSub, isDarkMode && styles.headerSubDark]}>
                  Dispute misleading listing photos
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeButton, isDarkMode && styles.closeButtonDark]}>
              <Feather name="x" size={16} color={isDarkMode ? '#808090' : '#6B7280'} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={[styles.body, isDarkMode && styles.bodyDark]} showsVerticalScrollIndicator={false}>
            {submittedStatus ? (
              <View style={styles.successContainer}>
                <View style={[styles.successIcon, isDarkMode && styles.successIconDark]}>
                  <ActivityIndicator size="large" color="#D97706" />
                </View>
                <Text style={[styles.successTitle, isDarkMode && styles.successTitleDark]}>
                  Dispute Submitted Successfully!
                </Text>
                <View style={[styles.statusBadge, isDarkMode && styles.statusBadgeDark]}>
                  <Text style={[styles.statusBadgeText, isDarkMode && styles.statusBadgeTextDark]}>
                    Status: {submittedStatus}
                  </Text>
                </View>
                <Text style={[styles.successDesc, isDarkMode && styles.successDescDark]}>
                  Your refund request and photographic evidence have been transmitted. Our Administrator is reviewing the discrepancy against the landlord's penalty liability.
                </Text>
              </View>
            ) : (
              <>
                {/* Item Card */}
                <View style={[styles.itemCard, isDarkMode && styles.itemCardDark]}>
                  {item.image && <Image source={{ uri: item.image }} style={styles.itemImage} />}
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemLabel, isDarkMode && styles.itemLabelDark]}>Disputed Transaction</Text>
                    <Text style={[styles.itemTitle, isDarkMode && styles.itemTitleDark]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[styles.itemAmount, isDarkMode && styles.itemAmountDark]}>
                      Paid Amount: {item.amount.toLocaleString()} ETB
                    </Text>
                  </View>
                </View>

                {/* Policy Notice */}
                <View style={[styles.notice, isDarkMode && styles.noticeDark]}>
                  <Feather name="alert-triangle" size={16} color="#D97706" style={{ marginRight: 8 }} />
                  <Text style={[styles.noticeText, isDarkMode && styles.noticeTextDark]}>
                    Refund requests must be filed within 3 days of payment. You are required to submit at least 2 photos of what was advertised vs at least 2 reality photos of the actual property state.
                  </Text>
                </View>

                {errorMsg && (
                  <View style={[styles.errorBox, isDarkMode && styles.errorBoxDark]}>
                    <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>⚠️ {errorMsg}</Text>
                  </View>
                )}

                {/* Description */}
                <View style={styles.field}>
                  <Text style={[styles.label, isDarkMode && styles.labelDark]}>Detailed Description *</Text>
                  <TextInput
                    style={[styles.textArea, isDarkMode && styles.textAreaDark]}
                    multiline
                    numberOfLines={3}
                    placeholder="Explain what was misleading or misrepresented..."
                    placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                    value={description}
                    onChangeText={setDescription}
                  />
                </View>

                {/* Misleading Photos */}
                <View style={styles.photoSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionLabel, { color: '#E11D48' }, isDarkMode && styles.sectionLabelDark]}>
                      1. Misleading Photos (Advertised) ({misleadingPhotos.length}/2+ required) *
                    </Text>
                  </View>
                  <Text style={[styles.sectionSub, isDarkMode && styles.sectionSubDark]}>
                    Screenshots of what was advertised.
                  </Text>
                  <View style={styles.photoGrid}>
                    {misleadingPhotos.map((uri, i) => (
                      <View key={i} style={[styles.photoItem, isDarkMode && styles.photoItemDark]}>
                        <Image source={{ uri }} style={styles.photo} />
                        <TouchableOpacity style={styles.removePhoto} onPress={() => handleRemovePhoto(i, 'misleading')}>
                          <Feather name="x" size={12} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <View style={styles.photoActions}>
                      <TouchableOpacity
                        style={[styles.photoAction, isDarkMode && styles.photoActionDark, { borderColor: '#FECACA' }]}
                        onPress={() => handleAddSimulatedPhoto('misleading')}
                      >
                        <Feather name="image" size={14} color="#E11D48" />
                        <Text style={[styles.photoActionText, { color: '#E11D48' }, isDarkMode && styles.photoActionTextDark]}>
                          Simulate
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.photoAction, isDarkMode && styles.photoActionDark, { borderColor: '#E5E7EB' }]}
                        onPress={() => pickImage('misleading')}
                      >
                        <Feather name="upload" size={14} color={isDarkMode ? '#808090' : '#6B7280'} />
                        <Text style={[styles.photoActionText, { color: '#6B7280' }, isDarkMode && styles.photoActionTextDark]}>
                          Upload
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Reality Photos */}
                <View style={styles.photoSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionLabel, { color: '#10B981' }, isDarkMode && styles.sectionLabelDark]}>
                      2. Reality Photos (Actual State) ({realityPhotos.length}/2+ required) *
                    </Text>
                  </View>
                  <Text style={[styles.sectionSub, isDarkMode && styles.sectionSubDark]}>
                    Actual current state of the property.
                  </Text>
                  <View style={styles.photoGrid}>
                    {realityPhotos.map((uri, i) => (
                      <View key={i} style={[styles.photoItem, isDarkMode && styles.photoItemDark]}>
                        <Image source={{ uri }} style={styles.photo} />
                        <TouchableOpacity style={styles.removePhoto} onPress={() => handleRemovePhoto(i, 'reality')}>
                          <Feather name="x" size={12} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <View style={styles.photoActions}>
                      <TouchableOpacity
                        style={[styles.photoAction, isDarkMode && styles.photoActionDark, { borderColor: '#A7F3D0' }]}
                        onPress={() => handleAddSimulatedPhoto('reality')}
                      >
                        <Feather name="image" size={14} color="#10B981" />
                        <Text style={[styles.photoActionText, { color: '#10B981' }, isDarkMode && styles.photoActionTextDark]}>
                          Simulate
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.photoAction, isDarkMode && styles.photoActionDark, { borderColor: '#E5E7EB' }]}
                        onPress={() => pickImage('reality')}
                      >
                        <Feather name="upload" size={14} color={isDarkMode ? '#808090' : '#6B7280'} />
                        <Text style={[styles.photoActionText, { color: '#6B7280' }, isDarkMode && styles.photoActionTextDark]}>
                          Upload
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Actions */}
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.cancelButton, isDarkMode && styles.cancelButtonDark]}
                    onPress={onClose}
                  >
                    <Text style={[styles.cancelButtonText, isDarkMode && styles.cancelButtonTextDark]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.submitButton, submitting && styles.submitButtonDisabled, isDarkMode && styles.submitButtonDark]}
                    onPress={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.submitButtonText}>Submit Dispute →</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  overlayDark: {
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalContainerDark: {
    backgroundColor: '#14141C',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerDark: {
    backgroundColor: '#1A1A24',
    borderBottomColor: '#2A2A3A',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeDark: {
    backgroundColor: '#2A2A3A',
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1F2937',
    textTransform: 'uppercase',
  },
  headerTitleDark: {
    color: '#F0F0F5',
  },
  headerSub: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  headerSubDark: {
    color: '#B0B0C0',
  },
  closeButton: {
    padding: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  closeButtonDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  body: {
    padding: 16,
    paddingBottom: 24,
  },
  bodyDark: {
    backgroundColor: '#14141C',
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successIconDark: {
    backgroundColor: '#2A2A3A',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  successTitleDark: {
    color: '#F0F0F5',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FCD34D',
    marginBottom: 12,
  },
  statusBadgeDark: {
    backgroundColor: '#2A2A3A',
    borderColor: '#2A2A3A',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#D97706',
    textTransform: 'uppercase',
  },
  statusBadgeTextDark: {
    color: '#F59E0B',
  },
  successDesc: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  successDescDark: {
    color: '#B0B0C0',
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  itemCardDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  itemLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#B59A7A',
    textTransform: 'uppercase',
  },
  itemLabelDark: {
    color: '#C4A882',
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 2,
  },
  itemTitleDark: {
    color: '#F0F0F5',
  },
  itemAmount: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4B5563',
    marginTop: 2,
  },
  itemAmountDark: {
    color: '#B0B0C0',
  },
  notice: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  noticeDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#B45309',
    lineHeight: 16,
  },
  noticeTextDark: {
    color: '#F59E0B',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  errorBoxDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  errorText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E11D48',
    textAlign: 'center',
  },
  errorTextDark: {
    color: '#FB7185',
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#4B5563',
    marginBottom: 4,
  },
  labelDark: {
    color: '#B0B0C0',
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: '#1F2937',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  textAreaDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
    color: '#F0F0F5',
  },
  photoSection: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  sectionLabelDark: {
    color: '#B0B0C0',
  },
  sectionSub: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
    marginBottom: 8,
  },
  sectionSubDark: {
    color: '#B0B0C0',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoItem: {
    width: '45%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
  },
  photoItemDark: {
    borderColor: '#2A2A3A',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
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
  photoActions: {
    flexDirection: 'row',
    flex: 1,
    gap: 8,
  },
  photoAction: {
    flex: 1,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  photoActionDark: {
    backgroundColor: '#1A1A24',
  },
  photoActionText: {
    fontSize: 8,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  photoActionTextDark: {
    color: '#B0B0C0',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonDark: {
    backgroundColor: '#1A1A24',
  },
  cancelButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  cancelButtonTextDark: {
    color: '#B0B0C0',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#E11D48',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDark: {
    backgroundColor: '#B91C1C',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
});

export default RefundRequestModal;