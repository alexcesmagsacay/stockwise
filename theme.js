import { StyleSheet } from 'react-native';

export const green = '#167A4A';

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8F5' },
  content: { padding: 24, paddingTop: 72 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F5F8F5' },
  brand: { fontSize: 20, fontWeight: 'bold', color: green, marginBottom: 32 },
  title: { fontSize: 30, color: '#14261C', marginBottom: 8 },
  sub: { fontSize: 15, color: '#6B7A70', marginBottom: 24 },
  label: { fontWeight: '600', color: '#14261C', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDE5DF', borderRadius: 12, padding: 14, marginBottom: 16, color: '#14261C' },
  button: { backgroundColor: green, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: green, fontWeight: 'bold', textAlign: 'center', marginTop: 20 },
  error: { color: '#C0392B', marginBottom: 8 },
});