import { useCallback, useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native'
import { useTheme } from '../../lib/theme'
import { api } from '../../lib/api'
import { SwipeCard } from '../../components/ui/SwipeCard'
import { MatchModal } from '../../components/ui/MatchModal'

const { width: W } = Dimensions.get('window')

type FeedItem = {
  _id: string
  title: string
  size: string
  photos: string[]
  userId: { _id: string; name: string; photo?: string }
}

type MatchData = {
  matchId: string
  myItem:    { title: string; photo: string }
  theirItem: { title: string; photo: string }
}

type FeedState = 'loading' | 'empty_no_items' | 'empty_feed' | 'ready' | 'done' | 'error'

export default function FeedScreen() {
  const { c, colors, fonts, fontSize, lineHeight, spacing } = useTheme()

  const [items, setItems] = useState<FeedItem[]>([])
  const [state, setState] = useState<FeedState>('loading')
  const [match, setMatch] = useState<MatchData | null>(null)
  const [matchVisible, setMatchVisible] = useState(false)

  // The top card is always items[currentIndex]
  const [currentIndex, setCurrentIndex] = useState(0)

  const loadFeed = useCallback(async () => {
    setState('loading')
    try {
      const data = await api.get<{ empty?: boolean; reason?: string } | FeedItem[]>('/api/feed')
      if (!Array.isArray(data)) {
        setState(data.reason === 'no_items' ? 'empty_no_items' : 'empty_feed')
        return
      }
      if (data.length === 0) {
        setState('empty_feed')
        return
      }
      setItems(data)
      setCurrentIndex(0)
      setState('ready')
    } catch {
      setState('error')
    }
  }, [])

  useEffect(() => { loadFeed() }, [loadFeed])

  async function handleLike() {
    const item = items[currentIndex]
    if (!item) return
    advance()
    try {
      const result = await api.post<{
        matched: boolean
        matchId?: string
        isNew?: boolean
        myItem?: { title: string; photo: string }
        theirItem?: { title: string; photo: string }
      }>('/api/likes', { itemId: item._id })

      if (result.matched && result.isNew && result.myItem && result.theirItem) {
        setMatch({
          matchId: result.matchId!,
          myItem: result.myItem,
          theirItem: result.theirItem,
        })
        setMatchVisible(true)
      }
    } catch {
      // Like failed silently — UX stays consistent
    }
  }

  function handlePass() {
    advance()
  }

  function advance() {
    const next = currentIndex + 1
    if (next >= items.length) {
      setState('done')
    } else {
      setCurrentIndex(next)
    }
  }

  const currentItem = items[currentIndex]

  // ── Empty / loading states ─────────────────────────────────────────
  if (state === 'loading') {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={colors.fucsia} />
      </View>
    )
  }

  if (state === 'error') {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <Text style={[styles.emptyTitle, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
          algo salió mal
        </Text>
        <TouchableOpacity onPress={loadFeed} style={{ marginTop: spacing.s16 }}>
          <Text style={[{ color: colors.fucsia, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}>
            reintentar
          </Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (state === 'empty_no_items') {
    return (
      <View style={[styles.center, { backgroundColor: c.bg, paddingHorizontal: spacing.s40 }]}>
        <Text style={[styles.emptyTitle, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.subheading, lineHeight: lineHeight.subheading }]}>
          primero sube una prenda
        </Text>
        <Text style={[styles.emptyBody, { color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.body, marginTop: spacing.s12 }]}>
          para explorar el feed necesitas tener al menos una prenda en tu closet.
        </Text>
      </View>
    )
  }

  if (state === 'empty_feed' || state === 'done') {
    return (
      <View style={[styles.center, { backgroundColor: c.bg, paddingHorizontal: spacing.s40 }]}>
        <Text style={[styles.emptyTitle, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.subheading, lineHeight: lineHeight.subheading }]}>
          {state === 'done' ? 'llegaste al final' : 'sin prendas por ahora'}
        </Text>
        <Text style={[styles.emptyBody, { color: c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.body, marginTop: spacing.s12 }]}>
          {state === 'done'
            ? 'vuelve más tarde, siempre llegan prendas nuevas.'
            : 'todavía no hay prendas de otros usuarios. vuelve pronto.'}
        </Text>
        <TouchableOpacity onPress={loadFeed} style={{ marginTop: spacing.s24 }}>
          <Text style={[{ color: colors.fucsia, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}>
            actualizar
          </Text>
        </TouchableOpacity>
      </View>
    )
  }

  // ── Ready ──────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>

      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: spacing.s20, paddingTop: spacing.s20 }]}>
        <Text style={[
          styles.wordmark,
          { color: c.text, fontFamily: fonts.dispXl, fontSize: 28, letterSpacing: -1.2 },
        ]}>
          chomba
          <Text style={{ color: colors.fucsia }}>.</Text>
        </Text>
      </View>

      {/* Card stack */}
      <View style={styles.cardArea}>
        {/* Render current + next card for depth effect */}
        {items[currentIndex + 1] && (
          <View style={styles.nextCard} pointerEvents="none">
            <SwipeCard
              imageUri={items[currentIndex + 1].photos[0] ?? ''}
              name={items[currentIndex + 1].title}
              talla={items[currentIndex + 1].size}
              userHandle={items[currentIndex + 1].userId?.name ?? ''}
              onLike={() => {}}
              onPass={() => {}}
            />
          </View>
        )}

        {currentItem && (
          <View style={styles.topCard}>
            <SwipeCard
              key={currentItem._id}
              imageUri={currentItem.photos[0] ?? ''}
              name={currentItem.title}
              talla={currentItem.size}
              userHandle={currentItem.userId?.name ?? ''}
              onLike={handleLike}
              onPass={handlePass}
            />
          </View>
        )}
      </View>

      {/* Action buttons */}
      <View style={[styles.actions, { paddingHorizontal: spacing.s40, paddingBottom: spacing.s32 }]}>
        {/* Pass */}
        <TouchableOpacity
          onPress={handlePass}
          activeOpacity={0.7}
          style={[styles.actionBtn, { borderColor: c.border }]}
        >
          <Text style={[styles.actionIcon, { color: c.textSecondary, fontSize: 24 }]}>✕</Text>
        </TouchableOpacity>

        {/* Like */}
        <TouchableOpacity
          onPress={handleLike}
          activeOpacity={0.7}
          style={[styles.actionBtn, styles.likeBtn, { borderColor: colors.fucsia }]}
        >
          <Text style={[styles.actionIcon, { color: colors.fucsia, fontSize: 26 }]}>♡</Text>
        </TouchableOpacity>
      </View>

      {/* Match modal */}
      {match && (
        <MatchModal
          visible={matchVisible}
          myItem={{ imageUri: match.myItem.photo, name: match.myItem.title }}
          theirItem={{ imageUri: match.theirItem.photo, name: match.theirItem.title }}
          onChat={() => {
            setMatchVisible(false)
            // Navigation to chat happens from matches screen
          }}
          onDismiss={() => setMatchVisible(false)}
        />
      )}

    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
  },
  wordmark: {},
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCard: {
    position: 'absolute',
    zIndex: 2,
  },
  nextCard: {
    position: 'absolute',
    zIndex: 1,
    transform: [{ scale: 0.97 }, { translateY: 8 }],
    opacity: 0.6,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  actionBtn: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeBtn: {
    width: 72,
    height: 72,
  },
  actionIcon: {
    lineHeight: 32,
    textAlign: 'center',
  },
  emptyTitle: {
    textAlign: 'center',
    letterSpacing: 0,
  },
  emptyBody: {
    textAlign: 'center',
    letterSpacing: 0,
  },
})
