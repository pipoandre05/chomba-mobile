import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { router } from 'expo-router'
import { useTheme } from '../../lib/theme'
import { api } from '../../lib/api'

type MatchItem = {
  _id: string
  status: 'new' | 'active' | 'confirmed' | 'cancelled'
  createdAt: string
  lastMessage: { content: string; createdAt: string } | null
  otherUser: { _id: string; name: string; photo?: string } | null
  myItem:    { _id: string; title: string; photo?: string } | null
  theirItem: { _id: string; title: string; photo?: string } | null
}

const STATUS_LABEL: Record<string, string> = {
  new:       'nuevo',
  active:    'activo',
  confirmed: 'apañado',
  cancelled: 'cancelado',
}

export default function MatchesScreen() {
  const { c, colors, fonts, fontSize, lineHeight, spacing } = useTheme()
  const [matches, setMatches] = useState<MatchItem[]>([])
  const [loading, setLoading] = useState(true)

  const loadMatches = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get<MatchItem[]>('/api/matches')
      setMatches(data)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadMatches() }, [loadMatches])

  function renderMatch({ item }: { item: MatchItem }) {
    const isCancelled = item.status === 'cancelled'
    const isConfirmed = item.status === 'confirmed'

    return (
      <TouchableOpacity
        onPress={() => router.push(`/(app)/chat/${item._id}`)}
        activeOpacity={0.75}
        disabled={isCancelled}
        style={[
          styles.row,
          {
            borderBottomColor: c.border,
            paddingHorizontal: spacing.s20,
            paddingVertical: spacing.s16,
            opacity: isCancelled ? 0.45 : 1,
          },
        ]}
      >
        {/* Thumbnails — my item + their item */}
        <View style={styles.thumbsStack}>
          {item.theirItem?.photo
            ? <Image source={{ uri: item.theirItem.photo }} style={[styles.thumbBack, { borderColor: c.bg }]} />
            : <View style={[styles.thumbBack, { backgroundColor: c.surfaceRaised, borderColor: c.bg }]} />
          }
          {item.myItem?.photo
            ? <Image source={{ uri: item.myItem.photo }} style={styles.thumbFront} />
            : <View style={[styles.thumbFront, { backgroundColor: c.surfaceRaised }]} />
          }
        </View>

        {/* Info */}
        <View style={[styles.info, { marginLeft: spacing.s16 }]}>
          <View style={styles.infoTop}>
            <Text
              numberOfLines={1}
              style={[styles.userName, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}
            >
              {item.otherUser?.name ?? 'usuario'}
            </Text>
            <StatusBadge status={item.status} colors={colors} fonts={fonts} fontSize={fontSize} />
          </View>

          <Text
            numberOfLines={1}
            style={[styles.preview, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, marginTop: 2 }]}
          >
            {item.lastMessage
              ? item.lastMessage.content
              : `${item.myItem?.title ?? ''} ↔ ${item.theirItem?.title ?? ''}`
            }
          </Text>

          {isConfirmed && (
            <Text style={[styles.apaneLabel, { color: colors.fucsia, fontFamily: fonts.sans, fontSize: fontSize.caption, marginTop: 4 }]}>
              ¡apañe confirmado!
            </Text>
          )}
        </View>

        {/* Chevron */}
        {!isCancelled && (
          <Text style={[styles.chevron, { color: c.textTertiary }]}>›</Text>
        )}
      </TouchableOpacity>
    )
  }

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.s20, borderBottomColor: c.border }]}>
        <Text style={[{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
          matches
        </Text>
      </View>

      {loading
        ? <View style={styles.center}><ActivityIndicator color={colors.fucsia} /></View>
        : matches.length === 0
          ? (
            <View style={[styles.center, { paddingHorizontal: spacing.s40 }]}>
              <Text style={[{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.subheading, lineHeight: lineHeight.subheading, textAlign: 'center' }]}>
                sin matches todavía
              </Text>
              <Text style={[{ color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.body, marginTop: spacing.s12, textAlign: 'center' }]}>
                cuando des like a una prenda y su dueña te lo devuelva, aparecerá aquí.
              </Text>
            </View>
          )
          : (
            <FlatList
              data={matches}
              keyExtractor={m => m._id}
              renderItem={renderMatch}
              showsVerticalScrollIndicator={false}
            />
          )
      }
    </View>
  )
}

function StatusBadge({
  status, colors, fonts, fontSize,
}: {
  status: string
  colors: ReturnType<typeof useTheme>['colors']
  fonts: ReturnType<typeof useTheme>['fonts']
  fontSize: ReturnType<typeof useTheme>['fontSize']
}) {
  const bgMap: Record<string, string> = {
    new:       colors.fucsia,
    active:    colors.closetNegro,
    confirmed: colors.linoProfundo,
    cancelled: colors.linoProfundo,
  }
  const textMap: Record<string, string> = {
    new:       colors.white,
    active:    colors.white,
    confirmed: colors.closetNegro,
    cancelled: colors.closetNegro,
  }
  return (
    <View style={[styles.badge, { backgroundColor: bgMap[status] ?? colors.linoProfundo }]}>
      <Text style={{ color: textMap[status] ?? colors.closetNegro, fontFamily: fonts.sans, fontSize: 10, letterSpacing: 0.5 }}>
        {STATUS_LABEL[status] ?? status}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 56,
    justifyContent: 'center',
    borderBottomWidth: 1,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  thumbsStack: {
    width: 52,
    height: 52,
    position: 'relative',
  },
  thumbBack: {
    position: 'absolute',
    width: 40,
    height: 40,
    top: 0,
    right: 0,
    borderWidth: 2,
  },
  thumbFront: {
    position: 'absolute',
    width: 40,
    height: 40,
    bottom: 0,
    left: 0,
  },
  info: { flex: 1 },
  infoTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  userName: { flex: 1, letterSpacing: 0 },
  preview: { letterSpacing: 0 },
  apaneLabel: { letterSpacing: 0 },
  badge: {
    borderRadius: 9999,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  chevron: { fontSize: 22, marginLeft: 8 },
})
