// src/styles/common.ts
import { StyleSheet } from 'react-native';

export const commonStyles = StyleSheet.create({
  // ----- Containers -----
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  containerDark: {
    backgroundColor: '#0A0A0F',
  },

  // ----- Headers -----
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerDark: {
    backgroundColor: '#14141C',
    borderBottomColor: '#2A2A3A',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerTitleDark: {
    color: '#F0F0F5',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
  },
  headerSubtitleDark: {
    color: '#808090',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 8,
  },
  backButton: {
    padding: 8,
  },
  refreshButton: {
    padding: 8,
  },

  // ----- Loading & Empty -----
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
  },
  loadingTextDark: {
    color: '#808090',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 20,
  },
  emptyContainerDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  emptyIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FDEBD0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyIconWrapperDark: {
    backgroundColor: '#2A2A3A',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  emptyTitleDark: {
    color: '#F0F0F5',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 4,
  },

  // ----- Cards -----
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    marginBottom: 16,
  },
  cardDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },

  // ----- Text -----
  textWhite: {
    color: '#FFFFFF',
  },
  textGray: {
    color: '#9CA3AF',
  },
  textGrayDark: {
    color: '#808090',
  },
  textPrimary: {
    color: '#1F2937',
  },
  textPrimaryDark: {
    color: '#F0F0F5',
  },
  textMuted: {
    color: '#6B7280',
  },
  textMutedDark: {
    color: '#B0B0C0',
  },

  // ----- Inputs -----
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 4,
  },
  inputDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
    color: '#F0F0F5',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 4,
    marginTop: 4,
  },
  inputLabelDark: {
    color: '#B0B0C0',
  },

  // ----- Photo upload -----
  photoSection: {
    marginBottom: 12,
  },
  photoPreview: {
    position: 'relative',
    width: '100%',
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  photoPreviewDark: {
    borderColor: '#2A2A3A',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
  // src/styles/common.ts
// ... keep existing, only change photoAction and photoActionText:
photoAction: {
  flex: 1,
  height: 80,
  borderWidth: 1,
  borderStyle: 'dashed',
  borderColor: '#B59A7A',      // golden
  borderRadius: 8,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#FFFFFF',
},
photoActionDark: {
  backgroundColor: '#1A1A24',
  borderColor: '#2A2A3A',
},
photoActionText: {
  fontSize: 10,
  fontWeight: 'bold',
  color: '#B59A7A',            // golden
},
photoActionTextDark: {
  color: '#B0B0C0',
},
  // ----- Status badges (common) -----
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusPaid: {
    backgroundColor: '#D1FAE5',
    borderColor: '#6EE7B7',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  statusText: {
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },

  // ----- Refund status badges (specific to refunds) -----
  statusBadgeRefund: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusPendingRefund: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  statusApproved: {
    backgroundColor: '#D1FAE5',
    borderColor: '#6EE7B7',
  },
  statusDenied: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  statusCompleted: {
    backgroundColor: '#DBEAFE',
    borderColor: '#93C5FD',
  },
  statusTextRefund: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  statusTextPending: { color: '#B45309' },
  statusTextApproved: { color: '#065F46' },
  statusTextDenied: { color: '#991B1B' },
  statusTextCompleted: { color: '#1E40AF' },

  // ----- Admin toggle -----
  adminToggle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F3F4F6',
  },
  adminToggleDark: {
    borderColor: '#2A2A3A',
    backgroundColor: '#1A1A24',
  },
  adminToggleActive: {
    backgroundColor: '#E11D48',
    borderColor: '#E11D48',
  },
  adminToggleText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  adminToggleTextDark: {
    color: '#B0B0C0',
  },
  adminToggleTextActive: {
    color: '#FFFFFF',
  },

  // ----- Admin banner -----
  adminBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    borderRadius: 16,
    marginBottom: 16,
  },
  adminBannerDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  adminBannerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E11D48',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  adminBannerDesc: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
  },
  adminBannerDescDark: {
    color: '#B0B0C0',
  },

  // ----- Modal -----
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1F2937',
    borderRadius: 24,
    padding: 16,
    width: '90%',
    maxHeight: '80%',
  },
  modalClose: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    padding: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },

  // ----- Menu (profile) -----
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    marginBottom: 16,
  },
  menuCardDark: {
    backgroundColor: '#14141C',
    borderColor: '#2A2A3A',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuItemDark: {
    borderBottomColor: '#2A2A3A',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  menuTextDark: {
    color: '#F0F0F5',
  },
  logoutItem: {
    borderBottomWidth: 0,
  },

  // ----- Promo -----
  promoCard: {
    backgroundColor: '#FDEBD0',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  promoCardDark: {
    backgroundColor: '#1A1A24',
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B59A7A',
    textAlign: 'center',
  },
  promoDesc: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  promoDescDark: {
    color: '#B0B0C0',
  },
  promoButton: {
    backgroundColor: '#B59A7A',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 12,
  },
  promoButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ----- Pending changes -----
  pendingBox: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  pendingBoxDark: {
    backgroundColor: '#2A2A3A',
  },
  pendingTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#92400E',
  },
  pendingTitleDark: {
    color: '#F59E0B',
  },
  pendingText: {
    fontSize: 9,
    color: '#78350F',
    marginTop: 2,
  },
  pendingTextDark: {
    color: '#B0B0C0',
  },

  // ----- Category pills (like Search screen) -----
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 6,
    marginBottom: 6,
  },
  categoryButtonDark: {
    backgroundColor: '#1A1A24',
    borderColor: '#2A2A3A',
  },
  categoryButtonActive: {
    backgroundColor: '#B59A7A',
    borderColor: '#B59A7A',
  },
  categoryButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  categoryButtonTextDark: {
    color: '#B0B0C0',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
});