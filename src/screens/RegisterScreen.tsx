// src/screens/RegisterScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { UserRole } from '../types';
import { commonStyles } from '../styles/common';

interface RegisterScreenProps {
  onNavigateToLogin: () => void;
}

export default function RegisterScreen({ onNavigateToLogin }: RegisterScreenProps) {
  const { isDarkMode } = useTheme();
  const { register, error, clearError, loading, appMode, setAppMode } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    clearError();
  }, [displayName, email, phone, password, role]);

  const handleSubmit = async () => {
    if (!displayName) { setFormError('Please enter your full name.'); return; }
    if (!email) { setFormError('Please enter your email.'); return; }
    if (!phone) { setFormError('Please enter your phone number.'); return; }
    if (!password) { setFormError('Please enter a password.'); return; }
    setFormError(null);
    await register({ email, display_name: displayName, phone, password, role });
  };

  return (
    <KeyboardAvoidingView
      style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={[styles.logo, isDarkMode && styles.logoDark]}>
              <MaterialIcons name="person-add" size={24} color="white" />
            </View>
            <Text style={[styles.title, isDarkMode && styles.titleDark]}>Create Account</Text>
            <Text style={[styles.subtitle, isDarkMode && styles.subtitleDark]}>Join Bet4Rent as a tenant or landlord</Text>
          </View>
        </View>

        {(error || formError) && (
          <View style={[styles.errorContainer, isDarkMode && styles.errorContainerDark]}>
            <MaterialIcons name="error" size={16} color="#E11D48" />
            <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>{error || formError}</Text>
            {appMode === 'api' && error?.toString().toLowerCase().includes('network') && (
              <TouchableOpacity style={styles.sandboxButton} onPress={() => {
                if (setAppMode) { setAppMode('demo'); clearError(); setFormError(null); }
              }}>
                <Text style={styles.sandboxButtonText}>🏖️ Activate Sandbox Mode</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDarkMode && styles.labelDark]}>Full Name</Text>
            <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
              <MaterialIcons name="person" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholder="Your full name"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                value={displayName}
                onChangeText={setDisplayName}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDarkMode && styles.labelDark]}>Email Address</Text>
            <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
              <MaterialIcons name="email" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholder="example@yourdomain.com"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDarkMode && styles.labelDark]}>Phone Number</Text>
            <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
              <MaterialIcons name="phone" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholder="+251 911 123 456"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDarkMode && styles.labelDark]}>Password</Text>
            <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
              <MaterialIcons name="lock" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, isDarkMode && styles.inputDark]}
                placeholder="••••••••"
                placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, isDarkMode && styles.labelDark]}>Account Type</Text>
            <View style={styles.roleButtons}>
              <Pressable
                style={[styles.roleButton, role === 'customer' && styles.roleButtonActive, isDarkMode && styles.roleButtonDark]}
                onPress={() => setRole('customer')}
              >
                <Text style={[styles.roleButtonText, role === 'customer' && styles.roleButtonTextActive, isDarkMode && styles.roleButtonTextDark]}>
                  👩‍💼 Tenant
                </Text>
              </Pressable>
              <Pressable
                style={[styles.roleButton, role === 'landlord' && styles.roleButtonActive, isDarkMode && styles.roleButtonDark]}
                onPress={() => setRole('landlord')}
              >
                <Text style={[styles.roleButtonText, role === 'landlord' && styles.roleButtonTextActive, isDarkMode && styles.roleButtonTextDark]}>
                  🏡 Landlord
                </Text>
              </Pressable>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled, isDarkMode && styles.submitButtonDark]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <MaterialIcons name="check-circle" size={16} color="white" />
                <Text style={styles.submitButtonText}>Create Account</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, isDarkMode && styles.footerTextDark]}>Already have an account? </Text>
          <TouchableOpacity onPress={onNavigateToLogin}>
            <Text style={[styles.loginLink, isDarkMode && styles.loginLinkDark]}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingVertical: 20, paddingHorizontal: 20 },
  header: { marginBottom: 30, alignItems: 'center' },
  logoContainer: { alignItems: 'center' },
  logo: { width: 56, height: 56, borderRadius: 14, backgroundColor: '#B59A7A', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  logoDark: { backgroundColor: '#8D765B' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  titleDark: { color: '#F0F0F5' },
  subtitle: { fontSize: 12, color: '#9CA3AF' },
  subtitleDark: { color: '#808090' },
  errorContainer: { backgroundColor: '#FEE2E2', borderRadius: 12, padding: 12, marginBottom: 24, borderLeftWidth: 4, borderLeftColor: '#E11D48' },
  errorContainerDark: { backgroundColor: '#1A1A24', borderLeftColor: '#FB7185' },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600', marginTop: 4 },
  errorTextDark: { color: '#FB7185' },
  sandboxButton: { marginTop: 8, backgroundColor: '#B59A7A', padding: 8, borderRadius: 8 },
  sandboxButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 10 },
  formContainer: { marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 9, fontWeight: 'bold', color: '#6B7280', textTransform: 'uppercase', marginBottom: 8, marginLeft: 4, letterSpacing: 0.5 },
  labelDark: { color: '#B0B0C0' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 12 },
  inputWrapperDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, paddingVertical: 12, fontSize: 13, fontWeight: '500', color: '#1F2937' },
  inputDark: { color: '#F0F0F5' },
  roleButtons: { flexDirection: 'row', gap: 8 },
  roleButton: { flex: 1, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, backgroundColor: '#F9FAFB', alignItems: 'center' },
  roleButtonDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  roleButtonActive: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  roleButtonText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  roleButtonTextDark: { color: '#B0B0C0' },
  roleButtonTextActive: { color: 'white' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  footerText: { fontSize: 12, color: '#6B7280' },
  footerTextDark: { color: '#B0B0C0' },
  loginLink: { fontSize: 12, fontWeight: 'bold', color: '#B59A7A' },
  loginLinkDark: { color: '#C4A882' },
  submitButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#B59A7A', paddingVertical: 14, borderRadius: 10 },
  submitButtonDark: { backgroundColor: '#8D765B' },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: 'white', fontSize: 14, fontWeight: 'bold', marginLeft: 8 },
});