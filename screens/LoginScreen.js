import { useState } from 'react';
import { ScrollView, Text, TextInput, Pressable, Alert } from 'react-native';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { s } from '../theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function logIn() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setError('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      setError(`Couldn't log in. Check your details and connection. (${e.code})`);
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email.trim()) return setError('Type your email first.');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert('Check your email', 'If the account exists, a reset link is on its way.');
    } catch (e) {
      setError(`Couldn't send the link. (${e.code})`);
    }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Text style={s.brand}>StockWise</Text>
      <Text style={s.title}>Welcome back!</Text>
      <Text style={s.sub}>Log in to see how your store is doing.</Text>

      <Text style={s.label}>Email address</Text>
      <TextInput style={s.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={s.label}>Password</Text>
      <TextInput style={s.input} value={password} onChangeText={setPassword} secureTextEntry />

      {error ? <Text style={s.error}>{error}</Text> : null}
      <Pressable style={s.button} onPress={logIn} disabled={busy}>
        <Text style={s.buttonText}>{busy ? 'Logging in...' : 'Log in'}</Text>
      </Pressable>

      <Text style={s.link} onPress={resetPassword}>Forgot password?</Text>
      <Text style={s.link} onPress={() => navigation.navigate('SignUp')}>Create an account</Text>
    </ScrollView>
  );
}