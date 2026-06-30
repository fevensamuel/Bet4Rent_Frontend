// src/screens/PaymentWebView.tsx
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

interface PaymentWebViewProps {
  route?: any;
  navigation?: any;
}

export default function PaymentWebView({ route, navigation }: PaymentWebViewProps) {
  const checkoutUrl = route?.params?.checkoutUrl || 'https://example.com';

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: checkoutUrl }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#2D6A4F" />
            <Text style={styles.loadingText}>Loading payment...</Text>
          </View>
        )}
        onNavigationStateChange={(navState) => {
          if (navState.url.includes('success')) {
            navigation?.goBack();
            // Optionally call a success handler
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#666' },
});