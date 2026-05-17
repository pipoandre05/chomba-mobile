import { useEffect } from 'react'
import { Stack, router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useFonts, Manrope_500Medium } from '@expo-google-fonts/manrope'
import { Epilogue_700Bold, Epilogue_800ExtraBold, Epilogue_900Black } from '@expo-google-fonts/epilogue'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { AuthProvider, useAuth } from '../lib/useAuth'
import { usePushNotifications } from '../lib/usePushNotifications'

function RootNavigator() {
  const { user, loading } = useAuth()
  usePushNotifications()

  useEffect(() => {
    if (loading) return
    if (user) {
      router.replace('/(app)/feed')
    } else {
      router.replace('/(auth)/login')
    }
  }, [user, loading])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
    </Stack>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Manrope_500Medium,
    Epilogue_700Bold,
    Epilogue_800ExtraBold,
    Epilogue_900Black,
  })

  if (!fontsLoaded) return null

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </AuthProvider>
    </GestureHandlerRootView>
  )
}
