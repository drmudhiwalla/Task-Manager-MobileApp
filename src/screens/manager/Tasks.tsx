import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api, errMsg, Task, User } from '../../api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Loading,
  ProgressBar,
  colors,
  s,
} from '../../ui';

type Filter = 'all' | 'open' | 'done';

export default function Tasks({ navigation, route }: any) {
  const [allTasks, setAllTasks] = useState<Task[] | null>(null);
  const [staff, setStaff] = useState<User[]>([]);
  const [staffId, setStaffId] = useState<number | null>(route.params?.staffId ?? null);
  const [filter, setFilter] = useState<Filter>(route.params?.filter || 'all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (route.params?.filter) setFilter(route.params.filter);
    if (route.params?.staffId !== undefined) setStaffId(route.params.staffId);
  }, [route.params?.filter, route.params?.staffId]);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      try {
        const params: any = {};
        if (staffId) params.staffId = staffId;
        const [t, u] = await Promise.all([api.get('/tasks', { params }), api.get('/users')]);
        setAllTasks(t.data);
        setStaff(u.data);
      } catch (e) {
        Alert.alert('Error', errMsg(e));
      } finally {
        setRefreshing(false);
      }
    },
    [staffId]
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const counts = {
    all: allTasks?.length || 0,
    open: allTasks?.filter((t) => t.status !== 'done').length || 0,
    done: allTasks?.filter((t) => t.status === 'done').length || 0,
  };

  const filtered = (allTasks || []).filter((t) => {
    if (filter === 'open') return t.status !== 'done';
    if (filter === 'done') return t.status === 'done';
    return true;
  });

  const filterTabs: { key: Filter; label: string; color: string }[] = [
    { key: 'all', label: `All (${counts.all})`, color: colors.primary },
    { key: 'open', label: `Open (${counts.open})`, color: colors.primary },
    { key: 'done', label: `Done (${counts.done})`, color: colors.green },
  ];

  const openNewTask = () => navigation.navigate('TaskForm', staffId ? { assignedTo: staffId } : {});

  return (
    <ScrollView
      style={s.screen}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Button title="+ New task & assign" onPress={openNewTask} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginBottom: 4 }}>
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              activeOpacity={0.75}
              style={[s.chip, active && { backgroundColor: tab.color, borderColor: tab.color }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Text style={[s.label, { marginTop: 2 }]}>Filter by team member</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        {[{ id: 0, name: 'Everyone' }, ...staff].map((u) => {
          const active = (staffId ?? 0) === u.id;
          return (
            <TouchableOpacity
              key={u.id}
              onPress={() => setStaffId(u.id === 0 ? null : u.id)}
              activeOpacity={0.75}
              style={[s.chip, active && { backgroundColor: colors.text, borderColor: colors.text }]}
            >
              <Text style={{ color: active ? '#fff' : colors.text, fontWeight: active ? '600' : '400', fontSize: 13 }}>
                {u.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {!allTasks ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No tasks here"
          subtitle="Create a task and assign it to a team member."
          actionLabel="+ Create task"
          onAction={openNewTask}
        />
      ) : (
        filtered.map((t) => (
          <Card key={t.id} onPress={() => navigation.navigate('TaskForm', { task: t })}>
            <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'nowrap' }]}>
              <Text style={[s.title, { flex: 1, marginRight: 8 }]}>{t.title}</Text>
              <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '600' }}>{t.progress}%</Text>
            </View>

            <View style={[s.row, { marginTop: 6 }]}>
              <Badge
                text={t.status === 'done' ? 'done' : t.status === 'in_progress' ? 'in progress' : 'to do'}
                color={t.status === 'done' ? colors.green : t.status === 'in_progress' ? colors.primary : colors.muted}
              />
              {t.carriedOver && t.status !== 'done' ? (
                <Badge text="carried over" color={colors.amber} />
              ) : null}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <ProgressBar value={t.progress} />
            </View>

            <Text style={[s.muted, { marginTop: 6 }]}>{t.assignee?.name || 'Unassigned'}</Text>

            {t.carryNote && t.status !== 'done' ? (
              <Text style={[s.muted, { color: colors.amber, marginTop: 4 }]} numberOfLines={2}>
                Carry-forward: {t.carryNote}
              </Text>
            ) : null}
          </Card>
        ))
      )}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
