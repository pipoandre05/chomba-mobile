/**
 * Requires: npx expo install expo-image-picker
 * Add to app.json plugins: ["expo-image-picker"]
 */
import { useState } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { useTheme } from '../../lib/theme'
import { Button } from './Button'
import { Input } from './Input'
import { Tag } from './Tag'

const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const CATEGORIAS = ['vestido', 'blusa', 'pantalón', 'falda', 'chaqueta', 'zapatos', 'accesorio', 'otro']

type FormState = {
  imageUri: string | null
  name: string
  description: string
  talla: string
  categoria: string
}

type Props = {
  onSubmit: (data: FormState) => Promise<void>
  onCancel: () => void
}

export function ItemUploadForm({ onSubmit, onCancel }: Props) {
  const { c, colors, fonts, fontSize, spacing } = useTheme()

  const [form, setForm] = useState<FormState>({
    imageUri: null,
    name: '',
    description: '',
    talla: '',
    categoria: '',
  })
  const [loading, setLoading] = useState(false)

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('permiso requerido', 'necesitamos acceso a tu galería para subir fotos')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    })
    if (!result.canceled) {
      setForm(f => ({ ...f, imageUri: result.assets[0].uri }))
    }
  }

  async function handleSubmit() {
    if (!form.imageUri) { Alert.alert('falta foto', 'agrega una foto de la prenda'); return }
    if (!form.name.trim()) { Alert.alert('falta nombre', 'ponle nombre a la prenda'); return }
    if (!form.talla) { Alert.alert('falta talla', 'selecciona la talla'); return }
    if (!form.categoria) { Alert.alert('falta categoría', 'selecciona la categoría'); return }

    setLoading(true)
    try {
      await onSubmit(form)
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={[styles.container, { paddingHorizontal: spacing.s20, paddingBottom: spacing.s80 }]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Photo picker */}
      <TouchableOpacity onPress={pickImage} activeOpacity={0.8} style={[styles.photoArea, { backgroundColor: c.surfaceRaised, borderColor: c.border }]}>
        {form.imageUri ? (
          <Image source={{ uri: form.imageUri }} style={styles.photo} resizeMode="cover" />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={[styles.photoIcon, { color: c.textTertiary }]}>+</Text>
            <Text style={[styles.photoLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}>
              agregar foto
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={[styles.fields, { marginTop: spacing.s32 }]}>
        <Input
          label="nombre de la prenda"
          value={form.name}
          onChangeText={v => setForm(f => ({ ...f, name: v }))}
          placeholder="ej: blazer negro oversized"
        />
        <Input
          label="descripción (opcional)"
          value={form.description}
          onChangeText={v => setForm(f => ({ ...f, description: v }))}
          placeholder="tela, estado, detalles..."
          multiline
        />
      </View>

      {/* Talla */}
      <View style={[styles.section, { marginTop: spacing.s32 }]}>
        <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 1.5 }]}>
          TALLA
        </Text>
        <View style={styles.tagRow}>
          {TALLAS.map(t => (
            <Tag
              key={t}
              label={t}
              selected={form.talla === t}
              onPress={() => setForm(f => ({ ...f, talla: t }))}
            />
          ))}
        </View>
      </View>

      {/* Categoría */}
      <View style={[styles.section, { marginTop: spacing.s24 }]}>
        <Text style={[styles.sectionLabel, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, letterSpacing: 1.5 }]}>
          CATEGORÍA
        </Text>
        <View style={styles.tagRow}>
          {CATEGORIAS.map(cat => (
            <Tag
              key={cat}
              label={cat}
              selected={form.categoria === cat}
              onPress={() => setForm(f => ({ ...f, categoria: cat }))}
            />
          ))}
        </View>
      </View>

      <View style={[styles.actions, { marginTop: spacing.s40, gap: spacing.s12 }]}>
        <Button label="subir prenda" onPress={handleSubmit} loading={loading} />
        <Button label="cancelar" onPress={onCancel} variant="ghost" />
      </View>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { paddingTop: 24 },
  photoArea: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // 0px radius
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    alignItems: 'center',
    gap: 8,
  },
  photoIcon: {
    fontSize: 40,
    lineHeight: 44,
  },
  photoLabel: {
    letterSpacing: 0,
  },
  fields: {
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    letterSpacing: 1.5,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actions: {},
})
