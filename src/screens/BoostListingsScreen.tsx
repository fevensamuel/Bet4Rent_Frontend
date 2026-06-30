// src/screens/BoostListingsScreen.tsx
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Listing } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { commonStyles } from '../styles/common';

export default function BoostListingsScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const all = await api.getListings();
      if (user) {
        const filtered = all.filter((l) => l.landlord.id === user.id);
        setListings(filtered);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not load your listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, [user]);

  const getFeaturedPrice = (quantity: number): number => {
    if (quantity === 0) return 0;
    if (quantity === 1) return 300;
    if (quantity === 2) return 500;
    if (quantity === 3) return 675;
    if (quantity === 4) return 800;
    return 800 + (quantity - 4) * 180;
  };

  const numSelected = selectedIds.length;
  const finalTotalAmount = getFeaturedPrice(numSelected);
  const rawSubtotal = numSelected * 300;
  const savings = rawSubtotal - finalTotalAmount;

  const handleToggleSelect = (id: string, isFeatured: boolean) => {
    if (isFeatured) return;
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handlePayNow = async () => {
    if (selectedIds.length === 0) return;
    try {
      setProcessing(true);
      setErrorMsg(null);
      const res = await api.initiateFeatured({ listing_ids: selectedIds });
      Alert.alert('Payment Initiated', `Checkout URL: ${res.checkout_url}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment initiation failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <View style={[commonStyles.header, isDarkMode && commonStyles.headerDark]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backButton}>
          <Feather name="arrow-left" size={20} color={isDarkMode ? '#B0B0C0' : '#4B5563'} />
        </TouchableOpacity>
        <View style={commonStyles.headerTitleContainer}>
          <Text style={[commonStyles.headerTitle, isDarkMode && commonStyles.headerTitleDark]}>Promote Listings</Text>
          <Text style={[commonStyles.headerSubtitle, isDarkMode && commonStyles.headerSubtitleDark]}>Featured Campaign Manager</Text>
        </View>
        <TouchableOpacity onPress={fetchMyListings} style={commonStyles.refreshButton}>
          <Feather name="refresh-cw" size={16} color={loading ? '#B59A7A' : (isDarkMode ? '#B0B0C0' : '#6B7280')} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.heroCard, isDarkMode && styles.heroCardDark]}>
          <View style={styles.heroBadge}>
            <Feather name="star" size={7} color="#1F2937" />
            <Text style={styles.heroBadgeText}>RECOMMENDED</Text>
          </View>
          <Text style={[styles.heroTitle, isDarkMode && styles.heroTitleDark]}>Make your listings stand out – get featured</Text>
          <Text style={[styles.heroDesc, isDarkMode && styles.heroDescDark]}>Featured listings appear at the top with a badge. You can feature multiple listings at once and save with bulk discounts.</Text>
        </View>

        {errorMsg && (
          <View style={[styles.errorContainer, isDarkMode && styles.errorContainerDark]}>
            <Feather name="alert-circle" size={14} color="#E11D48" />
            <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>{errorMsg}</Text>
          </View>
        )}

        <View style={[styles.durationCard, isDarkMode && styles.durationCardDark]}>
          <View>
            <Text style={[styles.durationLabel, isDarkMode && styles.durationLabelDark]}>Promotion Duration</Text>
            <Text style={[styles.durationValue, isDarkMode && styles.durationValueDark]}>1 Month (30 Days) campaign</Text>
          </View>
          <View style={[styles.durationBadge, isDarkMode && styles.durationBadgeDark]}>
            <Text style={[styles.durationBadgeText, isDarkMode && styles.durationBadgeTextDark]}>Standard Term</Text>
          </View>
        </View>

        <View style={styles.listingsSection}>
          <View style={styles.listingsHeader}>
            <Text style={[styles.listingsTitle, isDarkMode && styles.listingsTitleDark]}>Your Active Properties</Text>
            <Text style={[styles.listingsSubtitle, isDarkMode && styles.listingsSubtitleDark]}>Select properties to feature</Text>
          </View>

          {loading ? (
            <View style={[commonStyles.loadingContainer, isDarkMode && { backgroundColor: '#0A0A0F' }]}>
              <ActivityIndicator size="large" color="#B59A7A" />
              <Text style={[commonStyles.loadingText, isDarkMode && commonStyles.loadingTextDark]}>Querying Active Catalog...</Text>
            </View>
          ) : listings.length === 0 ? (
            <View style={[commonStyles.emptyContainer, isDarkMode && commonStyles.emptyContainerDark]}>
              <Text style={[commonStyles.emptyTitle, isDarkMode && commonStyles.emptyTitleDark]}>No listings to promote</Text>
              <Text style={commonStyles.emptySubtitle}>You don't have any properties to promote.</Text>
            </View>
          ) : (
            listings.map((l) => {
              const isFeatured = !!l.is_featured;
              const isSelected = selectedIds.includes(l.id);
              const expiryDate = l.featured_until || '2026-07-01';

              return (
                <TouchableOpacity
                  key={l.id}
                  style={[
                    styles.listingItem,
                    isFeatured && styles.listingItemFeatured,
                    isSelected && styles.listingItemSelected,
                    isDarkMode && styles.listingItemDark,
                  ]}
                  onPress={() => handleToggleSelect(l.id, isFeatured)}
                  disabled={isFeatured}
                  activeOpacity={isFeatured ? 0.7 : 0.9}
                >
                  <Image source={{ uri: l.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=240&q=80' }} style={styles.listingThumb} />
                  <View style={styles.listingInfo}>
                    <Text style={[styles.listingTitle, isDarkMode && styles.listingTitleDark]} numberOfLines={1}>{l.title}</Text>
                    <View style={styles.listingMeta}>
                      <Text style={[styles.listingPrice, isDarkMode && styles.listingPriceDark]}>{l.price_per_month.toLocaleString()} ETB / month</Text>
                      {isFeatured ? (
                        <View style={[styles.featuredBadge, isDarkMode && styles.featuredBadgeDark]}>
                          <Feather name="calendar" size={8} color="#B45309" />
                          <Text style={[styles.featuredBadgeText, isDarkMode && styles.featuredBadgeTextDark]}>Active until {expiryDate}</Text>
                        </View>
                      ) : (
                        <Text style={[styles.listingStatus, isDarkMode && styles.listingStatusDark]}>Ready</Text>
                      )}
                    </View>
                  </View>
                  {!isFeatured && (
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && <Feather name="check" size={11} color="#FFFFFF" />}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {numSelected > 0 && (
          <View style={[styles.summaryCard, isDarkMode && styles.summaryCardDark]}>
            <Text style={[styles.summaryTitle, isDarkMode && styles.summaryTitleDark]}>Live Billing Calculations</Text>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, isDarkMode && styles.summaryLabelDark]}>Usage:</Text>
              <Text style={[styles.summaryValue, isDarkMode && styles.summaryValueDark]}>Selected: {numSelected} {numSelected === 1 ? 'listing' : 'listings'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, isDarkMode && styles.summaryLabelDark]}>Cost:</Text>
              <Text style={[styles.summaryValue, isDarkMode && styles.summaryValueDark]}>{finalTotalAmount} ETB {savings > 0 ? `(save ${savings})` : ''}</Text>
            </View>
            {savings > 0 && (
              <View style={[styles.savingsBadge, isDarkMode && styles.savingsBadgeDark]}>
                <Text style={[styles.savingsText, isDarkMode && styles.savingsTextDark]}>Bulk Saving Activated! -{savings} ETB</Text>
              </View>
            )}
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, isDarkMode && styles.totalLabelDark]}>Total Due:</Text>
              <Text style={[styles.totalAmount, isDarkMode && styles.totalAmountDark]}>{finalTotalAmount} ETB</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.payButton, (numSelected === 0 || processing) && styles.payButtonDisabled]}
          onPress={handlePayNow}
          disabled={numSelected === 0 || processing}
        >
          {processing ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.payButtonText}>Securing Checkout Link...</Text>
            </>
          ) : (
            <Text style={styles.payButtonText}>💳 Pay {numSelected > 0 ? `${finalTotalAmount.toLocaleString()} ETB` : ''} Now</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 40 },
  heroCard: { backgroundColor: '#B59A7A', borderRadius: 24, padding: 20, marginBottom: 16 },
  heroCardDark: { backgroundColor: '#8D765B' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FCD34D', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8 },
  heroBadgeText: { fontSize: 8, fontWeight: 'bold', color: '#1F2937', marginLeft: 4, textTransform: 'uppercase' },
  heroTitle: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 8 },
  heroTitleDark: { color: '#FFFFFF' },
  heroDesc: { fontSize: 11, color: '#E0E7FF', lineHeight: 16 },
  heroDescDark: { color: '#D0D0E0' },
  errorContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', padding: 12, borderRadius: 16, marginBottom: 16 },
  errorContainerDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  errorText: { flex: 1, fontSize: 11, fontWeight: 'bold', color: '#E11D48', marginLeft: 8 },
  errorTextDark: { color: '#FB7185' },
  durationCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 16, borderRadius: 16, marginBottom: 16 },
  durationCardDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  durationLabel: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', color: '#9CA3AF' },
  durationLabelDark: { color: '#808090' },
  durationValue: { fontSize: 12, fontWeight: 'bold', color: '#1F2937', marginTop: 4 },
  durationValueDark: { color: '#F0F0F5' },
  durationBadge: { backgroundColor: '#FDEBD0', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  durationBadgeDark: { backgroundColor: '#2A2A3A' },
  durationBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#B59A7A', textTransform: 'uppercase' },
  durationBadgeTextDark: { color: '#C4A882' },
  listingsSection: { marginBottom: 16 },
  listingsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  listingsTitle: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', color: '#9CA3AF' },
  listingsTitleDark: { color: '#808090' },
  listingsSubtitle: { fontSize: 9, fontWeight: 'bold', color: '#6B7280' },
  listingsSubtitleDark: { color: '#B0B0C0' },
  listingItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, padding: 12, marginBottom: 12 },
  listingItemDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  listingItemFeatured: { opacity: 0.65, backgroundColor: '#F9FAFB' },
  listingItemSelected: { borderColor: '#B59A7A', backgroundColor: '#FDFBF7' },
  listingThumb: { width: 56, height: 56, borderRadius: 12, marginRight: 12 },
  listingInfo: { flex: 1 },
  listingTitle: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  listingTitleDark: { color: '#F0F0F5' },
  listingMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  listingPrice: { fontSize: 11, fontWeight: 'bold', color: '#6B7280' },
  listingPriceDark: { color: '#B0B0C0' },
  featuredBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  featuredBadgeDark: { backgroundColor: '#2A2A3A' },
  featuredBadgeText: { fontSize: 8, fontWeight: 'bold', color: '#B45309', marginLeft: 2, textTransform: 'uppercase' },
  featuredBadgeTextDark: { color: '#F59E0B' },
  listingStatus: { fontSize: 10, color: '#9CA3AF' },
  listingStatusDark: { color: '#808090' },
  checkbox: { width: 20, height: 20, borderRadius: 8, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { backgroundColor: '#B59A7A', borderColor: '#B59A7A' },
  summaryCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 16, padding: 16, marginBottom: 16 },
  summaryCardDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  summaryTitle: { fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', color: '#B59A7A', marginBottom: 12 },
  summaryTitleDark: { color: '#C4A882' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  summaryLabel: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  summaryLabelDark: { color: '#B0B0C0' },
  summaryValue: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  summaryValueDark: { color: '#F0F0F5' },
  savingsBadge: { backgroundColor: '#D1FAE5', padding: 8, borderRadius: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  savingsBadgeDark: { backgroundColor: '#064E3B' },
  savingsText: { fontSize: 11, fontWeight: 'bold', color: '#065F46' },
  savingsTextDark: { color: '#34D399' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E5E7EB', paddingTop: 12, marginTop: 4 },
  totalLabel: { fontSize: 12, fontWeight: 'bold', color: '#1F2937' },
  totalLabelDark: { color: '#F0F0F5' },
  totalAmount: { fontSize: 16, fontWeight: 'bold', color: '#B59A7A' },
  totalAmountDark: { color: '#C4A882' },
  payButton: { backgroundColor: '#B59A7A', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  payButtonDisabled: { opacity: 0.4 },
  payButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
});