import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { api, errMsg, Task, User } from '../../api';
import { Badge, Button, Card, Chips, Input, ProgressBar, colors, s } from '../../ui';

// Create & assign a task, or view status, edit details, and reassign.
export default function TaskForm({ route, navigation }: any) {
  const initialTask: Task | undefined = route.params?.task;
  const [task, setTask] = useState<Task | undefined>(initialTask);
  const [staff, setStaff] = useState<User[]>([]);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [assignedTo, setAssignedTo] = useState<number | null>(
    initialTask?.assignedTo ?? route.params?.assignedTo ?? null
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: task ? 'Task Details' : 'New Task' });
  }, [navigation, task]);

  useEffect(() => {
    api
      .get('/users')
      .then((r) => {
        setStaff(r.data);
        setStaffLoaded(true);
      })
      .catch((e) => {
        setStaffLoaded(true);
        Alert.alert('Error', errMsg(e));
      });
  }, []);

  const selectableStaff = staff.filter((u) => u.isActive || u.id === task?.assignedTo);
  const activeCount = staff.filter((u) => u.isActive).length;

  const save = async () => {
    if (!title.trim()) return Alert.alert('Title is required', 'Give the task a short, clear title.');
    if (!assignedTo) return Alert.alert('Assign to someone', 'Select a team member for this task.');

    setBusy(true);
    try {
      if (!task) {
        await api.post('/tasks', {
          title: title.trim(),
          description: description.trim() || undefined,
          assignedTo,
        });
      } else {
        const updated = await api.patch(`/tasks/${task.id}`, {
          title: title.trim(),
          description: description.trim() || null,
        });
        setTask(updated.data);
        if (assignedTo !== task.assignedTo) {
          await api.patch(`/tasks/${task.id}/reassign`, { assignedTo });
        }
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const statusLabel =
    task?.status === 'done' ? 'Done' : task?.status === 'in_progress' ? 'In progress' : 'To do';
  const statusColor =
    task?.status === 'done' ? colors.green : task?.status === 'in_progress' ? colors.primary : colors.muted;

  return (
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      {task ? (
        <Card>
          <View style={[s.row, { justifyContent: 'space-between' }]}>
            <Badge text={statusLabel} color={statusColor} />
            <Text style={{ fontWeight: '700', color: colors.text }}>{task.progress}% complete</Text>
          </View>
          <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center' }}>
            <ProgressBar value={task.progress} />
          </View>
          {task.carryNote && task.status !== 'done' ? (
            <View
              style={{
                marginTop: 10,
                backgroundColor: colors.amberSoft,
                padding: 10,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: '#fde68a',
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.amber }}>Carry-forward note</Text>
              <Text style={{ fontSize: 13, color: colors.text, marginTop: 2 }}>{task.carryNote}</Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <Input
          label="Task title *"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Call follow-up patients"
        />

        <Text style={s.label}>Assign to *</Text>
        {staffLoaded && activeCount === 0 && !task ? (
          <View style={{ marginBottom: 12 }}>
            <Text style={[s.muted, { marginBottom: 6 }]}>No active team members yet.</Text>
            <Button
              title="+ Add team member"
              variant="ghost"
              compact
              onPress={() => navigation.navigate('Staff')}
            />
          </View>
        ) : (
          <Chips
            value={assignedTo}
            onChange={setAssignedTo}
            options={selectableStaff.map((u) => ({
              label: u.isActive ? u.name : `${u.name} (inactive)`,
              value: u.id,
            }))}
          />
        )}

        <Input
          label="Details / instructions (optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add any extra details for the staff member"
          multiline
        />

        <Button
          title={busy ? 'Saving...' : task ? 'Save changes' : 'Create & assign task'}
          onPress={save}
          disabled={busy}
        />
      </Card>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
