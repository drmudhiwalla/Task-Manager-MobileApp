import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, Task, User } from '../../api';
import { useAuth } from '../../auth';
import { Button, Card, MenuTile, StatTile, colors, s } from '../../ui';

export default function ManagerHome({ navigation }: any) {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [t, u] = await Promise.all([api.get('/tasks'), api.get('/users')]);
      setTasks(t.data);
      setStaff(u.data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const openCount = tasks.filter((t) => t.status !== 'done').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;
  const activeStaff = staff.filter((u) => u.isActive);
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <ScrollView
      style={s.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Text style={{ fontSize: 24, fontWeight: '700', color: colors.text }}>Hi, {user?.name}</Text>
      <Text style={[s.muted, { marginBottom: 14 }]}>{dateLabel} · Team overview</Text>

      {error ? (
        <Card style={{ backgroundColor: colors.redSoft, borderColor: '#fecaca' }}>
          <Text style={{ color: colors.red, fontSize: 13 }}>Could not refresh summary: {error}</Text>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        <StatTile
          label="Open tasks"
          value={openCount}
          accent={colors.primary}
          onPress={() => navigation.navigate('Tasks', { filter: 'open' })}
        />
        <StatTile
          label="Done"
          value={doneCount}
          accent={colors.green}
          bg={doneCount > 0 ? colors.greenSoft : colors.card}
          onPress={() => navigation.navigate('Tasks', { filter: 'done' })}
        />
        <StatTile
          label="Active team"
          value={activeStaff.length}
          accent={colors.text}
          onPress={() => navigation.navigate('Staff')}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
        <Button
          title="+ New task"
          onPress={() => navigation.navigate('TaskForm', {})}
          style={{ flex: 1 }}
        />
        <Button
          title="Give points"
          variant="ghost"
          onPress={() => navigation.navigate('Review', {})}
          style={{ flex: 1, borderWidth: 1, borderColor: '#bfdbfe' }}
        />
      </View>

      <Text style={[s.h2, { marginTop: 4 }]}>Manage</Text>

      <MenuTile
        title="Tasks & Assign"
        subtitle="Create, assign, and track team work progress"
        accentColor={colors.primary}
        bgColor={colors.primarySoft}
        borderColor="#bfdbfe"
        onPress={() => navigation.navigate('Tasks', { filter: 'all' })}
      />

      <MenuTile
        title="Daily Review & Points"
        subtitle="Check attendance photos, carry-forward notes, and award points"
        accentColor={colors.amber}
        bgColor={colors.amberSoft}
        borderColor="#fde68a"
        onPress={() => navigation.navigate('Review', {})}
      />

      <MenuTile
        title="Team Members"
        subtitle={
          staff.length === 0
            ? 'Add your first staff member to start assigning tasks'
            : `${activeStaff.length} active · Add staff, assign tasks, reset passwords`
        }
        badgeText={staff.length === 0 ? 'Start here' : undefined}
        badgeColor={colors.green}
        accentColor={colors.green}
        bgColor={colors.greenSoft}
        borderColor="#bbf7d0"
        onPress={() => navigation.navigate('Staff')}
      />

      <View style={{ height: 14 }} />
      <Button title="Logout" variant="danger" onPress={logout} />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
