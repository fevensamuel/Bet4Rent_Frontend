// src/screens/HomeScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFilters } from '../context/FiltersContext';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { Listing } from '../types';
import { api } from '../services/api';
import { calculateCommission } from '../utils/commission';
import { commonStyles } from '../styles/common';

const CATEGORIES: string[] = ['All', 'Apartment', 'House', 'Villa', 'Studio'];

export default function HomeScreen({ navigation }: any) {
  const { isDarkMode } = useTheme();
  const { filters, setFilters } = useFilters();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState(filters.search || '');

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params: any = {
        search: filters.search || '',
        city: filters.city || '',
        min_price: filters.min_price || '',
        max_price: filters.max_price || '',
        bedrooms: filters.bedrooms || '',
        category: filters.category || '',
      };
      let fetched = await api.getListings(params);
      fetched = fetched.filter((item: Listing) => item && item.id);
      fetched = fetched.filter((item: Listing) => item.status !== 'hidden' && item.status !== 'sold');
      if (filters.category && filters.category !== 'All') {
        fetched = fetched.filter((item: Listing) => item.category === filters.category);
      }
      // Only rent
      fetched = fetched.filter((item: Listing) => item.price_per_month);
      setListings(fetched);
    } catch (e) {
      console.error('Error loading listings', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchListings();
  };

  const selectCategory = (category: string) => {
    setFilters({ category: category === 'All' ? '' : category });
  };

  const handleSelectListing = (listing: Listing) => {
    if (!listing || !listing.id) return;
    navigation.navigate('PropertyDetail', { listing });
  };

  const renderListing = ({ item }: { item: Listing }) => {
    if (!item || !item.id) return null;
    const isFav = isFavorite(item.id);
    const imageUrl = item.image_url || 'https://via.placeholder.com/400';

    return (
      <TouchableOpacity
        style={[styles.card, isDarkMode && styles.cardDark]}
        onPress={() => handleSelectListing(item)}
        activeOpacity={0.9}
      >
        <View style={styles.imageWrapper}>
          <Image source={{ uri: imageUrl }} style={styles.image} />
          {item.is_featured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={12} color="#fff" />
              <Text style={styles.featuredText}>Featured</Text>
            </View>
          )}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category || 'Property'}</Text>
          </View>
          <TouchableOpacity style={styles.favButton} onPress={() => toggleFavorite(item)}>
            <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={22} color={isFav ? '#E11D48' : '#fff'} />
          </TouchableOpacity>
        </View>
        <View style={styles.content}>
          <View style={styles.priceRow}>
            <Text style={[styles.price, isDarkMode && styles.priceDark]}>
              {item.price_per_month?.toLocaleString() || '0'} ETB/mo
            </Text>
          </View>
          <View style={styles.commissionBadge}>
            <Text style={styles.commissionText}>
              🔑 +{calculateCommission(item.price_per_month || 0).percent}% rental fee
            </Text>
          </View>
          <Text style={[styles.title, isDarkMode && styles.titleDark]} numberOfLines={1}>{item.title}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={isDarkMode ? '#B0B0C0' : '#6B7280'} />
            <Text style={[styles.location, isDarkMode && styles.locationDark]}>{item.city}</Text>
          </View>
          <View style={styles.specs}>
            <View style={[styles.specItem, isDarkMode && styles.specItemDark]}><Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛏️ {item.bedrooms}</Text></View>
            <View style={[styles.specItem, isDarkMode && styles.specItemDark]}><Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛁 {item.bathrooms}</Text></View>
            <View style={[styles.specItem, isDarkMode && styles.specItemDark]}><Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🍳 {item.kitchen}</Text></View>
            <View style={[styles.specItem, isDarkMode && styles.specItemDark]}><Text style={[styles.specText, isDarkMode && styles.specTextDark]}>🛋️ {item.living_room}</Text></View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerSub, isDarkMode && styles.headerSubDark]}>🏠 Modern Residential Portal</Text>
            <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>Find Your Space</Text>
          </View>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh" size={20} color={refreshing ? '#B59A7A' : (isDarkMode ? '#B0B0C0' : '#6B7280')} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <View style={[styles.searchWrapper, isDarkMode && styles.searchWrapperDark]}>
            <Ionicons name="search-outline" size={18} color={isDarkMode ? '#808090' : '#9CA3AF'} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, isDarkMode && styles.searchInputDark]}
              placeholder="Search Bole, CMC, Kazanchis..."
              placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => setFilters({ search: searchQuery })}
            />
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Search')} style={styles.filterBtn}>
            <Ionicons name="grid-outline" size={18} color="#fff" />
            <Text style={styles.filterBtnText}>Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category chips – consistent, bigger, visible */}
      // Inside HomeScreen, replace the ScrollView of chips with:
<View style={styles.categoryContainer}>
  {CATEGORIES.map((cat) => {
    const isSelected = (filters.category || '') === cat || (cat === 'All' && !filters.category);
    return (
      <TouchableOpacity
        key={cat}
        style={[
          styles.categoryButton,
          isSelected && styles.categoryButtonActive,
          isDarkMode && styles.categoryButtonDark,
        ]}
        onPress={() => selectCategory(cat)}
      >
        <Text
          style={[
            styles.categoryButtonText,
            isSelected && styles.categoryButtonTextActive,
            isDarkMode && styles.categoryButtonTextDark,
          ]}
        >
          {cat === 'All' ? '🌇 All' : cat}
        </Text>
      </TouchableOpacity>
    );
  })}
</View>

      {loading ? (
        <View style={[commonStyles.loadingContainer, isDarkMode && { backgroundColor: '#0A0A0F' }]}>
          <ActivityIndicator size="large" color="#B59A7A" />
          <Text style={[commonStyles.loadingText, isDarkMode && commonStyles.loadingTextDark]}>Loading properties...</Text>
        </View>
      ) : listings.length === 0 ? (
        <View style={[commonStyles.emptyContainer, isDarkMode && commonStyles.emptyContainerDark]}>
          <Ionicons name="alert-circle-outline" size={48} color={isDarkMode ? '#808090' : '#D1D5DB'} />
          <Text style={[commonStyles.emptyTitle, isDarkMode && commonStyles.emptyTitleDark]}>No Listings Found</Text>
          <Text style={commonStyles.emptySubtitle}>Try adjusting your search or filters</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderListing}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#B59A7A']} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerDark: {
    backgroundColor: '#14141C',
    borderBottomColor: '#2A2A3A',
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerSub: { fontSize: 10, fontWeight: 'bold', color: '#B59A7A', textTransform: 'uppercase', letterSpacing: 0.5 },
  headerSubDark: { color: '#C4A882' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
  headerTitleDark: { color: '#F0F0F5' },
  refreshBtn: { padding: 8, backgroundColor: '#F3F4F6', borderRadius: 12 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  searchWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 10, paddingHorizontal: 12 },
  searchWrapperDark: { backgroundColor: '#1A1A24' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: '#1F2937' },
  searchInputDark: { color: '#F0F0F5' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#B59A7A', paddingHorizontal: 14, borderRadius: 10 },
  filterBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12, marginLeft: 4 },
  categoryContainer: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  paddingHorizontal: 16,
  paddingVertical: 12,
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
  list: {
    padding: 16,
    paddingBottom: 100, // avoid overlap with tab bar
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  cardDark: {
    backgroundColor: '#14141C',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  imageWrapper: { position: 'relative', height: 200 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E11D48',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featuredText: { fontSize: 10, fontWeight: 'bold', color: '#FFFFFF', marginLeft: 4 },
  categoryBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: { fontSize: 10, fontWeight: 'bold', color: '#FFFFFF' },
  favButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 8,
    borderRadius: 20,
  },
  content: { padding: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#B59A7A' },
  priceDark: { color: '#C4A882' },
  commissionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  commissionText: { fontSize: 10, fontWeight: 'bold', color: '#D97706' },
  title: { fontSize: 14, fontWeight: 'bold', color: '#1F2937', marginTop: 6 },
  titleDark: { color: '#F0F0F5' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  location: { fontSize: 12, color: '#6B7280', marginLeft: 4 },
  locationDark: { color: '#B0B0C0' },
  specs: { flexDirection: 'row', gap: 6, marginTop: 8 },
  specItem: { backgroundColor: '#F3F4F6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  specItemDark: { backgroundColor: '#1A1A24' },
  specText: { fontSize: 10, color: '#6B7280' },
  specTextDark: { color: '#B0B0C0' },
});