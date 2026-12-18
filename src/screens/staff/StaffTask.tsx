import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { api, errMsg, Task } from '../../api';
import { Badge, Button, Chips, priorityColor, s } from '../../ui';

export default function StaffTask({ route, navigation }: any) {
  const task: Task = route.params.task;
  const canEdit: boolean = route.params.canEdit;
  const [progress, setProgress] = useState<number>(task.progress);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await api.patch(`/tasks/${task.id}/progress`, { progress });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
    setBusy(false);
  };

  return (
    <View style={s.screen}>
      <Text style={s.h2}>{task.title}</Text>
      <View style={s.row}>
        <Badge text={task.priority} color={priorityColor(task.priority)} />
        <Text style={s.muted}>{task.dueDate ? `Due ${task.dueDate}` : 'No due date'}</Text>
      </View>
      {task.description ? <Text style={{ marginVertical: 12 }}>{task.description}</Text> : null}
      {task.carryNote ? <Text style={s.muted}>Carry-forward note: {task.carryNote}</Text> : null}
      <View style={{ height: 16 }} />
      <Chips
        label={`Progress: ${progress}%`}
        options={[0, 25, 50, 75, 100].map((n) => ({ label: `${n}%`, value: n }))}
        value={progress}
        onChange={canEdit ? setProgress : () => Alert.alert('Check in first', 'You must be checked in (and not checked out) to update tasks.')}
      />
      {canEdit && <Button title={busy ? 'Saving...' : 'Save progress'} onPress={save} disabled={busy || progress === task.progress} />}
    </View>
  );
}
