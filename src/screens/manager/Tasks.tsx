import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, Task, User } from '../../api';
import { Badge, Button, Card, Chips, Loading, colors, priorityColor, s } from '../../ui';

export default function Tasks({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [staff, setStaff] = useState<User[]>([]);
  const [staffId, setStaffId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'review'>('all');

  const load = useCallback(async () => {
    try {
      const params: any = {};
      if (staffId) params.staffId = staffId;
      if (filter === 'review') params.reviewStatus = 'pending';
      const [t, u] = await Promise.all([api.get('/tasks', { params }), api.get('/users')]);
      setTasks(filter === 'open' ? t.data.filter((x: Task) => x.status !== 'done') : t.data);
      setStaff(u.data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  }, [staffId, filter]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScrollView style={s.screen}>
      <Button title="+ New task" onPress={() => navigation.navigate('TaskForm', {})} />
      <View style={{ height: 8 }} />
      <Chips
        value={filter}
        onChange={setFilter}
        options={[{ label: 'All', value: 'all' }, { label: 'Open', value: 'open' }, { label: 'To review', value: 'review' }]}
      />
      <Chips
        value={staffId ?? 0}
        onChange={(v) => setStaffId(v === 0 ? null : v)}
        options={[{ label: 'Everyone', value: 0 }, ...staff.map((u) => ({ label: u.name, value: u.id }))]}
      />
      {!tasks ? <Loading /> : tasks.length === 0 ? <Text style={s.muted}>No tasks.</Text> : null}
      {tasks?.map((t) => (
        <Card key={t.id} onPress={() => navigation.navigate('TaskForm', { task: t })}>
          <Text style={s.title}>{t.title}</Text>
          <View style={[s.row, { marginTop: 6 }]}>
            <Badge text={t.priority} color={priorityColor(t.priority)} />
            {t.status === 'done' && <Badge text={t.reviewStatus === 'approved' ? 'approved' : 'needs review'} color={t.reviewStatus === 'approved' ? colors.green : colors.amber} />}
            {t.carriedOver && t.status !== 'done' && <Badge text="carried over" color={colors.amber} />}
            <Text style={s.muted}>{t.assignee?.name} · {t.progress}%{t.dueDate ? ` · due ${t.dueDate}` : ''}</Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
