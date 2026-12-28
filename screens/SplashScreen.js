import { View, Text, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

const lime = '#DDF0A0';

export default function SplashScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#124C34', justifyContent: 'center', alignItems: 'center', padding: 28 }}>
      <Text style={{ color: '#fff', fontSize: 34, fontWeight: 'bold' }}>🏪 StockWise</Text>
      <Text style={{ color: lime, marginTop: 8 }}>YOUR EVERYDAY STORE PARTNER</Text>

      <Image source={require('../assets/store.gif')} contentFit="contain"
        style={{ width: '100%', height: 280, marginVertical: 24 }} />

      <Text style={{ color: '#fff', fontSize: 30, textAlign: 'center' }}>{'Small store.\nBig possibilities.'}</Text>
      <Text style={{ color: '#CFE0D7', textAlign: 'center', marginTop: 12 }}>
        Keep stock in check, record every sale, and grow your business with confidence.
      </Text>
      <ActivityIndicator color={lime} style={{ marginTop: 32 }} />
      <Text style={{ color: lime, marginTop: 8 }}>Getting your shop ready...</Text>
    </View>
  );
}