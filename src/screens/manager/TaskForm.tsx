import React, { useEffect, useState } from 'react';
import { Text, ScrollView, Alert, View } from 'react-native';
import { api, errMsg, Task, User } from '../../api';
import { Button, Chips, Input, s } from '../../ui';

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

// Create a task, or edit priority/due date, reassign, and review completion.
export default function TaskForm({ route, navigation }: any) {
  const task: Task | undefined = route.params?.task;
  const [staff, setStaff] = useState<User[]>([]);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<Task['priority']>(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [assignedTo, setAssignedTo] = useState<number | null>(task?.assignedTo ?? null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users').then((r) => setStaff(r.data.filter((u: User) => u.isActive)));
  }, []);

  const run = async (fn: () => Promise<any>) => {
    setBusy(true);
    try {
      await fn();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
    setBusy(false);
  };

  const save = () => {
    if (!title.trim()) return Alert.alert('Title is required');
    if (dueDate && !isDate(dueDate)) return Alert.alert('Due date must be YYYY-MM-DD');
    if (!assignedTo) return Alert.alert('Select a staff member');
    run(async () => {
      if (!task) {
        await api.post('/tasks', { title: title.trim(), description: description || undefined, priority, dueDate: dueDate || undefined, assignedTo });
      } else {
        await api.patch(`/tasks/${task.id}`, { title: title.trim(), description: description || null, priority, dueDate: dueDate || null });
        if (assignedTo !== task.assignedTo) await api.patch(`/tasks/${task.id}/reassign`, { assignedTo });
      }
    });
  };

  const review = (decision: 'approved' | 'rework') => run(() => api.patch(`/tasks/${task!.id}/review`, { decision }));

  return (
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      <Input label="Title" value={title} onChangeText={setTitle} />
      <Input label="Description" value={description} onChangeText={setDescription} multiline />
      <Chips label="Priority" value={priority} onChange={setPriority} options={[{ label: 'Low', value: 'low' }, { label: 'Medium', value: 'medium' }, { label: 'High', value: 'high' }]} />
      <Input label="Due date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-12-31" autoCapitalize="none" />
      <Chips label={task ? 'Assigned to (change to reassign)' : 'Assign to'} value={assignedTo} onChange={setAssignedTo} options={staff.map((u) => ({ label: u.name, value: u.id }))} />
      <Button title={busy ? 'Saving...' : task ? 'Save changes' : 'Create task'} onPress={save} disabled={busy} />

      {task?.status === 'done' && task.reviewStatus === 'pending' && (
        <View style={{ marginTop: 16 }}>
          <Text style={s.h2}>Review completion</Text>
          <Button title="Approve" onPress={() => review('approved')} disabled={busy} />
          <Button title="Send back for rework" variant="danger" onPress={() => review('rework')} disabled={busy} />
        </View>
      )}
      {task?.carryNote && task.status !== 'done' ? <Text style={[s.muted, { marginTop: 12 }]}>Carry-forward note: {task.carryNote}</Text> : null}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
