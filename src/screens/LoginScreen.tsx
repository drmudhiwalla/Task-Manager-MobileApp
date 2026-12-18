import React, { useState } from 'react';
import { Text, KeyboardAvoidingView, Platform, View } from 'react-native';
import { useAuth } from '../auth';
import { errMsg } from '../api';
import { Button, Input, s } from '../ui';

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (e) {
      setError(errMsg(e));
    }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.screen, { justifyContent: 'center' }]}>
      <Text style={[s.h2, { fontSize: 26, marginBottom: 24 }]}>Task Manager</Text>
      <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}
      <Button title={busy ? 'Signing in...' : 'Login'} onPress={submit} disabled={busy || !username || !password} />
      <View />
    </KeyboardAvoidingView>
  );
}
