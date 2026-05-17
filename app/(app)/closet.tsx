import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native'
import { useTheme } from '../../lib/theme'
import { api, uploadImage } from '../../lib/api'
import { ItemUploadForm } from '../../components/ui/ItemUploadForm'

const { width: W } = Dimensions.get('window')

type ClosetItem = {
  _id: string
  title: string
  size: string
  photos: string[]
  status: string
}

type FormState = {
  imageUri: string | null
  name: string
  description: string
  talla: string
  categoria: string
}

type ThemeSlice = ReturnType<typeof useTheme>

export default function ClosetScreen() {
  const theme = useTheme()
  const { c, colors, fonts, fontSize, lineHeight, spacing, layout } = theme

  const [items, setItems] = useState<ClosetItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const loadItems = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get<ClosetItem[]>('/api/items')
      setItems(data)
    } catch {
      Alert.alert('error', 'no se pudo cargar tu closet')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadItems() }, [loadItems])

  async function handleSubmit(form: FormState) {
    if (!form.imageUri) return
    setUploading(true)
    try {
      const photoUrl = await uploadImage(form.imageUri)
      await api.post('/api/items', {
        title:       form.name,
        category:    form.categoria,
        size:        form.talla,
        description: form.description || undefined,
        photos:      [photoUrl],
        section:     'moda',
      })
      setShowUpload(false)
      await loadItems()
    } catch (e: unknown) {
      Alert.alert('error al subir', e instanceof Error ? e.message : 'intenta de nuevo')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: string) {
    Alert.alert(
      'eliminar prenda',
      '¿segura que quieres eliminar esta prenda?',
      [
        { text: 'cancelar', style: 'cancel' },
        {
          text: 'eliminar',
          style: 'destructive',
          onPress: async () => {
            setDeleting(id)
            try {
              await api.delete(`/api/items/${id}`)
              setItems(prev => prev.filter(i => i._id !== id))
            } catch {
              Alert.alert('error', 'no se pudo eliminar la prenda')
            } finally {
              setDeleting(null)
            }
          },
        },
      ]
    )
  }

  const colWidth = (W - layout.screenPaddingH * 2) / 2
  const imgHeight = colWidth * 1.3

  function renderItem({ item }: { item: ClosetItem }) {
    const isDeleting = deleting === item._id
    return (
      <View style={{ width: colWidth }}>
        <View style={{ opacity: isDeleting ? 0.4 : 1 }}>
          <Image
            source={{ uri: item.photos[0] ?? '' }}
            style={{ width: colWidth, height: imgHeight }}
            resizeMode="cover"
          />
          <View style={[styles.cardMeta, { paddingHorizontal: spacing.s12, paddingVertical: spacing.s8 }]}>
            <Text
              numberOfLines={1}
              style={[styles.cardName, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}
            >
              {item.title}
            </Text>
            <View style={[styles.tallaTag, { backgroundColor: c.surfaceRaised }]}>
              <Text style={{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.caption }}>
                {item.size}
              </Text>
            </View>
          </View>
        </View>

        {editMode && (
          <TouchableOpacity
            onPress={() => handleDelete(item._id)}
            disabled={isDeleting}
            style={[styles.deleteBtn, { backgroundColor: colors.closetNegro }]}
          >
            {isDeleting
              ? <ActivityIndicator color={colors.white} size="small" />
              : <Text style={{ color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.caption }}>eliminar</Text>
            }
          </TouchableOpacity>
        )}
      </View>
    )
  }

  // ── Empty state ────────────────────────────────────────────────────
  if (!loading && items.length === 0) {
    return (
      <View style={[styles.root, { backgroundColor: c.bg }]}>
        <ClosetHeader
          editMode={false}
          itemCount={0}
          onEdit={() => {}}
          onAdd={() => setShowUpload(true)}
          theme={theme}
        />
        <View style={[styles.emptyContainer, { paddingHorizontal: spacing.s40 }]}>
          <Text style={[styles.emptyTitle, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.subheading, lineHeight: lineHeight.subheading }]}>
            tu closet está vacío
          </Text>
          <Text style={[styles.emptyBody, { color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.body, marginTop: spacing.s12 }]}>
            sube tu primera prenda para empezar a hacer matches.
          </Text>
          <TouchableOpacity
            onPress={() => setShowUpload(true)}
            style={[styles.emptyBtn, { backgroundColor: colors.fucsia, marginTop: spacing.s32 }]}
          >
            <Text style={{ color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.body }}>
              subir prenda
            </Text>
          </TouchableOpacity>
        </View>

        <UploadModal
          visible={showUpload}
          uploading={uploading}
          onSubmit={handleSubmit}
          onClose={() => setShowUpload(false)}
          theme={theme}
        />
      </View>
    )
  }

  // ── Grid ───────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ClosetHeader
        editMode={editMode}
        itemCount={items.length}
        onEdit={() => setEditMode(e => !e)}
        onAdd={() => setShowUpload(true)}
        theme={theme}
      />

      {loading
        ? <View style={styles.loadingCenter}><ActivityIndicator color={colors.fucsia} /></View>
        : (
          <FlatList
            data={items}
            keyExtractor={i => i._id}
            numColumns={2}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: layout.screenPaddingH }}
            columnWrapperStyle={{ gap: 0 }}
            showsVerticalScrollIndicator={false}
          />
        )
      }

      <UploadModal
        visible={showUpload}
        uploading={uploading}
        onSubmit={handleSubmit}
        onClose={() => setShowUpload(false)}
        theme={theme}
      />
    </View>
  )
}

// ── Sub-components ─────────────────────────────────────────────────

function ClosetHeader({
  editMode, itemCount, onEdit, onAdd, theme,
}: {
  editMode: boolean
  itemCount: number
  onEdit: () => void
  onAdd: () => void
  theme: ThemeSlice
}) {
  const { c, colors, fonts, fontSize, spacing } = theme
  return (
    <View style={[styles.header, { paddingHorizontal: spacing.s20, borderBottomColor: c.border }]}>
      <View>
        <Text style={[styles.headerTitle, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
          mi closet
        </Text>
        {itemCount > 0 && (
          <Text style={{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption }}>
            {itemCount} {itemCount === 1 ? 'prenda' : 'prendas'}
          </Text>
        )}
      </View>
      <View style={styles.headerActions}>
        {itemCount > 0 && (
          <TouchableOpacity onPress={onEdit}>
            <Text style={{ color: editMode ? colors.fucsia : c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.bodySm }}>
              {editMode ? 'listo' : 'editar'}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onAdd}
          style={[styles.addBtn, { backgroundColor: colors.fucsia }]}
        >
          <Text style={{ color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.body, lineHeight: 20 }}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function UploadModal({
  visible, uploading, onSubmit, onClose, theme,
}: {
  visible: boolean
  uploading: boolean
  onSubmit: (form: FormState) => Promise<void>
  onClose: () => void
  theme: ThemeSlice
}) {
  const { c, colors } = theme
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalRoot, { backgroundColor: c.bg }]}>
        {uploading && (
          <View style={[styles.uploadingOverlay, { backgroundColor: `${c.bg}CC` }]}>
            <ActivityIndicator color={colors.fucsia} size="large" />
          </View>
        )}
        <ItemUploadForm onSubmit={onSubmit} onCancel={onClose} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  headerTitle: { letterSpacing: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: { gap: 4 },
  cardName: { letterSpacing: 0 },
  tallaTag: {
    alignSelf: 'flex-start',
    borderRadius: 9999,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  deleteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 9999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { textAlign: 'center', letterSpacing: 0 },
  emptyBody: { textAlign: 'center', letterSpacing: 0 },
  emptyBtn: { borderRadius: 9999, paddingVertical: 14, paddingHorizontal: 32 },
  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  modalRoot: { flex: 1 },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
})
