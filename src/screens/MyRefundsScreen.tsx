import React, { useState, useEffect } from 'react';
import { commonStyles } from '../styles/common';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { RefundRequest, RefundStatus } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface MyRefundsScreenProps {
  onBack: () => void;
}

export default function MyRefundsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhotos, setSelectedPhotos] = useState<{ title: string; photos: string[] } | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [adminView, setAdminView] = useState(user?.role === 'admin');
  

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const data = await api.getMyRefunds();
      setRefunds(data);
    } catch (e) {
      console.error('Error loading refunds', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  const handleAdminAction = async (refundId: string, status: RefundStatus) => {
    try {
      setActionLoading(refundId);
      await api.updateRefundStatus(refundId, status);
      await fetchRefunds();
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: RefundStatus) => {
    switch (status) {
      case 'pending':
        return (
          <View style={[commonStyles.statusBadgeRefund, commonStyles.statusPendingRefund]}>
            <Feather name="clock" size={10} color="#B45309" style={{ marginRight: 4 }} />
            <Text style={[commonStyles.statusTextRefund, commonStyles.statusTextPending]}>Pending Admin Review</Text>
          </View>
        );
      case 'approved':
        return (
          <View style={[commonStyles.statusBadgeRefund, commonStyles.statusApproved]}>
            <Feather name="check-circle" size={10} color="#065F46" style={{ marginRight: 4 }} />
            <Text style={[commonStyles.statusTextRefund, commonStyles.statusTextApproved]}>Approved</Text>
          </View>
        );
      case 'denied':
        return (
          <View style={[commonStyles.statusBadgeRefund, commonStyles.statusDenied]}>
            <Feather name="x-circle" size={10} color="#991B1B" style={{ marginRight: 4 }} />
            <Text style={[commonStyles.statusTextRefund, commonStyles.statusTextDenied]}>Denied</Text>
          </View>
        );
      case 'completed':
        return (
          <View style={[commonStyles.statusBadgeRefund, commonStyles.statusCompleted]}>
            <Feather name="check-circle" size={10} color="#1E40AF" style={{ marginRight: 4 }} />
            <Text style={[commonStyles.statusTextRefund, commonStyles.statusTextCompleted]}>Refund Completed</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={commonStyles.container}>
      {/* Header */}
      <View style={commonStyles.header}>
         <TouchableOpacity onPress={() => navigation.goBack()} style={commonStyles.backButton}>
          <Feather name="arrow-left" size={20} color="#6B7280" />
        </TouchableOpacity>
        <View style={commonStyles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <Feather name="alert-triangle" size={18} color="#E11D48" />
            <Text style={commonStyles.headerTitle}>My Refunds & Disputes</Text>
          </View>
          <Text style={commonStyles.headerSubtitle}>3-Day Misleading Photo Claims</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[commonStyles.adminToggle, adminView && commonStyles.adminToggleActive]}
            onPress={() => setAdminView(!adminView)}
          >
            <Text style={[commonStyles.adminToggleText, adminView && commonStyles.adminToggleTextActive]}>
              {adminView ? '👔 Admin' : '👤 Customer'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={fetchRefunds} style={commonStyles.refreshButton}>
            <Feather name="refresh-cw" size={16} color={loading ? '#B59A7A' : '#6B7280'} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.listContainer}>
        {/* Admin Banner */}
        {adminView && (
          <View style={commonStyles.adminBanner}>
            <Feather name="alert-triangle" size={14} color="#F43F5E" />
            <Text style={commonStyles.adminBannerTitle}>Admin Side – Refund Review</Text>
            <Text style={commonStyles.adminBannerDesc}>
              Review submitted dispute photos inline. On approval, the landlord is notified and charged the full customer payment (including commission penalty).
            </Text>
          </View>
        )}

        {loading ? (
          <View style={commonStyles.loadingContainer}>
            <ActivityIndicator size="large" color="#B59A7A" />
            <Text style={commonStyles.loadingText}>Loading Dispute Claims...</Text>
          </View>
        ) : refunds.length === 0 ? (
          <View style={commonStyles.emptyContainer}>
            <View style={commonStyles.emptyIconWrapper}>
              <Feather name="alert-triangle" size={32} color="#9CA3AF" />
            </View>
            <Text style={commonStyles.emptyTitle}>No Refund Claims</Text>
            <Text style={commonStyles.emptySubtitle}>
              You haven't requested any dispute refunds. Refund claims filed within 3 days of payment appear here.
            </Text>
          </View>
        ) : (
          refunds.map((ref) => (
            <View key={ref.id} style={styles.refundCard}>
              <View style={styles.refundHeader}>
                <View style={styles.refundHeaderLeft}>
                  {ref.listing_image && (
                    <Image source={{ uri: ref.listing_image }} style={styles.refundImage} />
                  )}
                  <View>
                    <Text style={styles.refundId}>DISPUTE ID: {ref.id}</Text>
                    <Text style={styles.refundTitle}>{ref.listing_title}</Text>
                    <Text style={styles.refundMeta}>
                      Type: {ref.item_type} • Filed: {ref.created_at ? new Date(ref.created_at).toLocaleDateString() : 'Recent'}
                    </Text>
                  </View>
                </View>
                {getStatusBadge(ref.status)}
              </View>

              <View style={styles.refundDetails}>
                <View style={styles.refundDetailItem}>
                  <Text style={styles.refundDetailLabel}>Customer Name</Text>
                  <Text style={styles.refundDetailValue}>{ref.customer_name}</Text>
                </View>
                <View style={styles.refundDetailItem}>
                  <Text style={styles.refundDetailLabel}>Landlord Host</Text>
                  <Text style={styles.refundDetailValue}>{ref.landlord_name}</Text>
                </View>
                <View style={styles.refundDetailItem}>
                  <Text style={styles.refundDetailLabel}>Dispute Amount</Text>
                  <Text style={styles.refundDetailAmount}>{ref.refund_amount.toLocaleString()} ETB</Text>
                </View>
              </View>

              <View style={styles.refundDescription}>
                <Text style={styles.refundDescLabel}>Claim Description:</Text>
                <Text style={styles.refundDescText}>"{ref.description}"</Text>
              </View>

              <View style={styles.photosContainer}>
                <View style={styles.photoColumn}>
                  <Text style={[styles.photoColumnTitle, styles.misleadingTitle]}>📸 Misleading Photos</Text>
                  <View style={styles.photoGrid}>
                    {ref.misleading_photos?.map((p, idx) => (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => setSelectedPhotos({ title: 'Advertised Misleading Photos', photos: ref.misleading_photos })}
                      >
                        <Image source={{ uri: p }} style={styles.photoThumb} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.photoColumn}>
                  <Text style={[styles.photoColumnTitle, styles.realityTitle]}>🏠 Reality Photos</Text>
                  <View style={styles.photoGrid}>
                    {ref.reality_photos?.map((p, idx) => (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => setSelectedPhotos({ title: 'Actual Reality Photos State', photos: ref.reality_photos })}
                      >
                        <Image source={{ uri: p }} style={styles.photoThumb} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {adminView && ref.status === 'pending' && (
                <View style={styles.adminActions}>
                  <Text style={styles.adminActionsText}>
                    ⚠️ Approving charges landlord <Text style={styles.adminActionsAmount}>{ref.refund_amount.toLocaleString()} ETB</Text> + penalty commission.
                  </Text>
                  <View style={styles.adminButtons}>
                    <TouchableOpacity
                      style={[styles.adminButton, styles.adminButtonDeny]}
                      onPress={() => handleAdminAction(ref.id, 'denied')}
                      disabled={actionLoading === ref.id}
                    >
                      <Text style={styles.adminButtonText}>Deny Dispute</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.adminButton, styles.adminButtonApprove]}
                      onPress={() => handleAdminAction(ref.id, 'approved')}
                      disabled={actionLoading === ref.id}
                    >
                      <Text style={styles.adminButtonTextApprove}>
                        {actionLoading === ref.id ? 'Processing...' : 'Approve Refund ✓'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {ref.status === 'approved' && (
                <View style={styles.approvedBanner}>
                  <Feather name="check-circle" size={16} color="#10B981" />
                  <Text style={styles.approvedText}>
                    Dispute approved. Landlord {ref.landlord_name} notified and penalized full amount ({ref.refund_amount.toLocaleString()} ETB). Automated payout rollback initialized.
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Photo Lightbox Modal */}
      <Modal visible={!!selectedPhotos} transparent animationType="fade">
        <View style={commonStyles.modalOverlay}>
          <View style={commonStyles.modalContent}>
            <TouchableOpacity onPress={() => setSelectedPhotos(null)} style={commonStyles.modalClose}>
              <Feather name="x" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <ScrollView>
              <Text style={commonStyles.modalTitle}>{selectedPhotos?.title}</Text>
              <View style={commonStyles.modalGrid}>
                {selectedPhotos?.photos.map((p, i) => (
                  <Image key={i} source={{ uri: p }} style={commonStyles.modalImage} />
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  refundCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginBottom: 16,
  },
  refundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 12,
    marginBottom: 12,
  },
  refundHeaderLeft: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  refundImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  refundId: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: '#9CA3AF',
  },
  refundTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  refundMeta: {
    fontSize: 10,
    color: '#6B7280',
  },
  refundDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  refundDetailItem: {
    flex: 1,
    minWidth: '30%',
  },
  refundDetailLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#9CA3AF',
  },
  refundDetailValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 2,
  },
  refundDetailAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E11D48',
    marginTop: 2,
  },
  refundDescription: {
    marginBottom: 12,
  },
  refundDescLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#9CA3AF',
    marginBottom: 4,
  },
  refundDescText: {
    fontSize: 12,
    color: '#4B5563',
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontStyle: 'italic',
  },
  photosContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  photoColumn: {
    flex: 1,
  },
  photoColumnTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  misleadingTitle: {
    color: '#E11D48',
  },
  realityTitle: {
    color: '#10B981',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  photoThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  adminActions: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  adminActionsText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4B5563',
    marginBottom: 8,
  },
  adminActionsAmount: {
    color: '#E11D48',
  },
  adminButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  adminButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  adminButtonDeny: {
    backgroundColor: '#E5E7EB',
  },
  adminButtonApprove: {
    backgroundColor: '#10B981',
  },
  adminButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4B5563',
    textTransform: 'uppercase',
  },
  adminButtonTextApprove: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  approvedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#6EE7B7',
    marginTop: 8,
  },
  approvedText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#065F46',
    marginLeft: 8,
  },
});