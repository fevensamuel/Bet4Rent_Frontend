// src/screens/ProfileScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { commonStyles } from '../styles/common';

// ---- Custom Alert Modal ----
interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  buttons: { text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }[];
  onClose: () => void;
}
const CustomAlert: React.FC<CustomAlertProps> = ({ visible, title, message, buttons, onClose }) => {
  const { isDarkMode } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertOverlay}>
        <View style={[styles.alertContainer, isDarkMode && styles.alertContainerDark]}>
          <Text style={[styles.alertTitle, isDarkMode && styles.alertTitleDark]}>{title}</Text>
          <Text style={[styles.alertMessage, isDarkMode && styles.alertMessageDark]}>{message}</Text>
          <View style={styles.alertButtons}>
            {buttons.map((btn, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.alertButton,
                  btn.style === 'cancel' && styles.alertButtonCancel,
                  btn.style === 'destructive' && styles.alertButtonDestructive,
                ]}
                onPress={() => { btn.onPress?.(); onClose(); }}
              >
                <Text style={[
                  styles.alertButtonText,
                  btn.style === 'cancel' && styles.alertButtonTextCancel,
                  btn.style === 'destructive' && styles.alertButtonTextDestructive,
                ]}>{btn.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ---- Main Component ----
interface ProfileScreenProps {
  onSimulatePushNotification?: (title: string, message: string) => void;
  onVerifyProfileRequired?: () => void;
}

export default function ProfileScreen({
  onSimulatePushNotification,
  onVerifyProfileRequired,
}: ProfileScreenProps) {
  const navigation = useNavigation();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { user, logout, updateProfile, refreshUser, loading, error } = useAuth();

  // ---- Profile edit state ----
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [faydaFin, setFaydaFin] = useState(user?.fayda_fin || '');
  const [cbeBankAccount, setCbeBankAccount] = useState(user?.cbe_bank_account || '');
  const [telebirrPhone, setTelebirrPhone] = useState(user?.telebirr_phone || '');
  const [cbeBirrPhone, setCbeBirrPhone] = useState(user?.cbe_birr_phone || '');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [idFrontUrl, setIdFrontUrl] = useState<string | null>(user?.id_front || null);
  const [idBackUrl, setIdBackUrl] = useState<string | null>(user?.id_back || null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatar || null);
  const [uploading, setUploading] = useState<'front' | 'back' | 'avatar' | null>(null);

  // ---- Password toggles ----
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // ---- Settings sub-view ----
  const [subView, setSubView] = useState<'profile' | 'settings'>('profile');
  const [showChangePasswordForm, setShowChangePasswordForm] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // ---- Push settings ----
  const [pushMaster, setPushMaster] = useState<boolean>(true);
  const [pushBookings, setPushBookings] = useState<boolean>(true);
  const [pushPayments, setPushPayments] = useState<boolean>(true);

  // ---- Custom alert state ----
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{ title: string; message: string; buttons: any[] }>({
    title: '',
    message: '',
    buttons: [],
  });

  const showCustomAlert = (title: string, message: string, buttons: any[]) => {
    setAlertConfig({ title, message, buttons });
    setAlertVisible(true);
  };

  // ---- Effects ----
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const master = await AsyncStorage.getItem('house_finder_push_master');
        if (master !== null) setPushMaster(master !== 'false');
        const bookings = await AsyncStorage.getItem('house_finder_push_bookings');
        if (bookings !== null) setPushBookings(bookings !== 'false');
        const payments = await AsyncStorage.getItem('house_finder_push_payments');
        if (payments !== null) setPushPayments(payments !== 'false');
      } catch (e) {}
    };
    loadSettings();
  }, []);

  const handleTogglePushMaster = async () => {
    const newVal = !pushMaster;
    setPushMaster(newVal);
    await AsyncStorage.setItem('house_finder_push_master', String(newVal));
  };
  const handleTogglePushBookings = async () => {
    const newVal = !pushBookings;
    setPushBookings(newVal);
    await AsyncStorage.setItem('house_finder_push_bookings', String(newVal));
  };
  const handleTogglePushPayments = async () => {
    const newVal = !pushPayments;
    setPushPayments(newVal);
    await AsyncStorage.setItem('house_finder_push_payments', String(newVal));
  };

  // ---- Avatar picker ----
  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showCustomAlert('Permission required', 'Camera roll access needed.', [{ text: 'OK' }]);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0].uri) {
      setUploading('avatar');
      try {
        const formData = new FormData();
        const uriParts = result.assets[0].uri.split('.');
        const ext = uriParts[uriParts.length - 1];
        formData.append('avatar', {
          uri: result.assets[0].uri,
          name: `avatar.${ext}`,
          type: `image/${ext}`,
        } as any);
        const response = await api.uploadAvatar(formData);
        setAvatarUrl(response.avatar);
        await refreshUser();
        setSuccessMsg('Avatar updated!');
      } catch (err: any) {
        showCustomAlert('Upload Error', err?.message || 'Failed to upload avatar.', [{ text: 'OK' }]);
      } finally {
        setUploading(null);
      }
    }
  };

  // ---- ID Document picker (tappable preview) ----
  const pickIDDocument = async (side: 'front' | 'back') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showCustomAlert('Permission required', 'Camera roll access needed.', [{ text: 'OK' }]);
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
        if (side === 'front') setIdFrontUrl(response.id_front);
        else setIdBackUrl(response.id_back);
        await refreshUser();
        setSuccessMsg(`${side} ID uploaded!`);
      } catch (err: any) {
        showCustomAlert('Upload Error', err?.message || 'Failed to upload ID.', [{ text: 'OK' }]);
      } finally {
        setUploading(null);
      }
    }
  };

  // ---- Update profile (text fields only) ----
  const handleTelebirrPhoneChange = (value: string) => {
    setTelebirrPhone(value);
    setCbeBirrPhone(value);
  };

  const handleUpdate = async () => {
    setSuccessMsg(null);
    // ✅ Only send non‑empty values to avoid 400
    const payload: any = {};
    if (displayName) payload.display_name = displayName;
    if (phone) payload.phone = phone;
    if (faydaFin) payload.fayda_fin = faydaFin;
    if (cbeBankAccount) payload.cbe_bank_account = cbeBankAccount;
    if (telebirrPhone) payload.telebirr_phone = telebirrPhone;
    if (cbeBirrPhone) payload.cbe_birr_phone = cbeBirrPhone;

    try {
      const success = await updateProfile(payload);
      if (success) {
        setSuccessMsg('Profile update submitted! Pending admin verification.');
        setEditing(false);
      }
    } catch (err: any) {
      let errorMsg = 'Update failed. Please try again.';
      if (err.response?.data) {
        const data = err.response.data;
        if (typeof data === 'object') {
          const errors = Object.values(data).flat();
          if (errors.length > 0) errorMsg = errors.join('\n');
          else errorMsg = data.detail || data.message || data.error || 'Validation error';
        } else if (typeof data === 'string') errorMsg = data;
      } else if (err.message) errorMsg = err.message;
      showCustomAlert('Update Error', errorMsg, [{ text: 'OK' }]);
    }
  };

  // ---- Change password ----
  const handleChangePasswordSubmit = () => {
    if (!oldPassword || !newPassword) {
      setPasswordError('Please fill in both fields.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    setPasswordError(null);
    setPasswordSuccess('Password changed successfully!');
    setOldPassword('');
    setNewPassword('');
    setTimeout(() => {
      setPasswordSuccess(null);
      setShowChangePasswordForm(false);
    }, 2500);
  };

  const handleDeleteAccountSubmit = () => {
    if (!confirmDelete) return;
    showCustomAlert(
      'Delete Account',
      'This action is irreversible. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: logout },
      ]
    );
  };

  // ---- Upgrade to Landlord ----
  const handleUpgradeAndPost = async () => {
    try {
      const success = await updateProfile({ role: 'landlord' });
      if (success) {
        showCustomAlert('✅ Success', 'You are now a landlord!', [{ text: 'OK' }]);
        navigation.navigate('Post' as never);
      }
    } catch (err) {
      showCustomAlert('Error', 'Failed to upgrade.', [{ text: 'OK' }]);
    }
  };

  // ---- Settings view ----
  if (subView === 'settings') {
    return (
      <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
        <View style={[styles.settingsHeader, isDarkMode && styles.settingsHeaderDark]}>
          <TouchableOpacity onPress={() => setSubView('profile')} style={styles.backButton}>
            <Feather name="arrow-left" size={20} color={isDarkMode ? '#808090' : '#4B5563'} />
          </TouchableOpacity>
          <Text style={[styles.settingsHeaderTitle, isDarkMode && commonStyles.textWhite]}>Settings</Text>
          <View style={{ width: 32 }} />
        </View>
        <ScrollView contentContainerStyle={styles.settingsContent}>
          <View style={[styles.settingsCard, isDarkMode && styles.settingsCardDark]}>
            {/* Dark Mode */}
            <View style={styles.settingRow}>
              <View>
                <Text style={[styles.settingLabel, isDarkMode && commonStyles.textWhite]}>Dark Mode</Text>
                <Text style={[styles.settingSub, isDarkMode && commonStyles.textGray]}>Toggle theme</Text>
              </View>
              <Switch value={isDarkMode} onValueChange={toggleDarkMode} trackColor={{ false: '#D1D5DB', true: '#B59A7A' }} thumbColor="#FFFFFF" />
            </View>

            {/* Push Notifications */}
            <View style={styles.settingSection}>
              <Text style={[styles.settingLabel, isDarkMode && commonStyles.textWhite]}>Push Notifications</Text>
              <View style={styles.pushRow}>
                <View><Text style={[styles.pushLabel, isDarkMode && commonStyles.textWhite]}>Master</Text></View>
                <Switch value={pushMaster} onValueChange={handleTogglePushMaster} trackColor={{ false: '#D1D5DB', true: '#B59A7A' }} />
              </View>
              <View style={styles.pushRow}>
                <View style={{ opacity: pushMaster ? 1 : 0.5 }}><Text style={[styles.pushLabel, isDarkMode && commonStyles.textWhite]}>Bookings</Text></View>
                <Switch value={pushBookings && pushMaster} onValueChange={handleTogglePushBookings} disabled={!pushMaster} trackColor={{ false: '#D1D5DB', true: '#B59A7A' }} />
              </View>
              <View style={styles.pushRow}>
                <View style={{ opacity: pushMaster ? 1 : 0.5 }}><Text style={[styles.pushLabel, isDarkMode && commonStyles.textWhite]}>Payments</Text></View>
                <Switch value={pushPayments && pushMaster} onValueChange={handleTogglePushPayments} disabled={!pushMaster} trackColor={{ false: '#D1D5DB', true: '#B59A7A' }} />
              </View>
              {onSimulatePushNotification && pushMaster && (
                <TouchableOpacity style={styles.simulateButton} onPress={() => onSimulatePushNotification('Test', 'Simulated push')}>
                  <Text style={styles.simulateButtonText}>Send Test</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Change Password */}
            <View style={styles.settingSection}>
              <TouchableOpacity onPress={() => setShowChangePasswordForm(!showChangePasswordForm)} style={styles.sectionToggle}>
                <Text style={[styles.settingLabel, isDarkMode && commonStyles.textWhite]}>Change Password</Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>
              {showChangePasswordForm && (
                <View style={[styles.passwordForm, isDarkMode && styles.passwordFormDark]}>
                  {passwordSuccess && <Text style={styles.successText}>✓ {passwordSuccess}</Text>}
                  {passwordError && <Text style={styles.errorText}>⚠️ {passwordError}</Text>}
                  <Text style={[commonStyles.inputLabel, isDarkMode && commonStyles.inputLabelDark]}>Old Password</Text>
                  <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
                    <TextInput
                      style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                      placeholder="Enter old password"
                      placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                      secureTextEntry={!showOldPassword}
                      value={oldPassword}
                      onChangeText={setOldPassword}
                    />
                    <TouchableOpacity onPress={() => setShowOldPassword(!showOldPassword)}>
                      <Ionicons name={showOldPassword ? 'eye' : 'eye-off'} size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                    </TouchableOpacity>
                  </View>

                  <Text style={[commonStyles.inputLabel, isDarkMode && commonStyles.inputLabelDark]}>New Password</Text>
                  <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
                    <TextInput
                      style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                      placeholder="Enter new password (min 6 chars)"
                      placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                      secureTextEntry={!showNewPassword}
                      value={newPassword}
                      onChangeText={setNewPassword}
                    />
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      <Ionicons name={showNewPassword ? 'eye' : 'eye-off'} size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity style={styles.savePasswordButton} onPress={handleChangePasswordSubmit}>
                    <Text style={styles.savePasswordButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Delete Account */}
            <View style={styles.settingSection}>
              <TouchableOpacity onPress={() => setShowDeleteForm(!showDeleteForm)} style={styles.sectionToggle}>
                <Text style={[styles.settingLabel, { color: '#E11D48' }]}>Delete Account</Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>
              {showDeleteForm && (
                <View style={[styles.deleteForm, isDarkMode && styles.deleteFormDark]}>
                  <Text style={styles.deleteWarning}>⚠️ Warning: Irreversible</Text>
                  <View style={styles.checkboxRow}>
                    <TouchableOpacity style={[styles.checkbox, confirmDelete && styles.checkboxChecked]} onPress={() => setConfirmDelete(!confirmDelete)}>
                      {confirmDelete && <Feather name="check" size={12} color="#fff" />}
                    </TouchableOpacity>
                    <Text style={[styles.checkboxLabel, isDarkMode && commonStyles.textGray]}>I confirm deletion</Text>
                  </View>
                  <TouchableOpacity style={[styles.deleteButton, !confirmDelete && styles.deleteButtonDisabled]} disabled={!confirmDelete} onPress={handleDeleteAccountSubmit}>
                    <Text style={styles.deleteButtonText}>Confirm</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ---- Profile view ----
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header with Avatar */}
        <View style={[styles.profileHeader, isDarkMode && styles.profileHeaderDark]}>
          <TouchableOpacity style={styles.avatarWrapper} onPress={pickAvatar} disabled={uploading === 'avatar'}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{user?.display_name?.charAt(0).toUpperCase() || 'U'}</Text>
              </View>
            )}
            {uploading === 'avatar' ? (
              <ActivityIndicator style={styles.avatarLoading} color="#B59A7A" />
            ) : (
              <View style={styles.avatarEditBadge}>
                <Feather name="camera" size={14} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
          <Text style={[styles.userName, isDarkMode && commonStyles.textWhite]}>{user?.display_name}</Text>
          <View style={[styles.roleBadge, isDarkMode && styles.roleBadgeDark]}>
            <Text style={[styles.roleBadgeText, isDarkMode && styles.roleBadgeTextDark]}>💼 {user?.role === 'landlord' ? 'Host' : 'Tenant'}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsCard, isDarkMode && styles.statsCardDark]}>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, isDarkMode && commonStyles.textGray]}>Role</Text>
            <Text style={[styles.statValue, isDarkMode && commonStyles.textWhite]}>{user?.role}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, isDarkMode && commonStyles.textGray]}>KYC</Text>
            <Text style={[styles.statValue, isDarkMode && commonStyles.textWhite]}>
              {user?.is_profile_complete ? '🟢 Verified' : '🔴 Unverified'}
            </Text>
          </View>
        </View>

        <View style={styles.profileContent}>
          {!user?.is_profile_complete && (
            <View style={[styles.verifyWarning, isDarkMode && styles.verifyWarningDark]}>
              <Text style={[styles.verifyWarningTitle, isDarkMode && styles.verifyWarningTitleDark]}>⚠️ Identification Required</Text>
              <Text style={[styles.verifyWarningText, isDarkMode && styles.verifyWarningTextDark]}>Complete your profile verification.</Text>
              {onVerifyProfileRequired && (
                <TouchableOpacity style={[styles.verifyButton, isDarkMode && styles.verifyButtonDark]} onPress={onVerifyProfileRequired}>
                  <Text style={styles.verifyButtonText}>Complete Identity</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {editing ? (
            // ---- Edit Form ----
            <View style={[styles.editForm, isDarkMode && styles.editFormDark]}>
              <View style={styles.editHeader}>
                <Text style={[styles.editHeaderTitle, isDarkMode && styles.editHeaderTitleDark]}>EDIT PROFILE</Text>
                <TouchableOpacity onPress={() => setEditing(false)}>
                  <Text style={[styles.editCancel, isDarkMode && styles.editCancelDark]}>Cancel</Text>
                </TouchableOpacity>
              </View>

              {error && <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>⚠️ {error}</Text>}
              {successMsg && <Text style={[styles.successText, isDarkMode && styles.successTextDark]}>✓ {successMsg}</Text>}

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>DISPLAY NAME</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                value={displayName}
                onChangeText={setDisplayName}
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              />

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>PHONE NUMBER</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              />

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>FAYDA IDENTITY NUMBER (FIN)</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                value={faydaFin}
                onChangeText={setFaydaFin}
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              />

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>UPLOAD YOUR ID OR DRIVING LISCENCE</Text>
              <View style={styles.idRow}>
                {/* FRONT SIDE */}
                <View style={styles.idColumn}>
                  <Text style={[styles.idSideLabel, isDarkMode && styles.idSideLabelDark]}>FRONT SIDE</Text>
                  {idFrontUrl ? (
                    <View style={styles.idReadyBox}>
                      <TouchableOpacity
                        style={{ width: '100%', height: '100%' }}
                        onPress={() => pickIDDocument('front')}
                        activeOpacity={0.7}
                      >
                        <Image source={{ uri: idFrontUrl }} style={styles.idThumb} />
                      </TouchableOpacity>
                      <View style={styles.idStatusBadge}>
                        <Text style={styles.idStatusText}>READY</Text>
                      </View>
                      <TouchableOpacity style={styles.idRemove} onPress={() => setIdFrontUrl(null)}>
                        <Feather name="x" size={14} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.idPicker, isDarkMode && styles.idPickerDark]}
                      onPress={() => pickIDDocument('front')}
                      disabled={uploading === 'front'}
                    >
                      {uploading === 'front' ? (
                        <ActivityIndicator size="small" color="#B59A7A" />
                      ) : (
                        <Text style={[styles.idPickerText, isDarkMode && styles.idPickerTextDark]}>ID Front</Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>

                {/* BACK SIDE */}
                <View style={styles.idColumn}>
                  <Text style={[styles.idSideLabel, isDarkMode && styles.idSideLabelDark]}>BACK SIDE</Text>
                  {idBackUrl ? (
                    <View style={styles.idReadyBox}>
                      <TouchableOpacity
                        style={{ width: '100%', height: '100%' }}
                        onPress={() => pickIDDocument('back')}
                        activeOpacity={0.7}
                      >
                        <Image source={{ uri: idBackUrl }} style={styles.idThumb} />
                      </TouchableOpacity>
                      <View style={styles.idStatusBadge}>
                        <Text style={styles.idStatusText}>READY</Text>
                      </View>
                      <TouchableOpacity style={styles.idRemove} onPress={() => setIdBackUrl(null)}>
                        <Feather name="x" size={14} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.idPicker, isDarkMode && styles.idPickerDark]}
                      onPress={() => pickIDDocument('back')}
                      disabled={uploading === 'back'}
                    >
                      {uploading === 'back' ? (
                        <ActivityIndicator size="small" color="#B59A7A" />
                      ) : (
                        <Text style={[styles.idPickerText, isDarkMode && styles.idPickerTextDark]}>ID Back</Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>COMMERCIAL BANK OF ETHIOPIA (CBE) BANK ACCOUNT</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                value={cbeBankAccount}
                onChangeText={setCbeBankAccount}
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              />

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>TELEBIRR REGISTERED PHONE NUMBER</Text>
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                value={telebirrPhone}
                onChangeText={handleTelebirrPhoneChange}
                keyboardType="phone-pad"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              />

              <Text style={[styles.label, isDarkMode && styles.labelDark]}>CBE BIRR PHONE NUMBER</Text>
              <View style={styles.cbeBirrRow}>
                <TextInput
                  style={[styles.input, styles.inputFlex, isDarkMode && styles.inputDark]}
                  value={cbeBirrPhone}
                  onChangeText={setCbeBirrPhone}
                  keyboardType="phone-pad"
                  placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                />
                <TouchableOpacity style={[styles.sameAsButton, isDarkMode && styles.sameAsButtonDark]} onPress={() => setCbeBirrPhone(telebirrPhone)}>
                  <Text style={[styles.sameAsButtonText, isDarkMode && styles.sameAsButtonTextDark]}>Same as Telebirr</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={[styles.saveButton, isDarkMode && styles.saveButtonDark]} onPress={handleUpdate} disabled={loading}>
                <Text style={[styles.saveButtonText, isDarkMode && styles.saveButtonTextDark]}>{loading ? 'Saving...' : 'Save Profile'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // ---- Static profile display ----
            <View style={[commonStyles.card, isDarkMode && commonStyles.cardDark]}>
              <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>PROFILE INFORMATION</Text>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>Email</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>Phone</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.phone}</Text>
              </View>
              <TouchableOpacity style={[styles.editProfileButton, isDarkMode && styles.editProfileButtonDark]} onPress={() => setEditing(true)}>
                <Text style={[styles.editProfileButtonText, isDarkMode && styles.editProfileButtonTextDark]}>Edit Profile</Text>
                <Feather name="chevron-right" size={16} color={isDarkMode ? '#808090' : '#6B7280'} />
              </TouchableOpacity>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>Fayda FIN</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.fayda_fin || 'Not set'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}> ID OR DRIVING LISCENCE</Text>
                <Text style={[styles.infoValue, { color: '#10B981' }]}>
                  {user?.id_front && user?.id_back ? 'Attached (Front & Back)' : 'Not uploaded'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>CBE Bank Account</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.cbe_bank_account || 'Not set'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>Telebirr Phone</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.telebirr_phone || 'Not set'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, isDarkMode && styles.infoLabelDark]}>CBE Birr Phone</Text>
                <Text style={[styles.infoValue, isDarkMode && commonStyles.textWhite]}>{user?.cbe_birr_phone || 'Not set'}</Text>
              </View>
              {(user as any).pending_changes && (
                <View style={[commonStyles.pendingBox, isDarkMode && commonStyles.pendingBoxDark]}>
                  <Text style={[commonStyles.pendingTitle, isDarkMode && commonStyles.pendingTitleDark]}>⏳ Admin Verification Pending:</Text>
                  <Text style={[commonStyles.pendingText, isDarkMode && commonStyles.pendingTextDark]}>Name: {(user as any).pending_changes.display_name} | Phone: {(user as any).pending_changes.phone}</Text>
                </View>
              )}
            </View>
          )}

          {/* Action Menu - unchanged */}
          <View style={[commonStyles.menuCard, isDarkMode && commonStyles.menuCardDark]}>
            <TouchableOpacity style={[commonStyles.menuItem, isDarkMode && commonStyles.menuItemDark]} onPress={() => navigation.navigate('MyBookings' as never)}>
              <View style={commonStyles.menuLeft}>
                <View style={[commonStyles.menuIcon, { backgroundColor: '#FDEBD0' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                  <Feather name="bookmark" size={16} color="#B59A7A" />
                </View>
                <Text style={[commonStyles.menuText, isDarkMode && commonStyles.menuTextDark]}>My Bookings</Text>
              </View>
              <Feather name="chevron-right" size={14} color={isDarkMode ? '#808090' : '#9CA3AF'} />
            </TouchableOpacity>

            <TouchableOpacity style={[commonStyles.menuItem, isDarkMode && commonStyles.menuItemDark]} onPress={() => navigation.navigate('MyRefunds' as never)}>
              <View style={commonStyles.menuLeft}>
                <View style={[commonStyles.menuIcon, { backgroundColor: '#FEF2F2' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                  <Feather name="alert-triangle" size={16} color="#E11D48" />
                </View>
                <Text style={[commonStyles.menuText, isDarkMode && commonStyles.menuTextDark]}>My Refunds (3-Day Policy)</Text>
              </View>
              <Feather name="chevron-right" size={14} color={isDarkMode ? '#808090' : '#9CA3AF'} />
            </TouchableOpacity>

            {user?.role === 'landlord' && (
              <>
                <TouchableOpacity style={[commonStyles.menuItem, isDarkMode && commonStyles.menuItemDark]} onPress={() => navigation.navigate('MyListings' as never)}>
                  <View style={commonStyles.menuLeft}>
                    <View style={[commonStyles.menuIcon, { backgroundColor: '#FDEBD0' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                      <Feather name="home" size={16} color="#B59A7A" />
                    </View>
                    <Text style={[commonStyles.menuText, isDarkMode && commonStyles.menuTextDark]}>My Listings</Text>
                  </View>
                  <Feather name="chevron-right" size={14} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                </TouchableOpacity>
                <TouchableOpacity style={[commonStyles.menuItem, isDarkMode && commonStyles.menuItemDark]} onPress={() => navigation.navigate('BoostListings' as never)}>
                  <View style={commonStyles.menuLeft}>
                    <View style={[commonStyles.menuIcon, { backgroundColor: '#FEF3C7' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                      <Feather name="star" size={16} color="#D97706" />
                    </View>
                    <Text style={[commonStyles.menuText, isDarkMode && commonStyles.menuTextDark]}>Boost Your Listings ✨</Text>
                  </View>
                  <Feather name="chevron-right" size={14} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={[commonStyles.menuItem, isDarkMode && commonStyles.menuItemDark]} onPress={() => setSubView('settings')}>
              <View style={commonStyles.menuLeft}>
                <View style={[commonStyles.menuIcon, { backgroundColor: '#FDEBD0' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                  <Feather name="settings" size={16} color="#B59A7A" />
                </View>
                <Text style={[commonStyles.menuText, isDarkMode && commonStyles.menuTextDark]}>Settings</Text>
              </View>
              <Feather name="chevron-right" size={14} color={isDarkMode ? '#808090' : '#9CA3AF'} />
            </TouchableOpacity>

            <TouchableOpacity style={[commonStyles.menuItem, commonStyles.logoutItem, isDarkMode && commonStyles.menuItemDark]} onPress={logout}>
              <View style={commonStyles.menuLeft}>
                <View style={[commonStyles.menuIcon, { backgroundColor: '#FEF2F2' }, isDarkMode && { backgroundColor: '#2A2A3A' }]}>
                  <Feather name="log-out" size={16} color="#E11D48" />
                </View>
                <Text style={[commonStyles.menuText, { color: '#E11D48' }, isDarkMode && { color: '#FB7185' }]}>Logout</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Promo card */}
          {user?.role !== 'landlord' ? (
            <View style={[commonStyles.promoCard, isDarkMode && commonStyles.promoCardDark]}>
              <Text style={[commonStyles.promoTitle, isDarkMode && commonStyles.textWhite]}>Want to host properties?</Text>
              <Text style={[commonStyles.promoDesc, isDarkMode && commonStyles.promoDescDark]}>
                Rent apartments, villas, and studios in Addis Ababa with lower commissions and direct payments.
              </Text>
              <TouchableOpacity style={commonStyles.promoButton} onPress={handleUpgradeAndPost}>
                <Text style={commonStyles.promoButtonText}>Become a Host →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[commonStyles.promoCard, isDarkMode && commonStyles.promoCardDark]}>
              <Text style={[commonStyles.promoTitle, isDarkMode && commonStyles.textWhite]}>📢 Post a New Property</Text>
              <Text style={[commonStyles.promoDesc, isDarkMode && commonStyles.promoDescDark]}>
                Add a new listing to start earning from your property today.
              </Text>
              <TouchableOpacity style={commonStyles.promoButton} onPress={() => navigation.navigate('Post' as never)}>
                <Text style={commonStyles.promoButtonText}>Post New Property →</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Custom Alert Modal */}
      <CustomAlert
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        onClose={() => setAlertVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

// ---- STYLES ----
const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 100 },
  // Settings header (unchanged from before)
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  settingsHeaderDark: {
    backgroundColor: '#14141C',
    borderBottomColor: '#2A2A3A',
  },
  backButton: { padding: 8 },
  settingsHeaderTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginRight: 32 },
  settingsContent: { padding: 16 },
  settingsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  settingsCardDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLabel: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
  settingSub: { fontSize: 10, color: '#9CA3AF', marginTop: 2 },
  settingSection: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  pushRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  pushLabel: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  pushSub: { fontSize: 9, color: '#9CA3AF', marginTop: 1 },
  simulateButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#B59A7A',
    borderRadius: 12,
    alignItems: 'center',
  },
  simulateButtonText: { fontSize: 10, fontWeight: 'bold', color: '#B59A7A', textTransform: 'uppercase' },
  sectionToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  passwordForm: { marginTop: 8, backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  passwordFormDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  inputWrapperDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  savePasswordButton: { backgroundColor: '#B59A7A', paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  savePasswordButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },

  deleteForm: { marginTop: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#FECACA' },
  deleteFormDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  deleteWarning: { fontSize: 10, fontWeight: 'bold', color: '#E11D48', textTransform: 'uppercase' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: '#D1D5DB', marginRight: 8, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  checkboxLabel: { fontSize: 11, color: '#1F2937' },
  deleteButton: { backgroundColor: '#E11D48', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  deleteButtonDisabled: { opacity: 0.5 },
  deleteButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },

  profileHeader: {
    backgroundColor: '#F6F3EC',
    paddingTop: 40,
    paddingBottom: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#B59A7A20',
  },
  profileHeaderDark: { backgroundColor: '#1A1A24', borderBottomColor: '#2A2A3A' },
  avatarWrapper: { position: 'relative' },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#B59A7A40', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#B59A7A40' },
  avatarText: { fontSize: 28, fontWeight: 'bold', color: '#B59A7A' },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#B59A7A',
    borderRadius: 16,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarLoading: { position: 'absolute', bottom: 0, right: 0 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginTop: 8 },
  roleBadge: { marginTop: 4, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#B59A7A40' },
  roleBadgeDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  roleBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#B59A7A', textTransform: 'uppercase' },
  roleBadgeTextDark: { color: '#C4A882' },

  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -16,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statsCardDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: '#E5E7EB', marginHorizontal: 8 },
  statLabel: { fontSize: 9, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' },
  statValue: { fontSize: 12, fontWeight: 'bold', color: '#1F2937', marginTop: 2 },

  profileContent: { paddingHorizontal: 16, paddingTop: 16 },
  verifyWarning: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', padding: 16, borderRadius: 16, marginBottom: 16 },
  verifyWarningDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  verifyWarningTitle: { fontSize: 10, fontWeight: 'bold', color: '#E11D48', textTransform: 'uppercase' },
  verifyWarningTitleDark: { color: '#FB7185' },
  verifyWarningText: { fontSize: 11, color: '#991B1B', marginTop: 4, marginBottom: 8 },
  verifyWarningTextDark: { color: '#B0B0C0' },
  verifyButton: { backgroundColor: '#E11D48', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  verifyButtonDark: { backgroundColor: '#B91C1C' },
  verifyButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },

  // ---- NEW EDIT FORM STYLES ----
  editForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  editFormDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  editHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 12,
    marginBottom: 16,
  },
  editHeaderTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 0.5,
  },
  editHeaderTitleDark: {
    color: '#F0F0F5',
  },
  editCancel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B59A7A',
  },
  editCancelDark: {
    color: '#C4A882',
  },

  label: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 12,
  },
  labelDark: {
    color: '#B0B0C0',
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
  },
  inputDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
    color: '#F0F0F5',
  },
  inputFlex: { flex: 1 },

  // ---- ID Upload ----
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
  idSideLabelDark: {
    color: '#B0B0C0',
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
  idPickerDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  idPickerText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#B59A7A',
  },
  idPickerTextDark: {
    color: '#B0B0C0',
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
  sameAsButtonDark: {
    backgroundColor: '#2A2A3A',
  },
  sameAsButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#B59A7A',
  },
  sameAsButtonTextDark: {
    color: '#C4A882',
  },

  saveButton: {
    backgroundColor: '#B59A7A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonDark: {
    backgroundColor: '#8D765B',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  saveButtonTextDark: {
    color: '#FFFFFF',
  },

  // ---- Static info rows ----
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoRowDark: {
    borderBottomColor: '#2A2A3A',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  infoLabelDark: {
    color: '#B0B0C0',
  },
  infoValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionTitleDark: {
    color: '#F0F0F5',
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  editProfileButtonDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  editProfileButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#4B5563',
  },
  editProfileButtonTextDark: {
    color: '#B0B0C0',
  },

  errorText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E11D48',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorTextDark: {
    color: '#FB7185',
  },
  successText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#10B981',
    textAlign: 'center',
    marginBottom: 8,
  },
  successTextDark: {
    color: '#34D399',
  },

  // Custom Alert
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  alertContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 320,
  },
  alertContainerDark: {
    backgroundColor: '#1A1A24',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  alertTitleDark: {
    color: '#F0F0F5',
  },
  alertMessage: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  alertMessageDark: {
    color: '#B0B0C0',
  },
  alertButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  alertButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#B59A7A',
  },
  alertButtonCancel: {
    backgroundColor: '#F3F4F6',
  },
  alertButtonDestructive: {
    backgroundColor: '#E11D48',
  },
  alertButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  alertButtonTextCancel: {
    color: '#6B7280',
  },
  alertButtonTextDestructive: {
    color: '#FFFFFF',
  },
});