import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Alert, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, Task, Attendance } from '../../api';
import { useAuth } from '../../auth';
import { Button, Card, Badge, Loading, colors, fmtTime, s } from '../../ui';

export default function StaffHome({ navigation }: any) {
  const { user, logout } = useAuth();
  const [att, setAtt] = useState<Attendance | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [a, t] = await Promise.all([api.get('/attendance/today'), api.get('/tasks/today')]);
      setAtt(a.data || null);
      setTasks(t.data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) return <Loading />;
  const checkedIn = !!att;
  const checkedOut = !!att?.checkOutAt;

  return (
    <ScrollView
      style={s.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Text style={s.h2}>Hi, {user?.name}</Text>
      <Card>
        {!checkedIn && <Text style={s.title}>You haven't checked in today</Text>}
        {checkedIn && <Text style={s.title}>Checked in at {fmtTime(att!.checkInAt)}</Text>}
        {checkedOut && (
          <Text style={s.muted}>Checked out at {fmtTime(att!.checkOutAt)}. Have a good evening!</Text>
        )}
        {!checkedIn && <Button title="Check in" onPress={() => navigation.navigate('Camera')} />}
        {checkedIn && !checkedOut && (
          <Button title="Check out" variant="danger" onPress={() => navigation.navigate('Checkout')} />
        )}
      </Card>

      <Text style={s.h2}>Today's tasks</Text>
      {!checkedIn && <Text style={s.muted}>Check in to update your tasks.</Text>}
      {tasks.length === 0 && <Text style={s.muted}>No tasks for today.</Text>}
      {tasks.map((t) => (
        <Card
          key={t.id}
          onPress={() => navigation.navigate('StaffTask', { task: t, canEdit: checkedIn && !checkedOut })}
        >
          <Text style={s.title}>{t.title}</Text>
          <View style={[s.row, { marginTop: 6 }]}>
            {t.carriedOver && t.status !== 'done' ? (
              <Badge text="carried over" color={colors.amber} />
            ) : null}
            {t.status === 'done' ? <Badge text="done" color={colors.green} /> : null}
            <Text style={s.muted}>{t.progress}%</Text>
          </View>
          {t.carryNote && t.status !== 'done' ? <Text style={s.muted}>Note: {t.carryNote}</Text> : null}
        </Card>
      ))}
      <Button title="Logout" variant="danger" onPress={logout} />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
