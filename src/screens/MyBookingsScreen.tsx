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
import { useTheme } from '../context/ThemeContext';
import { Booking } from '../types';
import { api } from '../services/api';
import { RefundRequestModal } from '../components/RefundRequestModal';
import { commonStyles } from '../styles/common';

export default function MyBookingsScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refundItem, setRefundItem] = useState<any | null>(null);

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

  return (
    <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <View style={[commonStyles.header, isDarkMode && commonStyles.headerDark]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backButton}>
          <Feather name="arrow-left" size={20} color={isDarkMode ? '#B0B0C0' : '#6B7280'} />
        </TouchableOpacity>
        <View style={commonStyles.headerTitleContainer}>
          <Text style={[commonStyles.headerTitle, isDarkMode && commonStyles.headerTitleDark]}>My Bookings</Text>
          <Text style={[commonStyles.headerSubtitle, isDarkMode && commonStyles.headerSubtitleDark]}>Rent & Booking History Logs</Text>
        </View>
        <TouchableOpacity onPress={fetchBookings} style={commonStyles.refreshButton}>
          <Feather name="refresh-cw" size={16} color={loading ? '#B59A7A' : (isDarkMode ? '#B0B0C0' : '#6B7280')} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {loading ? (
          <View style={[commonStyles.loadingContainer, isDarkMode && { backgroundColor: '#0A0A0F' }]}>
            <ActivityIndicator size="large" color="#B59A7A" />
            <Text style={[commonStyles.loadingText, isDarkMode && commonStyles.loadingTextDark]}>Load Bookings...</Text>
          </View>
        ) : bookings.length === 0 ? (
          <View style={[commonStyles.emptyContainer, isDarkMode && commonStyles.emptyContainerDark]}>
            <View style={[commonStyles.emptyIconWrapper, isDarkMode && commonStyles.emptyIconWrapperDark]}>
              <Feather name="calendar" size={28} color="#B59A7A" />
            </View>
            <Text style={[commonStyles.emptyTitle, isDarkMode && commonStyles.emptyTitleDark]}>No Booking History</Text>
            <Text style={commonStyles.emptySubtitle}>Select verified properties from the home screen to schedule and book directly.</Text>
          </View>
        ) : (
          bookings.map((booking) => {
            const isPaid = booking.status === 'paid' || booking.status === 'completed';
            const originalStart = booking.start_date?.split('T')[0] || 'N/A';
            const originalEnd = booking.end_date?.split('T')[0] || 'N/A';

            return (
              <View key={booking.id} style={[styles.bookingCard, isDarkMode && styles.bookingCardDark]}>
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
                  <View style={[commonStyles.statusBadge, isPaid ? commonStyles.statusPaid : commonStyles.statusPending]}>
                    <Text style={commonStyles.statusText}>{booking.status}</Text>
                  </View>
                </View>

                <View style={[styles.dateRangeContainer, isDarkMode && styles.dateRangeContainerDark]}>
                  <Feather name="calendar" size={14} color="#B59A7A" />
                  <Text style={[styles.dateRangeText, isDarkMode && styles.dateRangeTextDark]}>
                    {originalStart} ➔ {originalEnd}{' '}
                    {booking.months ? `(${booking.months} mo)` : ''}
                  </Text>
                </View>

                <View style={[styles.amountContainer, isDarkMode && styles.amountContainerDark]}>
                  <Text style={[styles.amountLabel, isDarkMode && styles.amountLabelDark]}>Rent + Services Transaction</Text>
                  <Text style={[styles.amountValue, isDarkMode && styles.amountValueDark]}>
                    {booking.total_amount?.toLocaleString() || '0'} ETB Paid
                  </Text>
                </View>

                {isPaid ? (
                  <View style={styles.actionsContainer}>
                    {booking.google_maps_link ? (
                      <TouchableOpacity style={[styles.mapButton, isDarkMode && styles.mapButtonDark]} onPress={() => handleOpenMaps(booking.google_maps_link)}>
                        <Text style={styles.mapButtonText}>🗺️ View Location</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={[styles.noCoordsText, isDarkMode && styles.noCoordsTextDark]}>Coordinates Unavailable for this Listing</Text>
                    )}

                    {isWithin3Days(booking.created_at) && (
                      <TouchableOpacity style={[styles.refundButton, isDarkMode && styles.refundButtonDark]} onPress={() => setRefundItem({
                        id: booking.id,
                        title: booking.listing_title,
                        amount: booking.total_amount,
                        type: 'booking',
                        image: booking.listing_image || '',
                        landlordId: booking.landlord_id || 'landlord-1',
                        landlordName: 'Dawit Yohannes',
                      })}>
                        <Feather name="shield" size={14} color="#E11D48" />
                        <Text style={styles.refundButtonText}>Request Refund (3-Day Policy)</Text>
                      </TouchableOpacity>
                    )}

                    <Text style={[styles.coordsUnlocked, isDarkMode && styles.coordsUnlockedDark]}>✓ Navigation Coordinates Unlocked</Text>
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
          })
        )}
      </ScrollView>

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
  listContainer: { padding: 16, paddingBottom: 40 },
  bookingCard: { backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', padding: 16, marginBottom: 16 },
  bookingCardDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitleContainer: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
  cardTitleDark: { color: '#F0F0F5' },
  cardRef: { fontSize: 9, fontFamily: 'monospace', color: '#9CA3AF', marginTop: 2 },
  cardRefDark: { color: '#808090' },
  addressContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  addressText: { fontSize: 10, color: '#6B7280', fontWeight: 'bold', marginLeft: 2 },
  addressTextDark: { color: '#B0B0C0' },
  dateRangeContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, marginTop: 12 },
  dateRangeContainerDark: { backgroundColor: '#1A1A24' },
  dateRangeText: { fontSize: 12, fontWeight: 'bold', color: '#4B5563', marginLeft: 8 },
  dateRangeTextDark: { color: '#B0B0C0' },
  amountContainer: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F9FAFB', padding: 10, borderRadius: 12, marginTop: 8 },
  amountContainerDark: { backgroundColor: '#1A1A24' },
  amountLabel: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  amountLabelDark: { color: '#B0B0C0' },
  amountValue: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  amountValueDark: { color: '#F0F0F5' },
  actionsContainer: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12 },
  mapButton: { backgroundColor: '#374151', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  mapButtonDark: { backgroundColor: '#2A2A3A' },
  mapButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  noCoordsText: { textAlign: 'center', fontSize: 10, color: '#9CA3AF', fontWeight: 'bold', borderWidth: 1, borderStyle: 'dashed', borderColor: '#E5E7EB', paddingVertical: 8, borderRadius: 12 },
  noCoordsTextDark: { color: '#808090', borderColor: '#2A2A3A' },
  refundButton: { flexDirection: 'row', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', paddingVertical: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  refundButtonDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  refundButtonText: { color: '#E11D48', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginLeft: 6 },
  coordsUnlocked: { textAlign: 'center', fontSize: 8, color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase', marginTop: 8 },
  coordsUnlockedDark: { color: '#808090' },
  pendingPaymentContainer: { flexDirection: 'row', backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', padding: 10, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  pendingPaymentContainerDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  pendingPaymentText: { flex: 1, fontSize: 9, fontWeight: 'bold', color: '#B45309', marginLeft: 6 },
  pendingPaymentTextDark: { color: '#F59E0B' },
});