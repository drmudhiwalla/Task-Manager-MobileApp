import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { api, errMsg, photoForm } from '../../api';
import CameraCapture from '../../CameraCapture';

// Check-in: photo only; server records the timestamp.
export default function CheckInCamera({ navigation }: any) {
  const [busy, setBusy] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <CameraCapture
        busy={busy}
        onCapture={async (uri) => {
          setBusy(true);
          try {
            await api.post('/attendance/check-in', photoForm(uri), { headers: { 'Content-Type': 'multipart/form-data' } });
            navigation.goBack();
          } catch (e) {
            Alert.alert('Check-in failed', errMsg(e));
            setBusy(false);
          }
        }}
      />
    </View>
  );
}
