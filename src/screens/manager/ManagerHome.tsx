import React from 'react';
import { Text, View } from 'react-native';
import { useAuth } from '../../auth';
import { Button, s } from '../../ui';

export default function ManagerHome({ navigation }: any) {
  const { user, logout } = useAuth();
  return (
    <View style={s.screen}>
      <Text style={s.h2}>Hi, {user?.name}</Text>
      <Button title="Tasks" onPress={() => navigation.navigate('Tasks')} />
      <Button title="Daily review & points" onPress={() => navigation.navigate('Review')} />
      <Button title="Staff" onPress={() => navigation.navigate('Staff')} />
      <View style={{ height: 20 }} />
      <Button title="Logout" variant="secondary" onPress={logout} />
    </View>
  );
}
