import { useEffect, useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s, green } from '../theme';

const row = { flexDirection: 'row', justifyContent: 'space-between' };

export default function ReportsScreen() {
  const [daysAgo, setDaysAgo] = useState(0);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - daysAgo);
  const from = start.getTime();

  useEffect(() => {
    const end = new Date(from);
    end.setDate(end.getDate() + 1);
    setSales([]);
    setError('');
    return onSnapshot(
      query(collection(db, 'users', auth.currentUser.uid, 'sales'),
        where('createdAt', '>=', new Date(from)), where('createdAt', '<', end)),
      (snap) => setSales(snap.docs.map((d) => d.data())),
      (e) => setError(`Couldn't load sales. (${e.code})`)
    );
  }, [from]);

  const total = sales.reduce((sum, x) => sum + x.total, 0);
  const itemsSold = sales.reduce((sum, x) => sum + x.itemCount, 0);

  const sumBy = (key) => {
    const totals = {};
    sales.forEach((sale) =>
      sale.items.forEach((i) => {
        const name = i[key] || 'Uncategorized';
        totals[name] = (totals[name] || 0) + i.price * i.qty;
      })
    );
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  };

  const section = (title, list) => (
    <View style={[s.input, { gap: 8 }]}>
      <Text style={s.label}>{title}</Text>
      {list.length === 0 && <Text>No sales on this day.</Text>}
      {list.map(([name, amount]) => (
        <View key={name} style={row}>
          <Text>{name}</Text>
          <Text>₱{amount.toFixed(2)}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ padding: 20, paddingTop: 56 }}>
      <Text style={s.title}>Daily sales report</Text>
      <View style={[row, s.input]}>
        <Text style={{ color: green }} onPress={() => setDaysAgo(daysAgo + 1)}>‹ Previous</Text>
        <Text>{daysAgo === 0 ? 'Today' : start.toDateString()}</Text>
        <Text style={{ color: daysAgo ? green : '#ccc' }}
          onPress={() => setDaysAgo(Math.max(0, daysAgo - 1))}>Next ›</Text>
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}

      <View style={{ backgroundColor: green, borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <Text style={{ color: '#fff' }}>Total sales</Text>
        <Text style={{ color: '#fff', fontSize: 36, fontWeight: 'bold' }}>₱{total.toFixed(2)}</Text>
        <Text style={{ color: '#fff' }}>
          {sales.length} transactions · {itemsSold} items · ₱{(total / (sales.length || 1)).toFixed(2)} average
        </Text>
      </View>

      {section('Sales by product', sumBy('name'))}
      {section('Sales by category', sumBy('category'))}
    </ScrollView>
  );
}