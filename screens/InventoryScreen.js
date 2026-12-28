import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ScrollView, Image, Alert } from 'react-native';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

const icons = { noodles: '🍜', 'canned goods': '🥫', beverages: '🥤', snacks: '🍪', groceries: '🛒' };
const categoryOf = (p) => (p.category || '').trim();

export default function InventoryScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');

  useEffect(
    () =>
      onSnapshot(
        collection(db, 'users', auth.currentUser.uid, 'products'),
        (snap) => setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (e) => setError(`Couldn't load products. (${e.code})`)
      ),
    []
  );

  async function loadSamples() {
    try {
      const res = await fetch('https://dummyjson.com/products/category/groceries?limit=10');
      const { products: samples } = await res.json();
      await Promise.all(samples.map((p) =>
        setDoc(doc(db, 'users', auth.currentUser.uid, 'products', `sample-${p.id}`), {
          name: p.title,
          category: 'Groceries',
          price: Math.round(p.price * 60),
          stock: p.stock,
          threshold: 5,
          image: p.thumbnail,
        })
      ));
    } catch (e) {
      Alert.alert("Couldn't load samples", e.message);
    }
  }

  // Chips come from the products, so a new category appears on its own
  const categories = [...new Set(products.map(categoryOf).filter(Boolean))].sort();
  const active = categories.includes(selected) ? selected : '';
  const shown = products.filter(
    (p) => (!active || categoryOf(p) === active) && p.name.toLowerCase().includes(search.toLowerCase())
  );
  const lowCount = products.filter((p) => p.stock <= p.threshold).length;

  return (
    <View style={[s.screen, { padding: 20, paddingTop: 56 }]}>
      <Text style={[s.title, { fontWeight: 'bold', marginBottom: 2 }]}>Inventory</Text>
      <Text style={[s.sub, { marginBottom: 16 }]}>Every product, accounted for.</Text>
      <TextInput style={s.input} placeholder="🔍  Search products" value={search} onChangeText={setSearch} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 14 }}>
        {['', ...categories].map((c) => (
          <Pressable key={c || 'all'} onPress={() => setSelected(c)}
            style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1,
              borderColor: active === c ? green : '#DDE5DF', backgroundColor: active === c ? green : '#fff' }}>
            <Text style={{ color: active === c ? '#fff' : '#6B7A70', fontWeight: '600' }}>{c || 'All products'}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#14261C' }}>{shown.length} products</Text>
        <Text style={{ color: green, fontWeight: '600' }}>{lowCount} need restocking</Text>
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}

      <FlatList
        style={{ flex: 1, backgroundColor: '#fff', borderRadius: 14 }}
        data={shown}
        keyExtractor={(p) => p.id}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#EDF1EE' }} />}
        ListEmptyComponent={<Text style={[s.sub, { padding: 16 }]}>No products to show.</Text>}
        renderItem={({ item }) => {
          const low = item.stock <= item.threshold;
          return (
            <Pressable style={{ flexDirection: 'row', alignItems: 'center', padding: 14 }}
              onPress={() => navigation.navigate('Product', { product: item })}>
              <View style={{ width: 48, height: 48, borderRadius: 10, marginRight: 12, justifyContent: 'center',
                alignItems: 'center', backgroundColor: low ? '#FFF2DC' : '#E6F3EA' }}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={{ width: 44, height: 44 }} />
                ) : (
                  <Text style={{ fontSize: 22 }}>{icons[categoryOf(item).toLowerCase()] || '📦'}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#14261C', fontWeight: '600' }}>{item.name}</Text>
                <Text style={{ color: '#6B7A70', fontSize: 12 }}>{categoryOf(item) || 'Uncategorized'}</Text>
                <Text style={{ fontSize: 12, fontWeight: 'bold', color: item.stock === 0 ? '#C0392B' : low ? '#9A6216' : green }}>
                  {item.stock === 0 ? 'Out of stock' : `${item.stock} left`}
                </Text>
              </View>
              <Text style={{ fontWeight: 'bold', color: '#14261C' }}>₱{item.price.toFixed(2)}  ›</Text>
            </Pressable>
          );
        }}
      />

      <Pressable style={[s.button, { marginTop: 12 }]} onPress={() => navigation.navigate('Product')}>
        <Text style={s.buttonText}>+ Add product</Text>
      </Pressable>
      <Text style={[s.link, { marginTop: 10 }]} onPress={loadSamples}>Load sample products</Text>
    </View>
  );
}