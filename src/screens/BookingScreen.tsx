// src/screens/BookingScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { calculateCommission } from '../utils/commission';
import { commonStyles } from '../styles/common';

export default function BookingScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();

  // ✅ Get listing from route params
  const listing = route?.params?.listing;

  // If no listing, go back
  useEffect(() => {
    if (!listing || !listing.id) {
      Alert.alert('Error', 'Property data not found');
      navigation.goBack();
    }
  }, [listing]);

  // Don't render until we have listing
  if (!listing || !listing.id) {
    return null;
  }

  const [months, setMonths] = useState<number>(2);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [confirmAccurate, setConfirmAccurate] = useState(false);

  // Calculate costs
  const pricePerMonth = listing.price_per_month || 0;
  const subtotal = pricePerMonth * months;
  const commissionBreakdown = calculateCommission(subtotal);
  const commission = Math.round(commissionBreakdown.commission);
  const commissionPercent = commissionBreakdown.percent;
  const total = Math.round(commissionBreakdown.total);

  const quickMonths = [2, 3, 4, 6, 12];

  const handleConfirmPay = async () => {
    if (months < 2 || months > 12) {
      setError('Selected months must be between 2 and 12');
      return;
    }
    if (!termsAgreed || !confirmAccurate) {
      setError('Please accept the Terms & Conditions and confirm profile accuracy.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      // Create booking
      const booking = await api.createBooking({
        listing_id: listing.id,
        months: months,
      });
      // Initiate payment (mock or real)
      const paymentResponse = await api.initiatePayment(booking.id);
      // ✅ Navigate to PaymentWebView with checkout URL and booking ID
      navigation.navigate('PaymentWebView', {
        checkoutUrl: paymentResponse.checkout_url,
        bookingId: booking.id,
        paymentType: 'booking',
      });
    } catch (err: any) {
      setError(err?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[commonStyles.container, isDarkMode && commonStyles.containerDark]} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={isDarkMode ? '#F0F0F5' : '#1F2937'} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>Monthly Rental</Text>
          <Text style={[styles.headerSubtitle, isDarkMode && styles.headerSubtitleDark]} numberOfLines={1}>
            {listing.title}
          </Text>
        </View>
      </View>

      {/* Property Info */}
      <View style={[styles.card, isDarkMode && styles.cardDark]}>
        <Image
          source={{ uri: listing.image_url || 'https://via.placeholder.com/100' }}
          style={styles.listingImage}
        />
        <View style={styles.cardContent}>
          <View style={[styles.categoryBadge, isDarkMode && styles.categoryBadgeDark]}>
            <Text style={[styles.categoryBadgeText, isDarkMode && styles.categoryBadgeTextDark]}>{listing.category || 'Property'}</Text>
          </View>
          <Text style={[styles.cardTitle, isDarkMode && styles.cardTitleDark]} numberOfLines={1}>
            {listing.title}
          </Text>
          <Text style={[styles.cardPrice, isDarkMode && styles.cardPriceDark]}>
            {pricePerMonth?.toLocaleString()} ETB/month
          </Text>
        </View>
      </View>

      {/* Duration Selector */}
      <View style={[styles.card, isDarkMode && styles.cardDark]}>
        <Text style={[styles.sectionLabel, isDarkMode && styles.sectionLabelDark]}>
          <Ionicons name="calendar-outline" size={14} color={isDarkMode ? '#C4A882' : '#2D6A4F'} /> Rental Duration (Months)
        </Text>
        <View style={styles.durationRow}>
          <Text style={[styles.durationLabel, isDarkMode && styles.durationLabelDark]}>Choose Duration:</Text>
          <Text style={[styles.durationValue, isDarkMode && styles.durationValueDark]}>{months} Months</Text>
        </View>

        {/* Slider */}
        <View style={styles.sliderContainer}>
          <Text style={[styles.sliderMin, isDarkMode && styles.sliderMinDark]}>2</Text>
          <Slider
            style={styles.slider}
            minimumValue={2}
            maximumValue={12}
            step={1}
            value={months}
            onValueChange={setMonths}
            minimumTrackTintColor={isDarkMode ? '#C4A882' : '#B59A7A'}
            maximumTrackTintColor={isDarkMode ? '#2A2A3A' : '#ccc'}
            thumbTintColor={isDarkMode ? '#C4A882' : '#B59A7A'}
          />
          <Text style={[styles.sliderMax, isDarkMode && styles.sliderMaxDark]}>12</Text>
        </View>

        {/* Quick buttons */}
        <View style={styles.quickButtons}>
          {quickMonths.map((num) => (
            <TouchableOpacity
              key={num}
              style={[styles.quickButton, months === num && styles.quickButtonActive, isDarkMode && styles.quickButtonDark]}
              onPress={() => setMonths(num)}
            >
              <Text style={[styles.quickButtonText, months === num && styles.quickButtonTextActive, isDarkMode && styles.quickButtonTextDark]}>
                {num} Months
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error && (
          <View style={[styles.errorBox, isDarkMode && styles.errorBoxDark]}>
            <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>⚠️ {error}</Text>
          </View>
        )}
      </View>

      {/* Invoice Breakdown */}
      <View style={[styles.card, isDarkMode && styles.cardDark]}>
        <Text style={[styles.sectionLabel, isDarkMode && styles.sectionLabelDark]}>
          <Ionicons name="document-text-outline" size={14} color={isDarkMode ? '#C4A882' : '#2D6A4F'} /> Invoice Breakdown
        </Text>
        <View style={styles.breakdownRow}>
          <Text style={[styles.breakdownLabel, isDarkMode && styles.breakdownLabelDark]}>Rent Price Per Month</Text>
          <Text style={[styles.breakdownValue, isDarkMode && styles.breakdownValueDark]}>{pricePerMonth.toLocaleString()} ETB</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={[styles.breakdownLabel, isDarkMode && styles.breakdownLabelDark]}>Subtotal ({months} Months)</Text>
          <Text style={[styles.breakdownValue, isDarkMode && styles.breakdownValueDark]}>{subtotal.toLocaleString()} ETB</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={[styles.breakdownLabel, isDarkMode && styles.breakdownLabelDark]}>Service Commission ({commissionPercent}%)</Text>
          <Text style={[styles.breakdownValue, isDarkMode && styles.breakdownValueDark]}>{commission.toLocaleString()} ETB</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, isDarkMode && styles.totalLabelDark]}>Total Payable Amount</Text>
          <Text style={[styles.totalValue, isDarkMode && styles.totalValueDark]}>{total.toLocaleString()} ETB</Text>
        </View>
      </View>

      {/* Terms */}
      <View style={[styles.termsContainer, isDarkMode && styles.termsContainerDark]}>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setTermsAgreed(!termsAgreed)}
        >
          <View style={[styles.checkbox, termsAgreed && styles.checkboxChecked, isDarkMode && styles.checkboxDark]}>
            {termsAgreed && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
          <Text style={[styles.checkboxLabel, isDarkMode && styles.checkboxLabelDark]}>
            I agree to the Terms & Conditions (including the 3-day refund policy). *
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setConfirmAccurate(!confirmAccurate)}
        >
          <View style={[styles.checkbox, confirmAccurate && styles.checkboxChecked, isDarkMode && styles.checkboxDark]}>
            {confirmAccurate && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
          <Text style={[styles.checkboxLabel, isDarkMode && styles.checkboxLabelDark]}>
            I confirm my profile information is accurate.
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pay Button */}
      <TouchableOpacity
        style={[styles.payButton, loading && styles.payButtonDisabled, isDarkMode && styles.payButtonDark]}
        onPress={handleConfirmPay}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={[styles.payButtonText, isDarkMode && styles.payButtonTextDark]}>
            Book & Pay {total.toLocaleString()} ETB
          </Text>
        )}
      </TouchableOpacity>
      <Text style={[styles.secureText, isDarkMode && styles.secureTextDark]}>
        🔒 Secure Checkout Process powered by Chapa / Telebirr
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backButton: { padding: 8, backgroundColor: '#fff', borderRadius: 12, marginRight: 12 },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1B4332' },
  headerTitleDark: { color: '#F0F0F5' },
  headerSubtitle: { fontSize: 12, color: '#666' },
  headerSubtitleDark: { color: '#B0B0C0' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardDark: {
    backgroundColor: '#14141C',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  listingImage: { width: 60, height: 60, borderRadius: 12, marginRight: 12 },
  cardContent: { flex: 1 },
  categoryBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  categoryBadgeDark: {
    backgroundColor: '#1A1A24',
  },
  categoryBadgeText: { fontSize: 9, fontWeight: 'bold', color: '#2D6A4F' },
  categoryBadgeTextDark: { color: '#34D399' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#1B4332', marginTop: 4 },
  cardTitleDark: { color: '#F0F0F5' },
  cardPrice: { fontSize: 12, fontWeight: 'bold', color: '#2D6A4F', marginTop: 2 },
  cardPriceDark: { color: '#34D399' },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', color: '#555', marginBottom: 12 },
  sectionLabelDark: { color: '#B0B0C0' },
  durationRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  durationLabel: { fontSize: 12, color: '#666' },
  durationLabelDark: { color: '#B0B0C0' },
  durationValue: { fontSize: 14, fontWeight: 'bold', color: '#2D6A4F' },
  durationValueDark: { color: '#34D399' },
  sliderContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  slider: { flex: 1, height: 40, marginHorizontal: 8 },
  sliderMin: { fontSize: 12, color: '#999' },
  sliderMinDark: { color: '#808090' },
  sliderMax: { fontSize: 12, color: '#999' },
  sliderMaxDark: { color: '#808090' },
  quickButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quickButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginRight: 6,
  },
  quickButtonDark: {
    backgroundColor: '#1A1A24',
  },
  quickButtonActive: { backgroundColor: '#B59A7A' },
  quickButtonText: { fontSize: 12, color: '#555' },
  quickButtonTextDark: { color: '#B0B0C0' },
  quickButtonTextActive: { color: '#fff' },
  errorBox: { padding: 12, backgroundColor: '#FEE2E2', borderRadius: 8, marginTop: 8 },
  errorBoxDark: { backgroundColor: '#1A1A24' },
  errorText: { fontSize: 12, color: '#EF4444' },
  errorTextDark: { color: '#FB7185' },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  breakdownLabel: { fontSize: 12, color: '#666' },
  breakdownLabelDark: { color: '#B0B0C0' },
  breakdownValue: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  breakdownValueDark: { color: '#F0F0F5' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalRowDark: { borderTopColor: '#2A2A3A' },
  totalLabel: { fontSize: 14, fontWeight: 'bold', color: '#1B4332' },
  totalLabelDark: { color: '#F0F0F5' },
  totalValue: { fontSize: 16, fontWeight: 'bold', color: '#2D6A4F' },
  totalValueDark: { color: '#34D399' },
  termsContainer: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16 },
  termsContainerDark: { backgroundColor: '#14141C', borderWidth: 1, borderColor: '#2A2A3A' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxDark: { borderColor: '#2A2A3A' },
  checkboxChecked: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  checkboxLabel: { fontSize: 11, color: '#333', flex: 1 },
  checkboxLabelDark: { color: '#F0F0F5' },
  payButton: {
    backgroundColor: '#B59A7A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  payButtonDark: { backgroundColor: '#8D765B' },
  payButtonDisabled: { opacity: 0.6 },
  payButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  payButtonTextDark: { color: '#FFFFFF' },
  secureText: { fontSize: 10, color: '#999', textAlign: 'center' },
  secureTextDark: { color: '#808090' },
});