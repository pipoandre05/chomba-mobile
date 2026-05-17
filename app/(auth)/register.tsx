import { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native'
import { router, Link } from 'expo-router'
import { register } from '../../lib/auth'
import { useAuth } from '../../lib/useAuth'
import { useTheme } from '../../lib/theme'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

export default function RegisterScreen() {
  const { login } = useAuth()
  const { c, colors, fonts, fontSize, lineHeight, letterSpacing, spacing } = useTheme()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister() {
    if (!name || !email || !password) {
      Alert.alert('faltan datos', 'completa todos los campos')
      return
    }
    if (password.length < 8) {
      Alert.alert('contraseña muy corta', 'usa al menos 8 caracteres')
      return
    }
    setLoading(true)
    try {
      await register(name.trim(), email.trim().toLowerCase(), password)
      await login(email.trim().toLowerCase(), password)
      router.replace('/(app)/feed')
    } catch (e: unknown) {
      Alert.alert('error al registrarse', e instanceof Error ? e.message : 'no se pudo crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingHorizontal: spacing.s20 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Wordmark */}
        <View style={styles.wordmarkRow}>
          <Text style={[
            styles.wordmark,
            {
              color: c.text,
              fontFamily: fonts.dispXl,
              fontSize: fontSize.headingLg,
              lineHeight: lineHeight.headingLg,
              letterSpacing: letterSpacing.headingLg,
            },
          ]}>
            chomba
          </Text>
          <Text style={[
            styles.wordmark,
            {
              color: colors.fucsia,
              fontFamily: fonts.dispXl,
              fontSize: fontSize.headingLg,
              lineHeight: lineHeight.headingLg,
              letterSpacing: letterSpacing.headingLg,
            },
          ]}>
            .
          </Text>
        </View>

        <Text style={[
          styles.tagline,
          {
            color: c.textSecondary,
            fontFamily: fonts.sans,
            fontSize: fontSize.body,
            lineHeight: lineHeight.body,
            marginTop: spacing.s8,
          },
        ]}>
          crea tu cuenta
        </Text>

        {/* Form */}
        <View style={[styles.form, { marginTop: spacing.s48 }]}>
          <Input
            label="nombre"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            placeholder="valentina"
          />
          <Input
            label="email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="hola@chomba.cl"
          />
          <Input
            label="contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="mínimo 8 caracteres"
          />
        </View>

        <Button
          label="crear cuenta"
          onPress={handleRegister}
          loading={loading}
          style={{ marginTop: spacing.s32 }}
        />

        <Link href="/(auth)/login" asChild>
          <Text style={StyleSheet.flatten([
            styles.link,
            {
              color: c.textSecondary,
              fontFamily: fonts.sans,
              fontSize: fontSize.bodySm,
              marginTop: spacing.s24,
            },
          ])}>
            ¿ya tienes cuenta?{' '}
            <Text style={{ color: c.text }}>inicia sesión</Text>
          </Text>
        </Link>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', paddingVertical: 64 },
  wordmarkRow: { flexDirection: 'row', alignItems: 'baseline' },
  wordmark: {},
  tagline: {},
  form: { gap: 24 },
  link: { textAlign: 'center' },
})
