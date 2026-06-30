// src/screens/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { commonStyles } from '../styles/common';

export default function LoginScreen({ navigation }: any) {
  const { isDarkMode } = useTheme();
  const { login, error, clearError, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    clearError();
  }, [email, password]);

  const handleSubmit = async () => {
    if (!email) { setFormError('Please enter your email.'); return; }
    if (!password) { setFormError('Please enter your password.'); return; }
    setFormError(null);
    await login({ email, password });
  };

  const handlePreFillAndLogin = async (role: 'customer' | 'landlord') => {
    const demoEmail = role === 'customer' ? 'customer@gmail.com' : 'landlord@gmail.com';
    setEmail(demoEmail);
    setPassword('password123');
    setFormError(null);
    await login({ email: demoEmail, password: 'password123' });
  };

  return (
    <KeyboardAvoidingView
      style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.crestContainer}>
            <View style={[styles.crestIcon, isDarkMode && styles.crestIconDark]}>
              <Feather name="sparkles" size={24} color="#FFFFFF" />
            </View>
            <Text style={[styles.welcomeTitle, isDarkMode && styles.welcomeTitleDark]}>Welcome Back</Text>
            <Text style={[styles.welcomeSubtitle, isDarkMode && styles.welcomeSubtitleDark]}>Sign in to find your perfect home</Text>
          </View>

          {(error || formError) && (
            <View style={[styles.errorContainer, isDarkMode && styles.errorContainerDark]}>
              <Feather name="alert-circle" size={14} color="#E11D48" style={{ marginRight: 6 }} />
              <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>{error || formError}</Text>
            </View>
          )}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[commonStyles.inputLabel, isDarkMode && commonStyles.inputLabelDark]}>Email Address</Text>
              <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
                <Feather name="mail" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
                <TextInput
                  style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                  placeholder="example@yourdomain.com"
                  placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[commonStyles.inputLabel, isDarkMode && commonStyles.inputLabelDark]}>Password</Text>
              <View style={[styles.inputWrapper, isDarkMode && styles.inputWrapperDark]}>
                <Feather name="lock" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.inputIcon} />
                <TextInput
                  style={[commonStyles.input, isDarkMode && commonStyles.inputDark]}
                  placeholder="••••••••"
                  placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="go"
                  onSubmitEditing={handleSubmit}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Feather name={showPassword ? 'eye-off' : 'eye'} size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled, isDarkMode && styles.loginButtonDark]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Feather name="log-in" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.loginButtonText}>Sign In</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={[styles.demoContainer, isDarkMode && styles.demoContainerDark]}>
            <Text style={[styles.demoTitle, isDarkMode && styles.demoTitleDark]}>Quick Instant Demo Logins (Any role)</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity style={[styles.demoButton, isDarkMode && styles.demoButtonDark]} onPress={() => handlePreFillAndLogin('customer')}>
                <Text style={[styles.demoButtonText, isDarkMode && styles.demoButtonTextDark]}>👩‍💼 Tenant Demo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoButton, isDarkMode && styles.demoButtonDark]} onPress={() => handlePreFillAndLogin('landlord')}>
                <Text style={[styles.demoButtonText, isDarkMode && styles.demoButtonTextDark]}>🏡 Landlord Demo</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[styles.footerLink, isDarkMode && styles.footerLinkDark]}>
                Don't have an account? <Text style={[styles.footerLinkUnderline, isDarkMode && styles.footerLinkUnderlineDark]}>Register</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  content: { width: '100%', maxWidth: 400, alignSelf: 'center' },
  crestContainer: { alignItems: 'center', marginBottom: 32 },
  crestIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#B59A7A', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  crestIconDark: { backgroundColor: '#8D765B' },
  welcomeTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  welcomeTitleDark: { color: '#F0F0F5' },
  welcomeSubtitle: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  welcomeSubtitleDark: { color: '#808090' },
  errorContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', padding: 12, borderRadius: 12, marginBottom: 16 },
  errorContainerDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600', color: '#E11D48' },
  errorTextDark: { color: '#FB7185' },
  form: { marginBottom: 24 },
  inputGroup: { marginBottom: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 12 },
  inputWrapperDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  inputIcon: { marginRight: 8 },
  eyeButton: { padding: 4 },
  loginButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#B59A7A', paddingVertical: 14, borderRadius: 12, marginTop: 8 },
  loginButtonDark: { backgroundColor: '#8D765B' },
  loginButtonDisabled: { opacity: 0.5 },
  loginButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  demoContainer: { borderTopWidth: 1, borderTopColor: '#E5E7EB', paddingTop: 16, marginBottom: 24 },
  demoContainerDark: { borderTopColor: '#2A2A3A' },
  demoTitle: { fontSize: 9, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', textAlign: 'center', marginBottom: 12 },
  demoTitleDark: { color: '#808090' },
  demoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  demoButton: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingVertical: 10, alignItems: 'center', marginHorizontal: 4 },
  demoButtonDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  demoButtonText: { fontSize: 12, fontWeight: 'bold', color: '#4B5563' },
  demoButtonTextDark: { color: '#B0B0C0' },
  footer: { alignItems: 'center' },
  footerLink: { fontSize: 12, fontWeight: 'bold', color: '#B59A7A' },
  footerLinkDark: { color: '#C4A882' },
  footerLinkUnderline: { textDecorationLine: 'underline', textDecorationStyle: 'dashed' },
  footerLinkUnderlineDark: { color: '#C4A882' },
});