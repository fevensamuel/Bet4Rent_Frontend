// src/screens/MyBookingsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { RefundRequestModal } from '../components/RefundRequestModal';
import { calculateCommission } from '../utils/commission';

export default function MyBookingsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refundItem, setRefundItem] = useState<any | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (e) {
      console.error('Error fetching bookings', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleOpenMaps = (url?: string) => {
    if (url) {
      Linking.openURL(url).catch(() => Alert.alert('Error', 'Cannot open maps.'));
    } else {
      Alert.alert('Unavailable', 'Navigation coordinates are currently unavailable.');
    }
  };

  const isWithin3Days = (dateStr?: string) => {
    if (!dateStr) return true;
    const created = new Date(dateStr).getTime();
    const now = Date.now();
    const diffDays = (now - created) / (1000 * 3600 * 24);
    return diffDays <= 3;
  };

 

  const renderBooking = (booking: any) => {
    const isPaid = booking.status === 'paid' || booking.status === 'completed';
    const originalStart = booking.start_date?.split('T')[0] || 'N/A';
    const originalEnd = booking.end_date?.split('T')[0] || 'N/A';
    const isCancellable = isPaid && booking.status === 'paid';

    return (
      <View key={booking.id} style={[styles.bookingCard, isDarkMode && styles.bookingCardDark]}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={[styles.cardTitle, isDarkMode && styles.cardTitleDark]} numberOfLines={1}>
              {booking.listing_title}
            </Text>
            <Text style={[styles.cardRef, isDarkMode && styles.cardRefDark]}>REF: {booking.tx_ref}</Text>
            {booking.listing_address && (
              <View style={styles.addressContainer}>
                <Feather name="map-pin" size={12} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                <Text style={[styles.addressText, isDarkMode && styles.addressTextDark]}>{booking.listing_address}</Text>
              </View>
            )}
          </View>
          <View
            style={[
              styles.statusBadge,
              isPaid ? styles.statusPaid : styles.statusPending,
              isDarkMode && (isPaid ? styles.statusPaidDark : styles.statusPendingDark),
            ]}
          >
            <Text style={[styles.statusText, isDarkMode && styles.statusTextDark]}>{booking.status}</Text>
          </View>
        </View>

        {/* Dates */}
        <View style={[styles.dateRangeContainer, isDarkMode && styles.dateRangeContainerDark]}>
          <Feather name="calendar" size={14} color={isDarkMode ? '#C4A882' : '#B59A7A'} />
          <Text style={[styles.dateRangeText, isDarkMode && styles.dateRangeTextDark]}>
            {originalStart} ➔ {originalEnd}{' '}
            {booking.months ? `(${booking.months} mo)` : ''}
          </Text>
        </View>

        {/* Amount */}
        <View style={[styles.amountContainer, isDarkMode && styles.amountContainerDark]}>
          <Text style={[styles.amountLabel, isDarkMode && styles.amountLabelDark]}>Rent + Services Transaction</Text>
          <Text style={[styles.amountValue, isDarkMode && styles.amountValueDark]}>
            {booking.total_amount?.toLocaleString() || '0'} ETB Paid
          </Text>
        </View>

        {/* Actions */}
        {isPaid ? (
          <View style={styles.actionsContainer}>
            {booking.google_maps_link ? (
              <TouchableOpacity
                style={[styles.mapButton, isDarkMode && styles.mapButtonDark]}
                onPress={() => handleOpenMaps(booking.google_maps_link)}
              >
                <Text style={[styles.mapButtonText, isDarkMode && styles.mapButtonTextDark]}>🗺️ View Location</Text>
              </TouchableOpacity>
            ) : (
              <Text style={[styles.noCoordsText, isDarkMode && styles.noCoordsTextDark]}>
                Coordinates Unavailable
              </Text>
            )}

            {isWithin3Days(booking.created_at) && (
              <TouchableOpacity
                style={[styles.refundButton, isDarkMode && styles.refundButtonDark]}
                onPress={() =>
                  setRefundItem({
                    id: booking.id,
                    title: booking.listing_title,
                    amount: booking.total_amount,
                    type: 'booking',
                    image: booking.listing_image || '',
                    landlordId: booking.landlord_id || 'landlord-1',
                    landlordName: 'Dawit Yohannes',
                  })
                }
              >
                <Feather name="shield" size={14} color="#E11D48" />
                <Text style={[styles.refundButtonText, isDarkMode && styles.refundButtonTextDark]}>
                  Request Refund (3-Day)
                </Text>
              </TouchableOpacity>
            )}

            {isCancellable && (
              <TouchableOpacity
                style={[styles.cancelButton, isDarkMode && styles.cancelButtonDark]}
                onPress={() => handleCancelBooking(booking)}
                disabled={actionLoading === booking.id}
              >
                {actionLoading === booking.id ? (
                  <ActivityIndicator size="small" color="#E11D48" />
                ) : (
                  <Text style={[styles.cancelButtonText, isDarkMode && styles.cancelButtonTextDark]}>
                    ✕ Cancel Booking
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <Text style={[styles.coordsUnlocked, isDarkMode && styles.coordsUnlockedDark]}>
              ✓ Navigation Coordinates Unlocked
            </Text>
          </View>
        ) : (
          <View style={[styles.pendingPaymentContainer, isDarkMode && styles.pendingPaymentContainerDark]}>
            <Feather name="alert-circle" size={14} color="#D97706" />
            <Text style={[styles.pendingPaymentText, isDarkMode && styles.pendingPaymentTextDark]}>
              Payment verification is incomplete. Google Map coordinates remain locked until payment has settled.
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      {/* Header */}
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={20} color={isDarkMode ? '#F0F0F5' : '#6B7280'} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>My Bookings</Text>
          <Text style={[styles.headerSubtitle, isDarkMode && styles.headerSubtitleDark]}>Rent & Booking History Logs</Text>
        </View>
        <TouchableOpacity onPress={fetchBookings} style={styles.refreshButton}>
          <Feather name="refresh-cw" size={16} color={loading ? '#B59A7A' : (isDarkMode ? '#808090' : '#6B7280')} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B59A7A" />
            <Text style={[styles.loadingText, isDarkMode && styles.loadingTextDark]}>Load Bookings...</Text>
          </View>
        ) : bookings.length === 0 ? (
          <View style={[styles.emptyContainer, isDarkMode && styles.emptyContainerDark]}>
            <View style={[styles.emptyIconWrapper, isDarkMode && styles.emptyIconWrapperDark]}>
              <Feather name="calendar" size={28} color="#B59A7A" />
            </View>
            <Text style={[styles.emptyTitle, isDarkMode && styles.emptyTitleDark]}>No Booking History</Text>
            <Text style={[styles.emptySubtitle, isDarkMode && styles.emptySubtitleDark]}>
              Select verified properties from the home screen to schedule and book directly.
            </Text>
          </View>
        ) : (
          bookings.map(renderBooking)
        )}
      </ScrollView>

      {/* Refund Modal */}
      {refundItem && (
        <RefundRequestModal
          isOpen={!!refundItem}
          onClose={() => setRefundItem(null)}
          item={refundItem}
          onSuccess={() => setRefundItem(null)}
        />
      )}
    </View>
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