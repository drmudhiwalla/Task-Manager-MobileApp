import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { api, errMsg, photoForm, Task } from '../../api';
import CameraCapture from '../../CameraCapture';
import { Button, Card, Input, Loading, s } from '../../ui';

// Step 1: review open tasks + carry-forward notes. Step 2: checkout photo.
export default function Checkout({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [step, setStep] = useState<'notes' | 'photo'>('notes');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/attendance/open-tasks').then((r) => setTasks(r.data)).catch((e) => Alert.alert('Error', errMsg(e)));
  }, []);

  if (!tasks) return <Loading />;
  const allNotes = tasks.every((t) => (notes[t.id] || '').trim().length > 0);

  if (step === 'photo') {
    return (
      <View style={{ flex: 1 }}>
        <CameraCapture
          busy={busy}
          onCapture={async (uri) => {
            setBusy(true);
            try {
              const payload = tasks.map((t) => ({ taskId: t.id, note: notes[t.id].trim() }));
              await api.post('/attendance/check-out', photoForm(uri, { notes: JSON.stringify(payload) }), {
                headers: { 'Content-Type': 'multipart/form-data' },
              });
              navigation.goBack();
            } catch (e) {
              Alert.alert('Check-out failed', errMsg(e));
              setBusy(false);
            }
          }}
        />
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      <Text style={s.h2}>Open tasks</Text>
      {tasks.length === 0 && <Text style={s.muted}>All tasks are complete. You're ready to check out.</Text>}
      {tasks.length > 0 && <Text style={s.muted}>Add a short carry-forward note for each open task.</Text>}
      <View style={{ height: 8 }} />
      {tasks.map((t) => (
        <Card key={t.id}>
          <Text style={s.title}>{t.title} ({t.progress}%)</Text>
          <View style={{ height: 8 }} />
          <Input placeholder="Carry-forward note" maxLength={300} value={notes[t.id] || ''} onChangeText={(v) => setNotes({ ...notes, [t.id]: v })} />
        </Card>
      ))}
      <Button title="Continue to photo" onPress={() => setStep('photo')} disabled={!allNotes} />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
