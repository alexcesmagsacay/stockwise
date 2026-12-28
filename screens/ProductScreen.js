import { useState } from 'react';
import { ScrollView, Text, TextInput, Pressable, Alert } from 'react-native';
import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s } from '../theme';

const fields = [
  ['name', 'Product name'],
  ['category', 'Category'],
  ['price', 'Selling price', 'decimal-pad'],
  ['stock', 'Stock on hand', 'number-pad'],
  ['threshold', 'Low-stock threshold', 'number-pad'],
];

export default function ProductScreen({ route, navigation }) {
  const product = route.params?.product;
  const [form, setForm] = useState(() =>
    Object.fromEntries(fields.map(([key]) => [key, String(product?.[key] ?? '')]))
  );
  const [error, setError] = useState('');
  const path = ['users', auth.currentUser.uid, 'products'];

  function save() {
    const price = Number(form.price);
    const stock = Number(form.stock);
    const threshold = Number(form.threshold);
    if (!form.name.trim() || !form.price || !form.stock || !form.threshold)
      return setError('Fill in the name, price, stock and threshold.');
    if (!(price >= 0) || ![stock, threshold].every((n) => Number.isInteger(n) && n >= 0))
      return setError('Enter valid numbers (no negatives).');

    const data = { name: form.name.trim(), category: form.category.trim(), price, stock, threshold };
    const write = product
      ? updateDoc(doc(db, ...path, product.id), data)
      : addDoc(collection(db, ...path), data);
    write.catch((e) => Alert.alert("Couldn't save", e.code));
    navigation.goBack();
  }

  function remove() {
    Alert.alert('Delete product?', product.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteDoc(doc(db, ...path, product.id)).catch((e) => Alert.alert("Couldn't delete", e.code));
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      {fields.map(([key, label, keyboardType]) => [
        <Text key={`${key}-label`} style={s.label}>{label}</Text>,
        <TextInput key={key} style={s.input} keyboardType={keyboardType} value={form[key]}
          onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))} />,
      ])}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Pressable style={s.button} onPress={save}>
        <Text style={s.buttonText}>{product ? 'Save changes' : 'Save product'}</Text>
      </Pressable>
      {product && <Text style={[s.link, { color: '#C0392B' }]} onPress={remove}>Delete product</Text>}
    </ScrollView>
  );
}