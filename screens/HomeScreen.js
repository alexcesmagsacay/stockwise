import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { collection, doc, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

const card = { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#DDE5DF', padding: 16 };
const row = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' };
const bold = { fontWeight: 'bold', color: '#14261C' };

export default function HomeScreen({ navigation }) {
  const [profile, setProfile] = useState({});
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [latest, setLatest] = useState(null);
  const [showLow, setShowLow] = useState(false);
  const [error, setError] = useState('');

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

  useEffect(() => {
    const user = ['users', auth.currentUser.uid];
    const salesRef = collection(db, ...user, 'sales');
    const fail = (e) => setError(`Couldn't load data. (${e.code})`);
    const read = (d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) });
    const stops = [
      onSnapshot(doc(db, ...user), (d) => setProfile(d.data() || {}), fail),
      onSnapshot(collection(db, ...user, 'products'), (snap) => setProducts(snap.docs.map(read)), fail),
      onSnapshot(query(salesRef, where('createdAt', '>=', yesterday)), (snap) => setSales(snap.docs.map(read)), fail),
      onSnapshot(query(salesRef, orderBy('createdAt', 'desc'), limit(1)),
        (snap) => setLatest(snap.docs[0] ? read(snap.docs[0]) : null), fail),
    ];
    return () => stops.forEach((stop) => stop());
  }, [today.getTime()]);

  const todays = sales.filter((x) => x.createdAt.toDate() >= today);
  const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);
  const total = sum(todays, 'total');
  const before = sum(sales, 'total') - total;
  const percent = before ? Math.round(((total - before) / before) * 100) : null;

  const low = products.filter((p) => p.stock <= p.threshold).sort((a, b) => a.stock - b.stock);
  const out = low.filter((p) => p.stock === 0).length;
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = profile.fullName?.split(' ')[0];

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 20, paddingTop: 56 }}>
      <Text style={[bold, { fontSize: 26 }]}>{greeting}{firstName ? `, ${firstName}` : ''} ☀</Text>
      <Text style={{ color: '#6B7A70' }}>{profile.shopName || 'My shop'}</Text>
      <Text style={{ color: '#6B7A70', marginVertical: 14 }}>{now.toDateString()}</Text>
      {error ? <Text style={s.error}>{error}</Text> : null}

      <View style={{ backgroundColor: green, borderRadius: 16, padding: 20, marginBottom: 12 }}>
        <Text style={{ color: '#fff' }}>Today's sales</Text>
        <Text style={{ color: '#fff', fontSize: 40 }}>₱{total.toFixed(2)}</Text>
        <View style={row}>
          <Text style={{ color: '#DDF0A0' }}>
            {percent === null ? 'No sales yesterday' : `${percent >= 0 ? '↑' : '↓'} ${Math.abs(percent)}% vs. yesterday`}
          </Text>
          <Text style={{ color: '#fff' }}>{todays.length} sales today</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
        {[['📦', products.length, 'Products'], ['🛍', sum(todays, 'itemCount'), 'Items sold']].map(([icon, value, label]) => (
          <View key={label} style={[card, { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
            <Text style={{ fontSize: 20 }}>{icon}</Text>
            <View>
              <Text style={{ fontSize: 20, color: '#14261C' }}>{value}</Text>
              <Text style={{ color: '#6B7A70', fontSize: 12 }}>{label}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={[bold, { fontSize: 17, marginBottom: 8 }]}>Keep business moving</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        <Pressable style={[s.button, { flex: 1 }]} onPress={() => navigation.navigate('Sell')}>
          <Text style={s.buttonText}>+ Record sale</Text>
        </Pressable>
        <Pressable style={[s.button, { flex: 1, backgroundColor: '#E6F3EA' }]} onPress={() => navigation.navigate('Product')}>
          <Text style={[s.buttonText, { color: green }]}>+ Add product</Text>
        </Pressable>
      </View>

      {low.length > 0 && (
        <Pressable style={{ backgroundColor: '#FFF2DC', borderRadius: 14, padding: 16, marginBottom: 14 }}
          onPress={() => setShowLow(!showLow)}>
          <Text style={bold}>⚠ {low.length} products need attention  {showLow ? '⌄' : '›'}</Text>
          <Text style={{ color: '#9A6216' }}>{low.length - out} running low · {out} out of stock</Text>
        </Pressable>
      )}
      {showLow && low.map((p) => (
        <Pressable key={p.id} style={[s.input, row]} onPress={() => navigation.navigate('Product', { product: p })}>
          <Text style={bold}>{p.name}</Text>
          <Text style={s.error}>{p.stock} left</Text>
        </Pressable>
      ))}

      <View style={[row, { marginBottom: 8 }]}>
        <Text style={[bold, { fontSize: 17 }]}>Latest sale</Text>
        <Text style={{ color: green, fontWeight: 'bold' }} onPress={() => navigation.navigate('Reports')}>View reports</Text>
      </View>
      <View style={[card, row]}>
        {latest ? (
          <>
            <View>
              <Text style={bold}>🧾 {latest.items[0].name}{latest.items.length > 1 ? ` +${latest.items.length - 1} more` : ''}</Text>
              <Text style={{ color: '#6B7A70', fontSize: 12 }}>
                {latest.createdAt.toDate().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · {latest.itemCount} items · Cash
              </Text>
            </View>
            <Text style={{ color: green, fontWeight: 'bold' }}>₱{latest.total.toFixed(2)}</Text>
          </>
        ) : (
          <Text style={{ color: '#6B7A70' }}>No sales yet.</Text>
        )}
      </View>
    </ScrollView>
  );
}