import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, User } from '../../api';
import { Badge, Button, Card, Input, Loading, colors, s } from '../../ui';

export default function Staff() {
  const [staff, setStaff] = useState<User[] | null>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      setStaff((await api.get('/users')).data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const add = async () => {
    try {
      await api.post('/users', { name: name.trim(), username: username.trim(), password });
      setName(''); setUsername(''); setPassword(''); setShowForm(false);
      load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  };
  const toggle = async (u: User) => {
    try {
      await api.patch(`/users/${u.id}`, { isActive: !u.isActive });
      load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  };

  return (
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      <Button title={showForm ? 'Cancel' : '+ Add staff'} variant={showForm ? 'secondary' : 'primary'} onPress={() => setShowForm(!showForm)} />
      {showForm && (
        <Card>
          <Input label="Name" value={name} onChangeText={setName} />
          <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
          <Input label="Password (min 6)" value={password} onChangeText={setPassword} secureTextEntry />
          <Button title="Create" onPress={add} disabled={!name || username.length < 3 || password.length < 6} />
        </Card>
      )}
      {!staff ? <Loading /> : staff.map((u) => (
        <Card key={u.id}>
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <View>
              <Text style={s.title}>{u.name}</Text>
              <Text style={s.muted}>@{u.username}</Text>
            </View>
            <View style={s.row}>
              <Badge text={u.isActive ? 'active' : 'inactive'} color={u.isActive ? colors.green : colors.muted} />
              <Button title={u.isActive ? 'Deactivate' : 'Activate'} variant="secondary" onPress={() => toggle(u)} />
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
