import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList } from 'react-native';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s } from '../theme';

export default function InventoryScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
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

  const shown = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <View style={[s.screen, { padding: 20, paddingTop: 56 }]}>
      <Text style={s.title}>Inventory</Text>
      <TextInput style={s.input} placeholder="Search products" value={search} onChangeText={setSearch} />
      {error ? <Text style={s.error}>{error}</Text> : null}
      <FlatList
        data={shown}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={<Text style={s.sub}>No products to show.</Text>}
        renderItem={({ item }) => (
          <Pressable style={s.input} onPress={() => navigation.navigate('Product', { product: item })}>
            <Text style={s.label}>{item.name}  ·  ₱{item.price.toFixed(2)}</Text>
            <Text style={item.stock <= item.threshold ? s.error : null}>
              {item.stock === 0 ? 'Out of stock' : `${item.stock} left`}
            </Text>
          </Pressable>
        )}
      />
      <Pressable style={s.button} onPress={() => navigation.navigate('Product')}>
        <Text style={s.buttonText}>+ Add product</Text>
      </Pressable>
    </View>
  );
}