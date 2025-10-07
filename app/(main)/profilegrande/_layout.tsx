import { Stack } from 'expo-router';
import React from 'react';

export default function layout() {
  return (
    <Stack>
        <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="edit-profile"/>
        <Stack.Screen name="profile" />
        {/* Chat individual (ruta dinámica) */}
     </Stack>
    </Stack>
  )
}
