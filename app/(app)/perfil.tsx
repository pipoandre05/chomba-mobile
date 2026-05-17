import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { useTheme } from '../../lib/theme'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/useAuth'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

type UserProfile = {
  _id: string
  name: string
  email: string
  photo?: string
  bio?: string
  location?: string
  styles?: string[]
  interests?: string[]
  funFacts?: {
    referencia?: string
    buscaRopa?: string
    funFact?: string
  }
}

type ProfileData = {
  user: UserProfile
  items: unknown[]
  matchCount: number
}

type EditForm = {
  name: string
  bio: string
  location: string
  referencia: string
  buscaRopa: string
  funFact: string
}

export default function PerfilScreen() {
  const { logout } = useAuth()
  const { c, colors, fonts, fontSize, lineHeight, spacing } = useTheme()

  const [data, setData]         = useState<ProfileData | null>(null)
  const [loading, setLoading]   = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [saving, setSaving]     = useState(false)

  const [form, setForm] = useState<EditForm>({
    name: '', bio: '', location: '',
    referencia: '', buscaRopa: '', funFact: '',
  })

  const loadProfile = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<ProfileData>('/api/perfil')
      setData(res)
    } catch {
      Alert.alert('error', 'no se pudo cargar el perfil')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadProfile() }, [loadProfile])

  function openEdit() {
    if (!data) return
    const { user } = data
    setForm({
      name:       user.name ?? '',
      bio:        user.bio ?? '',
      location:   user.location ?? '',
      referencia: user.funFacts?.referencia ?? '',
      buscaRopa:  user.funFacts?.buscaRopa ?? '',
      funFact:    user.funFacts?.funFact ?? '',
    })
    setShowEdit(true)
  }

  async function handleSave() {
    if (!form.name.trim()) {
      Alert.alert('falta el nombre', 'ingresa tu nombre para continuar')
      return
    }
    setSaving(true)
    try {
      await api.patch('/api/perfil', {
        name:     form.name.trim(),
        bio:      form.bio.trim() || undefined,
        location: form.location.trim() || undefined,
        funFacts: {
          referencia: form.referencia.trim() || undefined,
          buscaRopa:  form.buscaRopa.trim() || undefined,
          funFact:    form.funFact.trim() || undefined,
        },
      })
      setShowEdit(false)
      await loadProfile()
    } catch (e: unknown) {
      Alert.alert('error al guardar', e instanceof Error ? e.message : 'intenta de nuevo')
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    Alert.alert(
      'cerrar sesión',
      '¿segura que quieres salir?',
      [
        { text: 'cancelar', style: 'cancel' },
        { text: 'salir', style: 'destructive', onPress: logout },
      ]
    )
  }

  if (loading) {
    return <View style={[styles.center, { backgroundColor: c.bg }]}><ActivityIndicator color={colors.fucsia} /></View>
  }

  if (!data) return null

  const { user, items, matchCount } = data
  const itemCount = Array.isArray(items) ? items.length : 0

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.s20, borderBottomColor: c.border }]}>
        <Text style={{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }}>
          perfil
        </Text>
        <TouchableOpacity onPress={openEdit}>
          <Text style={{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.bodySm }}>
            editar
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Avatar + name */}
        <View style={[styles.hero, { paddingHorizontal: spacing.s20, paddingTop: spacing.s32, paddingBottom: spacing.s24 }]}>
          <View style={[styles.avatar, { backgroundColor: c.surfaceRaised }]}>
            {user.photo
              ? <Image source={{ uri: user.photo }} style={styles.avatarImg} />
              : <Text style={{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.subheading }}>
                  {user.name.charAt(0).toLowerCase()}
                </Text>
            }
          </View>
          <Text style={[styles.userName, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.subheading, lineHeight: lineHeight.subheading, marginTop: spacing.s16 }]}>
            {user.name}
          </Text>
          {user.bio && (
            <Text style={[styles.bio, { color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.body, marginTop: spacing.s8 }]}>
              {user.bio}
            </Text>
          )}
          {user.location && (
            <Text style={[{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.bodySm, marginTop: spacing.s4 ?? 4 }]}>
              {user.location}
            </Text>
          )}
        </View>

        {/* Stats */}
        <View style={[styles.stats, { borderTopColor: c.border, borderBottomColor: c.border, paddingVertical: spacing.s20 }]}>
          <StatItem value={itemCount} label="prendas" colors={colors} fonts={fonts} fontSize={fontSize} c={c} />
          <View style={[styles.statDivider, { backgroundColor: c.border }]} />
          <StatItem value={matchCount} label="matches" colors={colors} fonts={fonts} fontSize={fontSize} c={c} />
        </View>

        {/* Fun facts */}
        {(user.funFacts?.referencia || user.funFacts?.buscaRopa || user.funFacts?.funFact) && (
          <View style={[styles.section, { paddingHorizontal: spacing.s20, paddingTop: spacing.s32, paddingBottom: spacing.s24, borderBottomColor: c.border }]}>
            <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 1.5 }]}>
              UN POCO SOBRE MÍ
            </Text>
            {user.funFacts.referencia && (
              <FunFactRow
                question="me visto como"
                answer={user.funFacts.referencia}
                c={c} fonts={fonts} fontSize={fontSize} spacing={spacing}
              />
            )}
            {user.funFacts.buscaRopa && (
              <FunFactRow
                question="busco"
                answer={user.funFacts.buscaRopa}
                c={c} fonts={fonts} fontSize={fontSize} spacing={spacing}
              />
            )}
            {user.funFacts.funFact && (
              <FunFactRow
                question="fun fact"
                answer={user.funFacts.funFact}
                c={c} fonts={fonts} fontSize={fontSize} spacing={spacing}
              />
            )}
          </View>
        )}

        {/* Account info */}
        <View style={[styles.section, { paddingHorizontal: spacing.s20, paddingTop: spacing.s24, paddingBottom: spacing.s8, borderBottomColor: c.border }]}>
          <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 1.5 }]}>
            CUENTA
          </Text>
          <Text style={[{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.bodySm, marginTop: spacing.s12 }]}>
            {user.email}
          </Text>
        </View>

        {/* Logout */}
        <View style={[{ paddingHorizontal: spacing.s20, paddingTop: spacing.s32, paddingBottom: spacing.s64 }]}>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.bodySm, textDecorationLine: 'underline' }}>
              cerrar sesión
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Edit modal */}
      <Modal visible={showEdit} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modalRoot, { backgroundColor: c.bg }]}>
          {/* Modal header */}
          <View style={[styles.modalHeader, { borderBottomColor: c.border, paddingHorizontal: spacing.s20 }]}>
            <TouchableOpacity onPress={() => setShowEdit(false)}>
              <Text style={{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.bodySm }}>
                cancelar
              </Text>
            </TouchableOpacity>
            <Text style={{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }}>
              editar perfil
            </Text>
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              {saving
                ? <ActivityIndicator color={colors.fucsia} size="small" />
                : <Text style={{ color: colors.fucsia, fontFamily: fonts.sans, fontSize: fontSize.bodySm }}>
                    guardar
                  </Text>
              }
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={[styles.modalContent, { paddingHorizontal: spacing.s20, paddingBottom: spacing.s80 }]}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.formSection, { gap: spacing.s24 }]}>
              <Input
                label="nombre"
                value={form.name}
                onChangeText={v => setForm(f => ({ ...f, name: v }))}
                autoCapitalize="words"
                placeholder="valentina"
              />
              <Input
                label="bio"
                value={form.bio}
                onChangeText={v => setForm(f => ({ ...f, bio: v }))}
                placeholder="cuéntanos algo sobre ti"
                multiline
              />
              <Input
                label="ubicación"
                value={form.location}
                onChangeText={v => setForm(f => ({ ...f, location: v }))}
                placeholder="santiago, chile"
              />
            </View>

            <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 1.5, marginTop: spacing.s40, marginBottom: spacing.s24 }]}>
              UN POCO SOBRE MÍ
            </Text>

            <View style={{ gap: spacing.s24 }}>
              <Input
                label="me visto como"
                value={form.referencia}
                onChangeText={v => setForm(f => ({ ...f, referencia: v }))}
                placeholder="una mezcla entre... y..."
              />
              <Input
                label="busco"
                value={form.buscaRopa}
                onChangeText={v => setForm(f => ({ ...f, buscaRopa: v }))}
                placeholder="blazers vintage, jeans anchos..."
              />
              <Input
                label="fun fact"
                value={form.funFact}
                onChangeText={v => setForm(f => ({ ...f, funFact: v }))}
                placeholder="algo que nadie sabe de ti"
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}

// ── Sub-components ────────────────────────────────────────────────

type ThemeSlice = ReturnType<typeof useTheme>

function StatItem({
  value, label, colors, fonts, fontSize, c,
}: {
  value: number
  label: string
  colors: ThemeSlice['colors']
  fonts: ThemeSlice['fonts']
  fontSize: ThemeSlice['fontSize']
  c: ThemeSlice['c']
}) {
  return (
    <View style={styles.statItem}>
      <Text style={{ color: colors.fucsia, fontFamily: fonts.sans, fontSize: fontSize.subheading }}>
        {value}
      </Text>
      <Text style={{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.caption }}>
        {label}
      </Text>
    </View>
  )
}

function FunFactRow({
  question, answer, c, fonts, fontSize, spacing,
}: {
  question: string
  answer: string
  c: ThemeSlice['c']
  fonts: ThemeSlice['fonts']
  fontSize: ThemeSlice['fontSize']
  spacing: ThemeSlice['spacing']
}) {
  return (
    <View style={{ marginTop: spacing.s16, gap: 4 }}>
      <Text style={{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 0 }}>
        {question}
      </Text>
      <Text style={{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body, letterSpacing: 0 }}>
        {answer}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  hero: { alignItems: 'center' },
  avatar: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // 0px radius — structural
  },
  avatarImg: { width: 80, height: 80 },
  userName: { textAlign: 'center', letterSpacing: 0 },
  bio: { textAlign: 'center', letterSpacing: 0, maxWidth: 280 },
  stats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statDivider: { width: 1 },
  section: { borderBottomWidth: 1 },
  sectionLabel: { letterSpacing: 1.5 },
  modalRoot: { flex: 1 },
  modalHeader: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  modalContent: { paddingTop: 32 },
  formSection: {},
})
