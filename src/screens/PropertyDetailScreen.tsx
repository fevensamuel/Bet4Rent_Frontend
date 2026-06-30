// src/screens/PropertyDetailScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { calculateCommission } from '../utils/commission';
import { commonStyles } from '../styles/common';

export default function PropertyDetailScreen({ route, navigation }: any) {
  const listing = route?.params?.listing;
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isDarkMode } = useTheme();

  if (!listing || !listing.id) {
    Alert.alert('Error', 'Property data not found');
    navigation.goBack();
    return null;
  }

  const isFav = isFavorite(listing.id);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images = listing.images && listing.images.length > 0
    ? listing.images.map((img: any) => img.image || img.image_url)
    : listing.image_url
    ? [listing.image_url]
    : ['https://via.placeholder.com/400'];

  // Click image to next
  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleBookNow = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to book this property', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }
    // Navigate to BookingScreen with listing
    navigation.navigate('Booking', { listing });
  };

  const openMaps = () => {
    if (listing.google_maps_link) {
      Linking.openURL(listing.google_maps_link);
    } else {
      Alert.alert('No location available');
    }
  };

  const salePrice = listing.sale_price || 0;
  const commissionBreakdown = calculateCommission(salePrice);
  const rate = commissionBreakdown.percent;
  const commission = Math.round(commissionBreakdown.commission);
  const totalPay = Math.round(commissionBreakdown.total);

  return (
    <ScrollView style={[styles.container, isDarkMode && styles.containerDark]} contentContainerStyle={styles.content}>
      {/* Back button */}
      <TouchableOpacity style={[styles.backBtn, isDarkMode && styles.backBtnDark]} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={isDarkMode ? '#F0F0F5' : '#1F2937'} />
      </TouchableOpacity>

      {/* Main Image with click-to-change */}
      <TouchableOpacity onPress={handleNextImage} activeOpacity={0.9}>
        <Image source={{ uri: images[activeImageIndex] }} style={styles.mainImage} />
        {images.length > 1 && (
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {activeImageIndex + 1} / {images.length}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.favBtn} onPress={() => toggleFavorite(listing)}>
        <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={28} color={isFav ? '#E11D48' : '#fff'} />
      </TouchableOpacity>

      <View style={[styles.details, isDarkMode && styles.detailsDark]}>
        {/* Specs */}
        <View style={styles.specs}>
          <View style={[styles.specItem, isDarkMode && styles.specItemDark]}>
            <Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛏️ {listing.bedrooms} Bed</Text>
          </View>
          <View style={[styles.specItem, isDarkMode && styles.specItemDark]}>
            <Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛁 {listing.bathrooms} Bath</Text>
          </View>
          <View style={[styles.specItem, isDarkMode && styles.specItemDark]}>
            <Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🍳 {listing.kitchen} Kitchen</Text>
          </View>
          <View style={[styles.specItem, isDarkMode && styles.specItemDark]}>
            <Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛋️ {listing.living_room} Living</Text>
          </View>
        </View>

        <Text style={[styles.sectionLabel, isDarkMode && styles.sectionLabelDark]}>PROPERTY DESCRIPTION</Text>
        <Text style={[styles.description, isDarkMode && styles.descriptionDark]}>{listing.description}</Text>

        {/* Landlord */}
        <View style={[styles.landlordSection, isDarkMode && styles.landlordSectionDark]}>
          <Text style={[styles.sectionLabel, isDarkMode && styles.sectionLabelDark]}>PLATFORM LISTED PROPERTY</Text>
          <View style={styles.landlordRow}>
            <View style={styles.landlordAvatar}>
              <Text style={styles.landlordInitial}>{listing.landlord?.display_name?.charAt(0) || 'D'}</Text>
            </View>
            <View style={styles.landlordInfo}>
              <Text style={[styles.landlordName, isDarkMode && styles.landlordNameDark]}>{listing.landlord?.display_name || 'Dawit Yohannes'}</Text>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                <Text style={styles.verifiedText}>VERIFIED HOST</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Address notice */}
        <View style={[styles.mapNotice, isDarkMode && styles.mapNoticeDark]}>
          <Ionicons name="location-outline" size={24} color={isDarkMode ? '#C4A882' : '#B59A7A'} />
          <Text style={[styles.mapNoticeTitle, isDarkMode && styles.mapNoticeTitleDark]}>EXACT ADDRESS UNLOCKS ON PAYMENT</Text>
          <Text style={[styles.mapNoticeText, isDarkMode && styles.mapNoticeTextDark]}>
            For security and scheduling assurance, direct contact is disabled. Verified dynamic navigation links and maps are made available instantly in your "Purchased Assets" panel once paid.
          </Text>
        </View>

        {/* Purchase / Rent Option */}
        <View style={[styles.purchaseSection, isDarkMode && styles.purchaseSectionDark]}>
          <Text style={[styles.purchaseLabel, isDarkMode && styles.purchaseLabelDark]}>RENTAL OPTION</Text>
          <Text style={[styles.purchasePrice, isDarkMode && styles.purchasePriceDark]}>
            {listing.price_per_month?.toLocaleString()} ETB/mo
          </Text>
          <Text style={[styles.commissionDetail, isDarkMode && styles.commissionDetailDark]}>
            +{calculateCommission(listing.price_per_month || 0).percent}% service fee
          </Text>

          {listing.is_sold ? (
            <View style={styles.soldBadge}>
              <Text style={styles.soldText}>SOLD</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.rentBtn} onPress={handleBookNow}>
              <Text style={styles.rentBtnText}>📅 Book Now</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  containerDark: { backgroundColor: '#0A0A0F' },
  content: { paddingBottom: 40 },
  backBtn: {
    position: 'absolute',
    top: 48,
    left: 16,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 30,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backBtnDark: { backgroundColor: '#14141C' },
  favBtn: {
    position: 'absolute',
    top: 48,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 10,
    borderRadius: 30,
    zIndex: 10,
  },
  mainImage: { width: '100%', height: 300, resizeMode: 'cover' },
  imageCounter: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  imageCounterText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  details: { padding: 16 },
  detailsDark: { backgroundColor: '#0A0A0F' },
  specs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  specItem: { backgroundColor: '#F3F4F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  specItemDark: { backgroundColor: '#1A1A24' },
  specText: { fontSize: 12, color: '#6B7280' },
  specTextDark: { color: '#B0B0C0' },
  sectionLabel: { fontSize: 10, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  sectionLabelDark: { color: '#808090' },
  description: { fontSize: 14, color: '#1F2937', marginTop: 4, lineHeight: 22 },
  descriptionDark: { color: '#F0F0F5' },
  landlordSection: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  landlordSectionDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  landlordRow: { flexDirection: 'row', alignItems: 'center' },
  landlordAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FDEBD0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  landlordInitial: { fontSize: 20, fontWeight: 'bold', color: '#B59A7A' },
  landlordInfo: { flex: 1 },
  landlordName: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  landlordNameDark: { color: '#F0F0F5' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  verifiedText: { fontSize: 10, fontWeight: 'bold', color: '#10B981', marginLeft: 4 },
  mapNotice: {
    backgroundColor: '#FDEBD0',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  mapNoticeDark: { backgroundColor: '#1A1A24' },
  mapNoticeTitle: { fontSize: 14, fontWeight: 'bold', color: '#B59A7A', marginTop: 4 },
  mapNoticeTitleDark: { color: '#C4A882' },
  mapNoticeText: { fontSize: 12, color: '#6B7280', textAlign: 'center', marginTop: 4, lineHeight: 18 },
  mapNoticeTextDark: { color: '#B0B0C0' },
  purchaseSection: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },
  purchaseSectionDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  purchaseLabel: { fontSize: 10, fontWeight: 'bold', color: '#9CA3AF', textTransform: 'uppercase' },
  purchaseLabelDark: { color: '#808090' },
  purchasePrice: { fontSize: 24, fontWeight: 'bold', color: '#10B981', marginTop: 4 },
  purchasePriceDark: { color: '#34D399' },
  commissionDetail: { fontSize: 12, color: '#D97706', marginTop: 2 },
  commissionDetailDark: { color: '#F59E0B' },
  soldBadge: {
    backgroundColor: '#1F2937',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  soldText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  rentBtn: { backgroundColor: '#B59A7A', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  rentBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});