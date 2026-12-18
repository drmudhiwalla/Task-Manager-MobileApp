import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, Image } from 'react-native';
import { api, errMsg, photoUrl, todayStr, User, Task, Attendance } from '../../api';
import { Badge, Button, Card, Chips, Input, colors, fmtTime, priorityColor, s } from '../../ui';

interface ReviewData {
  attendance: Attendance | null;
  tasks: Task[];
  carryNotes: { id: number; taskId: number; note: string }[];
  points: { id: number; points: number; reason: string }[];
  pointsTotal: number;
}

export default function Review() {
  const [staff, setStaff] = useState<User[]>([]);
  const [staffId, setStaffId] = useState<number | null>(null);
  const [date, setDate] = useState(todayStr());
  const [data, setData] = useState<ReviewData | null>(null);
  const [points, setPoints] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => { api.get('/users').then((r) => setStaff(r.data)); }, []);

  const load = useCallback(async () => {
    if (!staffId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return setData(null);
    try {
      setData((await api.get(`/review/${staffId}/${date}`)).data);
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  }, [staffId, date]);
  useEffect(() => { load(); }, [load]);

  const addPoints = async () => {
    const n = Number(points);
    if (!Number.isInteger(n) || n === 0) return Alert.alert('Enter a whole number (e.g. 5 or -3)');
    try {
      await api.post('/points', { staffId, date, points: n, reason: reason.trim() });
      setPoints(''); setReason('');
      load();
    } catch (e) {
      Alert.alert('Error', errMsg(e));
    }
  };

  const a = data?.attendance;
  return (
    <ScrollView style={s.screen} keyboardShouldPersistTaps="handled">
      <Chips label="Staff" value={staffId} onChange={setStaffId} options={staff.map((u) => ({ label: u.name, value: u.id }))} />
      <Input label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} autoCapitalize="none" />

      {data && (
        <>
          <Card>
            <Text style={s.title}>Attendance</Text>
            {!a ? <Text style={s.muted}>Did not check in.</Text> : (
              <>
                <Text style={s.muted}>In: {fmtTime(a.checkInAt)}   Out: {fmtTime(a.checkOutAt)}</Text>
                <View style={{ flexDirection: 'row', marginTop: 8 }}>
                  <Image source={{ uri: photoUrl(a.checkInPhoto) }} style={{ width: 100, height: 100, borderRadius: 8, marginRight: 8 }} />
                  {a.checkOutPhoto ? <Image source={{ uri: photoUrl(a.checkOutPhoto) }} style={{ width: 100, height: 100, borderRadius: 8 }} /> : null}
                </View>
              </>
            )}
          </Card>

          <Text style={s.h2}>Tasks</Text>
          {data.tasks.length === 0 && <Text style={s.muted}>No tasks for this day.</Text>}
          {data.tasks.map((t) => {
            const note = data.carryNotes.find((n) => n.taskId === t.id);
            return (
              <Card key={t.id}>
                <Text style={s.title}>{t.title}</Text>
                <View style={[s.row, { marginTop: 6 }]}>
                  <Badge text={t.priority} color={priorityColor(t.priority)} />
                  <Badge text={t.status.replace('_', ' ')} color={t.status === 'done' ? colors.green : colors.amber} />
                  <Text style={s.muted}>{t.progress}%</Text>
                </View>
                {note ? <Text style={s.muted}>Carry-forward: {note.note}</Text> : null}
              </Card>
            );
          })}

          <Text style={s.h2}>Points (total {data.pointsTotal})</Text>
          {data.points.map((p) => (
            <Card key={p.id}>
              <Text style={[s.title, { color: p.points > 0 ? colors.green : colors.red }]}>{p.points > 0 ? '+' : ''}{p.points}</Text>
              <Text style={s.muted}>{p.reason}</Text>
            </Card>
          ))}
          {a?.checkOutAt ? (
            <Card>
              <Input label="Points (+ or -)" value={points} onChangeText={setPoints} keyboardType="numbers-and-punctuation" />
              <Input label="Reason" value={reason} onChangeText={setReason} maxLength={300} />
              <Button title="Add points" onPress={addPoints} disabled={!points || reason.trim().length < 3} />
            </Card>
          ) : <Text style={s.muted}>Points can be added after the staff checks out.</Text>}
        </>
      )}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
