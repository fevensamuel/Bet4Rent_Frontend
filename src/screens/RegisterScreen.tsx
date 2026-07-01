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
  Alert,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface RegisterScreenProps {
  onNavigateToLogin: () => void;
}

export default function RegisterScreen({ onNavigateToLogin }: RegisterScreenProps) {
  const { register, error, clearError, loading } = useAuth();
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

    try {
      await register({
        email,
        display_name: displayName,
        phone,
        password,
        role,
      });
      // Registration success – AuthContext will handle navigation.
    } catch (err: any) {
      // Handle duplicate email error
      if (err.response?.data?.email) {
        setFormError('An account with this email already exists. Please login.');
      } else if (err.response?.data?.detail) {
        setFormError(err.response.data.detail);
      } else {
        setFormError(err?.message || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <MaterialIcons name="person-add" size={24} color="white" />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join House Finder as a tenant or landlord</Text>
          </View>
        </View>

        {/* Error Message */}
        {(error || formError) && (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error" size={16} color="#E11D48" />
            <Text style={styles.errorText}>{error || formError}</Text>
          </View>
        )}

        {/* Form */}
        <View style={styles.formContainer}>
          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="person" size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor="#9CA3AF"
                value={displayName}
                onChangeText={setDisplayName}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="email" size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="example@yourdomain.com"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="phone" size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="+251 911 123 456"
                placeholderTextColor="#9CA3AF"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="lock" size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons 
                  name={showPassword ? 'eye' : 'eye-off'} 
                  size={16} 
                  color="#9CA3AF" 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Role Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Account Type</Text>
            <View style={styles.roleButtons}>
              <Pressable
                style={[styles.roleButton, role === 'customer' && styles.roleButtonActive]}
                onPress={() => setRole('customer')}
              >
                <Text style={[styles.roleButtonText, role === 'customer' && styles.roleButtonTextActive]}>
                  👩‍💼 Tenant
                </Text>
              </Pressable>
              <Pressable
                style={[styles.roleButton, role === 'landlord' && styles.roleButtonActive]}
                onPress={() => setRole('landlord')}
              >
                <Text style={[styles.roleButtonText, role === 'landlord' && styles.roleButtonTextActive]}>
                  🏡 Landlord
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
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

        {/* Login Link */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={onNavigateToLogin}>
            <Text style={styles.loginLink}>Sign In</Text>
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