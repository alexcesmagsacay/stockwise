import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, Alert } from 'react-native';
import { collection, doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

const step = { fontSize: 24, color: green, paddingHorizontal: 14 };

export default function SellScreen() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({}); // { productId: quantity }
  const [cash, setCash] = useState('');
  const [busy, setBusy] = useState(false);
  const userPath = ['users', auth.currentUser.uid];

  useEffect(
    () =>
      onSnapshot(
        collection(db, ...userPath, 'products'),
        (snap) => setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (e) => Alert.alert("Couldn't load products", e.code)
      ),
    []
  );

  const items = products.filter((p) => cart[p.id] > 0);
  const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  const change = (p, by) =>
    setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(p.stock, (c[p.id] || 0) + by)) }));

  async function completeSale() {
    if (!items.length) return Alert.alert('Add at least one item.');
    const paid = Number(cash);
    if (!(paid >= total)) return Alert.alert('Cash received is less than the total.');

    setBusy(true);
    try {
      // Saves the sale and deducts stock together, or does neither
      await runTransaction(db, async (t) => {
        const refs = items.map((p) => doc(db, ...userPath, 'products', p.id));
        const snaps = await Promise.all(refs.map((r) => t.get(r)));
        const sold = snaps.map((snap, i) => {
          const p = items[i];
          const qty = cart[p.id];
          if (!snap.exists() || snap.data().stock < qty) throw new Error(`Not enough stock: ${p.name}`);
          t.update(refs[i], { stock: snap.data().stock - qty });
          return { productId: p.id, name: p.name, category: p.category || '', price: p.price, qty };
        });
        t.set(doc(collection(db, ...userPath, 'sales')), {
          items: sold,
          total,
          itemCount: sold.reduce((n, x) => n + x.qty, 0),
          createdAt: serverTimestamp(),
        });
      });
      Alert.alert('Sale recorded!', `Total: ₱${total.toFixed(2)}\nChange: ₱${(paid - total).toFixed(2)}`);
      setCart({});
      setCash('');
    } catch (e) {
      Alert.alert('Sale not saved', e.message);
    }
    setBusy(false);
  }

  return (
    <View style={[s.screen, { padding: 20, paddingTop: 56 }]}>
      <Text style={s.title}>Record sale</Text>
      <FlatList
        data={products}
        extraData={cart}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={<Text style={s.sub}>Add products in Inventory first.</Text>}
        renderItem={({ item }) => (
          <View style={[s.input, { flexDirection: 'row', alignItems: 'center' }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>{item.name}</Text>
              <Text>₱{item.price.toFixed(2)} · {item.stock} left</Text>
            </View>
            <Text style={step} onPress={() => change(item, -1)}>−</Text>
            <Text>{cart[item.id] || 0}</Text>
            <Text style={step} onPress={() => change(item, 1)}>+</Text>
          </View>
        )}
      />
      <Text style={s.label}>Total: ₱{total.toFixed(2)}</Text>
      <TextInput style={s.input} placeholder="Cash received" keyboardType="decimal-pad" value={cash} onChangeText={setCash} />
      <Pressable style={s.button} onPress={completeSale} disabled={busy}>
        <Text style={s.buttonText}>{busy ? 'Saving...' : 'Complete sale'}</Text>
      </Pressable>
    </View>
  );
}
