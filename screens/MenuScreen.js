import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, Alert } from 'react-native';
import { signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

const card = { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#DDE5DF', marginBottom: 16 };
const heading = { color: '#6B7A70', fontSize: 12, marginBottom: 8 };

function Row({ icon, label, value, onPress }) {
  return (
    <Pressable style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }} onPress={onPress}>
      <Text style={{ width: 32 }}>{icon}</Text>
      <Text style={{ flex: 1, color: '#14261C' }}>{label}</Text>
      <Text style={{ color: '#6B7A70' }}>{value}  ›</Text>
    </Pressable>
  );
}

export default function MenuScreen() {
  const [profile, setProfile] = useState({});
  const { email, uid } = auth.currentUser;

  useEffect(
    () => onSnapshot(doc(db, 'users', uid), (d) => setProfile(d.data() || {}), () => {}),
    []
  );

  const name = profile.fullName || email;
  const shop = profile.shopName || 'My shop';
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  async function changePassword() {
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert('Check your email', `We sent a password reset link to ${email}.`);
    } catch (e) {
      Alert.alert("Couldn't send the link", e.code);
    }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 20, paddingTop: 56 }}>
      <Text style={[s.title, { fontWeight: 'bold' }]}>My shop & account</Text>
      <Text style={s.sub}>Make StockWise work for you.</Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E6F3EA', borderRadius: 16, padding: 16, marginBottom: 20 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: green, justifyContent: 'center', alignItems: 'center', marginRight: 14 }}>
          <Text style={{ color: '#fff', fontSize: 20 }}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, color: '#14261C' }}>{name}</Text>
          <Text style={{ color: '#14261C' }}>{shop}</Text>
          <Text style={{ color: green, fontSize: 11, fontWeight: 'bold', marginTop: 4 }}>SHOP OWNER</Text>
        </View>
      </View>

      <Text style={heading}>ACCOUNT</Text>
      <View style={card}>
        <Row icon="👤" label="Personal information" onPress={() => Alert.alert('Personal information', `${name}\n${email}`)} />
        <Row icon="🔒" label="Password & security" onPress={changePassword} />
      </View>

      <Text style={heading}>SHOP SETTINGS</Text>
      <View style={card}>
        <Row icon="🏪" label="Shop details" onPress={() => Alert.alert('Shop details', shop)} />
        <Row icon="🔔" label="Low-stock preferences" value="On" onPress={() => Alert.alert('Low-stock alerts', 'Set the threshold on each product in Inventory.')} />
        <Row icon="💵" label="Currency" value="PHP (₱)" onPress={() => Alert.alert('Currency', 'StockWise uses Philippine pesos.')} />
      </View>

      <Text style={heading}>SUPPORT</Text>
      <View style={card}>
        <Row icon="❓" label="Help & about StockWise" onPress={() => Alert.alert('StockWise v1.0', 'Inventory and sales for small stores.')} />
      </View>

      <Pressable style={[s.button, { backgroundColor: '#E6F3EA' }]} onPress={() => signOut(auth)}>
        <Text style={[s.buttonText, { color: green }]}>Log out</Text>
      </Pressable>
      <Text style={[heading, { textAlign: 'center', marginTop: 16 }]}>StockWise v1.0 · Made for your everyday business</Text>
    </ScrollView>
  );
}