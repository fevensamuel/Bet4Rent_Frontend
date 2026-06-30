// src/screens/SearchFilterScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useFilters } from '../context/FiltersContext';
import { useTheme } from '../context/ThemeContext';
import { PropertyCategory } from '../types';
import { commonStyles } from '../styles/common';

const DISTRICTS = [
  { value: 'Bole', label: 'Bole, Addis Ababa' },
  { value: 'CMC', label: 'CMC, Addis Ababa' },
  { value: 'Kazanchis', label: 'Kazanchis, Addis Ababa' },
  { value: 'Old Airport', label: 'Old Airport, Addis Ababa' },
  { value: 'Mexico', label: 'Mexico, Addis Ababa' },
  { value: 'Ayat', label: 'Ayat, Addis Ababa' },
  { value: 'Summit', label: 'Summit, Addis Ababa' },
  { value: 'Lideta', label: 'Lideta, Addis Ababa' },
  { value: 'Sarbet', label: 'Sarbet, Addis Ababa' },
];

const PROPERTY_TYPES: Exclude<PropertyCategory, 'All'>[] = ['Apartment', 'House', 'Villa', 'Studio'];

export default function SearchFilterScreen() {
  const navigation = useNavigation();
  const { filters, setFilters } = useFilters();
  const { isDarkMode } = useTheme();

  const [city, setCity] = useState(filters.city);
  const [minPrice, setMinPrice] = useState(filters.min_price);
  const [maxPrice, setMaxPrice] = useState(filters.max_price);
  const [bedrooms, setBedrooms] = useState<number | null>(filters.bedrooms);
  const [category, setCategory] = useState<PropertyCategory>(filters.category);
  const [showDistrictModal, setShowDistrictModal] = useState(false);

  const handleApply = () => {
    // Apply all filters – including min/max price and bedrooms
    setFilters({ city, min_price: minPrice, max_price: maxPrice, bedrooms, category });
    navigation.goBack(); // close screen
  };

  const handleReset = () => {
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms(null);
    setCategory('All');
  };

  const selectedDistrictLabel = city ? DISTRICTS.find(d => d.value === city)?.label : '🗺️ All Addis Ababa Areas';

  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTitle}>
            <Feather name="compass" size={22} color="#B59A7A" style={{ marginRight: 8 }} />
            <Text style={[styles.headerText, isDarkMode && styles.headerTextDark]}>Search Filters</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Feather name="x" size={18} color={isDarkMode ? '#808090' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Property Category</Text>
          <View style={commonStyles.categoryRow}>
            {(['All', ...PROPERTY_TYPES] as PropertyCategory[]).map((type) => {
              const isActive = category === type;
              return (
                <TouchableOpacity
                  key={type}
                  style={[
                    commonStyles.categoryButton,
                    isDarkMode && commonStyles.categoryButtonDark,
                    isActive && commonStyles.categoryButtonActive,
                  ]}
                  onPress={() => setCategory(type)}
                >
                  <Text
                    style={[
                      commonStyles.categoryButtonText,
                      isDarkMode && commonStyles.categoryButtonTextDark,
                      isActive && commonStyles.categoryButtonTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Area */}
        <View style={styles.section}>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Area</Text>
          <TouchableOpacity style={[styles.dropdownButton, isDarkMode && styles.dropdownButtonDark]} onPress={() => setShowDistrictModal(true)}>
            <Text style={[styles.dropdownButtonText, isDarkMode && styles.dropdownButtonTextDark]}>{selectedDistrictLabel}</Text>
            <Feather name="chevron-down" size={16} color={isDarkMode ? '#808090' : '#9CA3AF'} />
          </TouchableOpacity>
        </View>

        {/* Monthly Budget */}
        <View style={styles.section}>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Monthly Budget (ETB)</Text>
          <View style={styles.priceRow}>
            <TextInput
              style={[styles.priceInput, isDarkMode && styles.priceInputDark]}
              placeholder="Min ETB"
              placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              value={minPrice}
              onChangeText={setMinPrice}
              keyboardType="numeric"
            />
            <TextInput
              style={[styles.priceInput, isDarkMode && styles.priceInputDark]}
              placeholder="Max ETB"
              placeholderTextColor={isDarkMode ? '#808090' : '#9CA3AF'}
              value={maxPrice}
              onChangeText={setMaxPrice}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Bedrooms */}
        <View style={styles.section}>
          <Text style={[styles.label, isDarkMode && styles.labelDark]}>Bedrooms Required</Text>
          <View style={styles.bedroomRow}>
            {[null, 1, 2, 3, 4, 5].map((num) => {
              const isActive = bedrooms === num;
              return (
                <TouchableOpacity
                  key={num === null ? 'any' : num}
                  style={[
                    styles.bedroomButton,
                    isActive && styles.bedroomButtonActive,
                    isDarkMode && styles.bedroomButtonDark,
                  ]}
                  onPress={() => setBedrooms(num)}
                >
                  <Text
                    style={[
                      styles.bedroomButtonText,
                      isActive && styles.bedroomButtonTextActive,
                      isDarkMode && styles.bedroomButtonTextDark,
                    ]}
                  >
                    {num === null ? 'Any' : `${num} 🛋️`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Footer Buttons */}
      <View style={[styles.footer, isDarkMode && styles.footerDark]}>
        <TouchableOpacity style={[styles.resetButton, isDarkMode && styles.resetButtonDark]} onPress={handleReset}>
          <Text style={[styles.resetButtonText, isDarkMode && styles.resetButtonTextDark]}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
          <Feather name="check" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
          <Text style={styles.applyButtonText}>Apply Filters</Text>
        </TouchableOpacity>
      </View>

      {/* District Modal */}
      <Modal visible={showDistrictModal} transparent animationType="slide">
        <View style={[styles.modalOverlay, isDarkMode && styles.modalOverlayDark]}>
          <View style={[styles.modalContent, isDarkMode && styles.modalContentDark]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isDarkMode && styles.modalTitleDark]}>Select Area</Text>
              <TouchableOpacity onPress={() => setShowDistrictModal(false)}>
                <Feather name="x" size={20} color={isDarkMode ? '#808090' : '#9CA3AF'} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={DISTRICTS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.modalItem, city === item.value && styles.modalItemActive, isDarkMode && styles.modalItemDark]}
                  onPress={() => { setCity(item.value); setShowDistrictModal(false); }}
                >
                  <Text style={[styles.modalItemText, city === item.value && styles.modalItemTextActive, isDarkMode && styles.modalItemTextDark]}>📍 {item.label}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalClear} onPress={() => { setCity(''); setShowDistrictModal(false); }}>
              <Text style={styles.modalClearText}>Clear Selection</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  containerDark: { backgroundColor: '#0A0A0F' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { flexDirection: 'row', alignItems: 'center' },
  headerText: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  headerTextDark: { color: '#F0F0F5' },
  closeButton: { padding: 6 },
  section: { marginBottom: 20 },
  label: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', color: '#9CA3AF', marginBottom: 8 },
  labelDark: { color: '#808090' },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 },
  dropdownButtonDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A' },
  dropdownButtonText: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
  dropdownButtonTextDark: { color: '#F0F0F5' },
  priceRow: { flexDirection: 'row', gap: 12 },
  priceInput: { flex: 1, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, fontWeight: 'bold', color: '#1F2937', textAlign: 'center' },
  priceInputDark: { backgroundColor: '#1A1A24', borderColor: '#2A2A3A', color: '#F0F0F5' },
  bedroomRow: { flexDirection: 'row', gap: 6 },
  bedroomButton: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', alignItems: 'center' },
  bedroomButtonDark: { backgroundColor: '#14141C', borderColor: '#2A2A3A' },
  bedroomButtonActive: { borderColor: '#B59A7A', backgroundColor: '#FDEBD0' },
  bedroomButtonText: { fontSize: 12, fontWeight: 'bold', color: '#6B7280' },
  bedroomButtonTextDark: { color: '#B0B0C0' },
  bedroomButtonTextActive: { color: '#B59A7A' },
  footer: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB', position: 'absolute', bottom: 0, left: 0, right: 0 },
  footerDark: { backgroundColor: '#14141C', borderTopColor: '#2A2A3A' },
  resetButton: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center', marginRight: 8 },
  resetButtonDark: { backgroundColor: '#1A1A24' },
  resetButtonText: { fontSize: 12, fontWeight: 'bold', color: '#6B7280' },
  resetButtonTextDark: { color: '#B0B0C0' },
  applyButton: { flex: 2, paddingVertical: 14, borderRadius: 12, backgroundColor: '#B59A7A', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  applyButtonText: { fontSize: 12, fontWeight: 'bold', color: '#FFFFFF' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalOverlayDark: { backgroundColor: 'rgba(0,0,0,0.8)' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40, maxHeight: '70%' },
  modalContentDark: { backgroundColor: '#14141C' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
  modalTitleDark: { color: '#F0F0F5' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  modalItemDark: { borderBottomColor: '#2A2A3A' },
  modalItemActive: { backgroundColor: '#FDEBD0' },
  modalItemText: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  modalItemTextDark: { color: '#F0F0F5' },
  modalItemTextActive: { color: '#B59A7A' },
  modalClear: { marginTop: 12, paddingVertical: 10, alignItems: 'center' },
  modalClearText: { fontSize: 14, fontWeight: 'bold', color: '#EF4444' },
});