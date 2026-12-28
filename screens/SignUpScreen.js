import { useState } from 'react';
import { ScrollView, Text, TextInput, Pressable, Alert } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { s } from '../theme';

const fields = [
  ['fullName', 'Full name', { placeholder: 'e.g. Maria Santos' }],
  ['shopName', 'Shop name', { placeholder: 'e.g. Santos Sari-Sari Store' }],
  ['email', 'Email address', { placeholder: 'example@email.com', autoCapitalize: 'none', keyboardType: 'email-address' }],
  ['password', 'Password', { placeholder: 'e.g. store1234', secureTextEntry: true, hint: 'At least 8 characters, with a letter and a number.' }],
  ['confirm', 'Confirm password', { placeholder: 'Type your password again', secureTextEntry: true }],
];

export default function SignUpScreen({ navigation }) {
  const [form, setForm] = useState({ fullName: '', shopName: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signUp() {
    const { fullName, shopName, email, password, confirm } = form;
    if (!fullName.trim() || !shopName.trim() || !email.trim()) return setError('Fill in all fields.');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      return setError('Use at least 8 characters, with a letter and a number.');
    if (password !== confirm) return setError("Passwords don't match.");

    setError('');
    setBusy(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await setDoc(doc(db, 'users', user.uid), { fullName: fullName.trim(), shopName: shopName.trim() });
    } catch (e) {
      Alert.alert('Sign up problem', e.code || e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.brand}>StockWise</Text>
      <Text style={s.title}>Let's set up your shop.</Text>
      <Text style={s.sub}>Less paperwork. More time for your business.</Text>

      {fields.map(([key, label, props]) => (
        <Field key={key} label={label} {...props}
          value={form[key]} onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))} />
      ))}

      {error ? <Text style={s.error}>{error}</Text> : null}
      <Pressable style={s.button} onPress={signUp} disabled={busy}>
        <Text style={s.buttonText}>{busy ? 'Creating...' : 'Create account'}</Text>
      </Pressable>
      <Text style={s.link} onPress={() => navigation.goBack()}>Already have an account? Log in</Text>
    </ScrollView>
  );
}

function Field({ label, hint, ...props }) {
  return (
    <>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} placeholderTextColor="#9AA59E" {...props} />
      {hint ? <Text style={{ color: '#6B7A70', marginTop: -10, marginBottom: 16 }}>{hint}</Text> : null}
    </>
  );
}