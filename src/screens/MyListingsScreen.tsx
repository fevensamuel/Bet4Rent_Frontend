// src/screens/MyListingsScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Listing } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { commonStyles } from '../styles/common';

export default function MyListingsScreen() {
  const navigation = useNavigation();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'listings' | 'notifications'>('listings');
  const [notifications, setNotifications] = useState<any[]>([]);

  // Edit states
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPricePerMonth, setEditPricePerMonth] = useState('');
  const [editSalePrice, setEditSalePrice] = useState('');

  // Delete states
  const [deletingListing, setDeletingListing] = useState<Listing | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      const all = await api.getListings();
      if (user) {
        const filtered = all.filter((l) => l.landlord.id === user.id);
        setMyListings(filtered);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = () => {
    // (same mock as before – keep your existing)
  };

  useEffect(() => {
    fetchMyListings();
    loadNotifications();
  }, []);

  const handleEditClick = (listing: Listing) => {
    setEditingListing(listing);
    setEditTitle(listing.title);
    setEditDescription(listing.description);
    setEditPricePerMonth(listing.price_per_month ? String(listing.price_per_month) : '');
    setEditSalePrice(listing.sale_price ? String(listing.sale_price) : '');
  };

  const handleSaveEdit = () => {
    if (!editingListing) return;
    Alert.alert('Success', 'Listing updated (simulated)');
    setEditingListing(null);
    fetchMyListings();
  };

  const handleDeleteConfirm = () => {
    if (!deletingListing) return;
    Alert.alert('Delete', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
          Alert.alert('Success', 'Listing deleted (simulated)');
          setDeletingListing(null);
          fetchMyListings();
        }
      },
    ]);
  };

  // Notification handlers (keep yours)

  return (
    <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <View style={[commonStyles.header, isDarkMode && commonStyles.headerDark]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backButton}>
          <Feather name="arrow-left" size={20} color={isDarkMode ? '#B0B0C0' : '#6B7280'} />
        </TouchableOpacity>
        <View style={commonStyles.headerTitleContainer}>
          <Text style={[commonStyles.headerTitle, isDarkMode && commonStyles.headerTitleDark]}>My Listings</Text>
          <Text style={[commonStyles.headerSubtitle, isDarkMode && commonStyles.headerSubtitleDark]}>Landlord Portal</Text>
        </View>
        <TouchableOpacity onPress={fetchMyListings} style={commonStyles.refreshButton}>
          <Feather name="refresh-cw" size={16} color={loading ? '#B59A7A' : (isDarkMode ? '#B0B0C0' : '#6B7280')} />
        </TouchableOpacity>
      </View>

      <View style={[styles.tabsContainer, isDarkMode && styles.tabsContainerDark]}>
        <TouchableOpacity style={[styles.tab, activeTab === 'listings' && styles.activeTab]} onPress={() => setActiveTab('listings')}>
          <Text style={[styles.tabText, activeTab === 'listings' && styles.activeTabText]}>My Listings ({myListings.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'notifications' && styles.activeTab]} onPress={() => setActiveTab('notifications')}>
          <View style={styles.tabWithIcon}>
            <Feather name="bell" size={14} color={activeTab === 'notifications' ? '#B59A7A' : (isDarkMode ? '#808090' : '#9CA3AF')} />
            <Text style={[styles.tabText, activeTab === 'notifications' && styles.activeTabText]}>Tenant Notices ({notifications.length})</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.tabContent}>
        {activeTab === 'listings' ? (
          <>
            {loading ? (
              <View style={[commonStyles.loadingContainer, isDarkMode && { backgroundColor: '#0A0A0F' }]}>
                <ActivityIndicator size="large" color="#B59A7A" />
                <Text style={[commonStyles.loadingText, isDarkMode && commonStyles.loadingTextDark]}>Collecting Your Properties...</Text>
              </View>
            ) : myListings.length === 0 ? (
              <View style={[commonStyles.emptyContainer, isDarkMode && commonStyles.emptyContainerDark]}>
                <Feather name="layout" size={40} color={isDarkMode ? '#808090' : '#D1D5DB'} />
                <Text style={[commonStyles.emptyTitle, isDarkMode && commonStyles.emptyTitleDark]}>No Listings Yet</Text>
                <Text style={commonStyles.emptySubtitle}>You haven't posted any properties yet.</Text>
              </View>
            ) : (
              <View style={styles.listingsGrid}>
                {myListings.map((listing) => {
                  const photo = listing.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80';
                  const displayStatus = listing.status || 'pending';
                  const statusColors: any = {
                    active: { bg: '#D1FAE5', text: '#065F46', border: '#6EE7B7' },
                    pending: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
                    hidden: { bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' },
                    sold: { bg: '#1F2937', text: '#F3F4F6', border: '#374151' },
                  };
                  const statusLabels: any = {
                    active: 'Active',
                    pending: 'Pending',
                    hidden: 'Hidden',
                    sold: 'Sold',
                  };

                  return (
                    <TouchableOpacity
                      key={listing.id}
                      style={[styles.listingCard, isDarkMode && styles.listingCardDark]}
                      onPress={() => navigation.navigate('PropertyDetail', { listing })}
                      activeOpacity={0.9}
                    >
                      <View style={styles.listingRow}>
                        <Image source={{ uri: photo }} style={styles.listingImage} />
                        <View style={styles.listingInfo}>
                          <View style={styles.listingBadges}>
                            <View style={[styles.categoryBadge, isDarkMode && styles.categoryBadgeDark]}>
                              <Text style={styles.categoryBadgeText}>{listing.category}</Text>
                            </View>
                            {listing.sale_price ? (
                              <View style={styles.purchaseBadge}><Text style={styles.purchaseBadgeText}>🛍️ For Purchase</Text></View>
                            ) : (
                              <View style={styles.rentBadge}><Text style={styles.rentBadgeText}>🔑 For Rent</Text></View>
                            )}
                            {/* Status badge */}
                            <View style={[styles.statusBadge, { backgroundColor: statusColors[displayStatus]?.bg || '#F3F4F6' }]}>
                              <Text style={[styles.statusBadgeText, { color: statusColors[displayStatus]?.text || '#6B7280' }]}>
                                {statusLabels[displayStatus] || displayStatus}
                              </Text>
                            </View>
                          </View>
                          <Text style={[styles.listingTitle, isDarkMode && styles.listingTitleDark]} numberOfLines={1}>
                            {listing.title}
                          </Text>
                          <View style={styles.listingAddress}>
                            <Feather name="map-pin" size={10} color={isDarkMode ? '#808090' : '#9CA3AF'} />
                            <Text style={[styles.listingAddressText, isDarkMode && styles.listingAddressTextDark]}>{listing.city} Area District</Text>
                          </View>
                          <View style={styles.listingPriceRow}>
                            <Text style={styles.listingPriceLabel}>Price</Text>
                            <Text style={styles.listingPriceValue}>
                              {listing.sale_price ? `${listing.sale_price.toLocaleString()} ETB` : `${listing.price_per_month.toLocaleString()} ETB`}
                              {!listing.sale_price && <Text style={styles.perMonth}> /mo</Text>}
                            </Text>
                          </View>
                        </View>
                      </View>
                      {/* Edit/Delete only if active */}
                      {displayStatus === 'active' ? (
                        <View style={styles.listingActions}>
                          <TouchableOpacity style={styles.actionButton} onPress={() => handleEditClick(listing)}>
                            <Text style={styles.actionButtonText}>⚙️ Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.actionButton} onPress={() => setDeletingListing(listing)}>
                            <Text style={styles.actionButtonText}>🗑️ Delete</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <Text style={styles.readOnlyText}>🔒 Read‑Only Status</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          // Notifications tab – keep your existing code
          <View>
            {/* ... your notification code ... */}
          </View>
        )}
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={!!editingListing} transparent animationType="fade">
        <View style={[styles.modalOverlay, isDarkMode && styles.modalOverlayDark]}>
          <View style={[styles.modalCard, isDarkMode && styles.modalCardDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalHeaderTitle, isDarkMode && styles.modalHeaderTitleDark]}>⚙️ Edit Listing</Text>
              <TouchableOpacity onPress={() => setEditingListing(null)}><Feather name="x" size={20} color="#9CA3AF" /></TouchableOpacity>
            </View>
            <TextInput style={[styles.modalInput, isDarkMode && styles.modalInputDark]} placeholder="Title" placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'} value={editTitle} onChangeText={setEditTitle} />
            <TextInput style={[styles.modalInput, styles.modalTextArea, isDarkMode && styles.modalInputDark]} placeholder="Description" placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'} value={editDescription} onChangeText={setEditDescription} multiline numberOfLines={3} />
            <TextInput style={[styles.modalInput, isDarkMode && styles.modalInputDark]} placeholder="Price / mo (ETB)" placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'} value={editPricePerMonth} onChangeText={setEditPricePerMonth} keyboardType="numeric" />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setEditingListing(null)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleSaveEdit}><Text style={styles.modalSaveText}>Save Changes</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal visible={!!deletingListing} transparent animationType="fade">
        <View style={[styles.modalOverlay, isDarkMode && styles.modalOverlayDark]}>
          <View style={[styles.deleteModalCard, isDarkMode && styles.deleteModalCardDark]}>
            <Text style={[styles.deleteModalTitle, isDarkMode && styles.deleteModalTitleDark]}>⚠️ Are you sure?</Text>
            <Text style={[styles.deleteModalDesc, isDarkMode && styles.deleteModalDescDark]}>This will delete <Text style={styles.deleteModalStrong}>"{deletingListing?.title}"</Text> permanently. This action is irreversible.</Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity style={styles.deleteModalCancel} onPress={() => setDeletingListing(null)}><Text style={styles.deleteModalCancelText}>No, Keep</Text></TouchableOpacity>
              <TouchableOpacity style={styles.deleteModalConfirm} onPress={handleDeleteConfirm}><Text style={styles.deleteModalConfirmText}>Yes, Delete</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Photo Viewer Modal */}
      <Modal visible={!!selectedPhoto} transparent animationType="fade">
        <View style={styles.photoModalOverlay}>
          <TouchableOpacity style={styles.photoModalClose} onPress={() => setSelectedPhoto(null)}><Feather name="x" size={24} color="#FFFFFF" /></TouchableOpacity>
          <Image source={{ uri: selectedPhoto || '' }} style={styles.photoModalImage} resizeMode="contain" />
        </View>
      </Modal>
    </View>
  );
}

// Styles – only unique ones (most were already defined)
const styles = StyleSheet.create({
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabsContainerDark: {
    backgroundColor: '#14141C',
    borderBottomColor: '#2A2A3A',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#B59A7A',
  },
  tabText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  activeTabText: {
    color: '#B59A7A',
  },
  tabWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tabContent: {
    padding: 16,
    paddingBottom: 40,
  },
  listingsGrid: {
    gap: 12,
  },
  listingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginBottom: 12,
  },
  listingCardDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  listingRow: { flexDirection: 'row', gap: 12 },
  listingImage: { width: 72, height: 72, borderRadius: 12 },
  listingInfo: { flex: 1 },
  listingBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 4 },
  categoryBadge: { backgroundColor: '#FDEBD0', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4 },
  categoryBadgeDark: { backgroundColor: '#2A2A3A' },
  categoryBadgeText: { fontSize: 8, fontWeight: 'bold', color: '#B59A7A' },
  purchaseBadge: { backgroundColor: '#D1FAE5', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4 },
  purchaseBadgeText: { fontSize: 8, fontWeight: 'bold', color: '#065F46' },
  rentBadge: { backgroundColor: '#FDEBD0', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4 },
  rentBadgeText: { fontSize: 8, fontWeight: 'bold', color: '#B59A7A' },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  statusBadgeText: { fontSize: 8, fontWeight: 'bold' },
  listingTitle: { fontSize: 14, fontWeight: 'bold', color: '#1F2937', marginBottom: 2 },
  listingTitleDark: { color: '#F0F0F5' },
  listingAddress: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  listingAddressText: { fontSize: 10, color: '#6B7280' },
  listingAddressTextDark: { color: '#B0B0C0' },
  listingPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 4 },
  listingPriceLabel: { fontSize: 10, color: '#9CA3AF', fontWeight: 'bold', textTransform: 'uppercase' },
  listingPriceValue: { fontSize: 12, fontWeight: 'bold', color: '#10B981' },
  perMonth: { fontSize: 9, color: '#9CA3AF' },
  listingActions: { flexDirection: 'row', gap: 8, marginTop: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 8 },
  actionButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#F3F4F6', borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB' },
  actionButtonText: { fontSize: 10, fontWeight: 'bold', color: '#4B5563' },
  readOnlyText: { fontSize: 10, fontWeight: 'bold', color: '#9CA3AF', marginTop: 8, textAlign: 'center' },
  // modal styles (keep yours)
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  modalOverlayDark: { backgroundColor: 'rgba(0,0,0,0.8)' },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, width: '100%', maxWidth: 340 },
  modalCardDark: { backgroundColor: '#14141C' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', paddingBottom: 12, marginBottom: 12 },
  modalHeaderTitle: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
  modalHeaderTitleDark: { color: '#F0F0F5' },
  modalInput: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 10, fontSize: 12, marginBottom: 12, color: '#1F2937' },
  modalInputDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A', color: '#F0F0F5' },
  modalTextArea: { height: 80, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', gap: 8 },
  modalCancel: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  modalCancelText: { fontSize: 12, fontWeight: 'bold', color: '#6B7280' },
  modalSave: { flex: 1, backgroundColor: '#B59A7A', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  modalSaveText: { fontSize: 12, fontWeight: 'bold', color: '#FFFFFF' },
  deleteModalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, width: '100%', maxWidth: 320, alignItems: 'center' },
  deleteModalCardDark: { backgroundColor: '#14141C' },
  deleteModalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  deleteModalTitleDark: { color: '#F0F0F5' },
  deleteModalDesc: { fontSize: 12, color: '#6B7280', textAlign: 'center', marginBottom: 16 },
  deleteModalDescDark: { color: '#B0B0C0' },
  deleteModalStrong: { fontWeight: 'bold', color: '#1F2937' },
  deleteModalActions: { flexDirection: 'row', gap: 8, width: '100%' },
  deleteModalCancel: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  deleteModalCancelText: { fontSize: 12, fontWeight: 'bold', color: '#6B7280' },
  deleteModalConfirm: { flex: 1, backgroundColor: '#E11D48', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  deleteModalConfirmText: { fontSize: 12, fontWeight: 'bold', color: '#FFFFFF' },
  photoModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  photoModalClose: { position: 'absolute', top: 40, right: 20, zIndex: 10 },
  photoModalImage: { width: '100%', height: '80%' },
});