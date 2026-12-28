import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

export default function HomeScreen({ navigation }) {
  const [shop, setShop] = useState('');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = ['users', auth.currentUser.uid];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fail = (e) => setError(`Couldn't load data. (${e.code})`);
    const list = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const stops = [
      onSnapshot(doc(db, ...user), (d) => setShop(d.data()?.shopName || ''), fail),
      onSnapshot(collection(db, ...user, 'products'), (snap) => setProducts(list(snap)), fail),
      onSnapshot(query(collection(db, ...user, 'sales'), where('createdAt', '>=', today)),
        (snap) => setSales(list(snap)), fail),
    ];
    return () => stops.forEach((stop) => stop());
  }, []);

  const total = sales.reduce((sum, x) => sum + x.total, 0);
  const itemsSold = sales.reduce((sum, x) => sum + x.itemCount, 0);
  const low = products.filter((p) => p.stock <= p.threshold).sort((a, b) => a.stock - b.stock);

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 20, paddingTop: 56 }}>
      <Text style={s.title}>{shop || 'My shop'}</Text>
      {error ? <Text style={s.error}>{error}</Text> : null}

      <View style={{ backgroundColor: green, borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <Text style={{ color: '#fff' }}>Today's sales</Text>
        <Text style={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}>₱{total.toFixed(2)}</Text>
        <Text style={{ color: '#fff' }}>{sales.length} sales · {itemsSold} items sold</Text>
      </View>
      <Text style={s.sub}>{products.length} products</Text>

      <Text style={s.label}>Low-stock alerts ({low.length})</Text>
      {low.length === 0 && <Text style={s.sub}>Nothing needs restocking.</Text>}
      {low.map((p) => (
        <Pressable key={p.id} style={s.input} onPress={() => navigation.navigate('Product', { product: p })}>
          <Text style={s.label}>{p.name}</Text>
          <Text style={s.error}>{p.stock === 0 ? 'Out of stock' : `${p.stock} left`}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}