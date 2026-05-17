import { useCallback, useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useTheme } from '../../../lib/theme'
import { api } from '../../../lib/api'
import { ChatBubble, ChatTimestamp } from '../../../components/ui/ChatBubble'

type Message = {
  _id: string
  content: string
  createdAt: string
  isMe: boolean
  sender: { name: string; photo?: string }
}

type MatchStatus = {
  confirmedByMe: boolean
  confirmedByOther: boolean
  isConfirmed: boolean
  cancelled: boolean
}

type MatchDetail = {
  otherUser: { name: string; photo?: string } | null
  myItem:    { title: string; photo?: string } | null
  theirItem: { title: string; photo?: string } | null
}

function formatTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
}

function formatDay(iso: string) {
  const d = new Date(iso)
  const today = new Date()
  const isToday = d.toDateString() === today.toDateString()
  if (isToday) return 'hoy'
  return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { c, colors, fonts, fontSize, spacing, layout } = useTheme()

  const [messages, setMessages]       = useState<Message[]>([])
  const [matchStatus, setMatchStatus] = useState<MatchStatus | null>(null)
  const [detail, setDetail]           = useState<MatchDetail | null>(null)
  const [loading, setLoading]         = useState(true)
  const [text, setText]               = useState('')
  const [sending, setSending]         = useState(false)
  const [confirming, setConfirming]   = useState(false)

  const listRef = useRef<FlatList>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadMessages = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const data = await api.get<{ messages: Message[]; matchStatus: MatchStatus }>(
        `/api/messages?matchId=${id}`
      )
      setMessages(data.messages)
      setMatchStatus(data.matchStatus)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [id])

  const loadDetail = useCallback(async () => {
    try {
      const data = await api.get<MatchDetail>(`/api/matches/${id}`)
      setDetail(data)
    } catch {}
  }, [id])

  useEffect(() => {
    loadMessages()
    loadDetail()
    // Poll for new messages every 4 seconds while screen is open
    pollRef.current = setInterval(() => loadMessages(true), 4000)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [loadMessages, loadDetail])

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [messages.length])

  async function handleSend() {
    const content = text.trim()
    if (!content || sending) return
    setSending(true)
    setText('')
    try {
      const msg = await api.post<Message>('/api/messages', { matchId: id, content })
      setMessages(prev => [...prev, msg])
    } catch (e: unknown) {
      setText(content)
      Alert.alert('error', 'no se pudo enviar el mensaje')
    } finally {
      setSending(false)
    }
  }

  async function handleConfirm() {
    setConfirming(true)
    try {
      const result = await api.patch<MatchStatus>(`/api/matches/${id}`, { action: 'confirm' })
      setMatchStatus(result)
    } catch {
      Alert.alert('error', 'no se pudo confirmar el apañe')
    } finally {
      setConfirming(false)
    }
  }

  async function handleReject() {
    Alert.alert(
      'cancelar apañe',
      '¿segura que quieres cancelar este apañe?',
      [
        { text: 'no', style: 'cancel' },
        {
          text: 'sí, cancelar',
          style: 'destructive',
          onPress: async () => {
            setConfirming(true)
            try {
              const result = await api.patch<MatchStatus>(`/api/matches/${id}`, { action: 'reject' })
              setMatchStatus(result)
            } catch {
              Alert.alert('error', 'no se pudo cancelar el apañe')
            } finally {
              setConfirming(false)
            }
          },
        },
      ]
    )
  }

  // ── Render helpers ─────────────────────────────────────────────────

  function renderMessage({ item, index }: { item: Message; index: number }) {
    const prev = messages[index - 1]
    const showDay = !prev || formatDay(prev.createdAt) !== formatDay(item.createdAt)
    const showTime = !messages[index + 1] || formatTime(messages[index + 1].createdAt) !== formatTime(item.createdAt)

    return (
      <View style={{ paddingHorizontal: spacing.s20, marginBottom: spacing.s8 }}>
        {showDay && <ChatTimestamp text={formatDay(item.createdAt)} />}
        <ChatBubble text={item.content} variant={item.isMe ? 'sent' : 'received'} />
        {showTime && (
          <Text style={[
            { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, marginTop: 2 },
            item.isMe ? { textAlign: 'right' } : { textAlign: 'left' },
          ]}>
            {formatTime(item.createdAt)}
          </Text>
        )}
      </View>
    )
  }

  // ── Loading ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={colors.fucsia} />
      </View>
    )
  }

  const isCancelled  = matchStatus?.cancelled ?? false
  const isConfirmed  = matchStatus?.isConfirmed ?? false
  const confirmedByMe = matchStatus?.confirmedByMe ?? false
  const inputDisabled = isCancelled || isConfirmed || sending

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: c.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={layout.bottomNavHeight}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: c.border, paddingHorizontal: spacing.s20 }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: spacing.s16 }}>
          <Text style={{ color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerName, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
          {detail?.otherUser?.name ?? ''}
        </Text>
      </View>

      {/* Match status banner */}
      {(isConfirmed || isCancelled || confirmedByMe) && (
        <View style={[
          styles.banner,
          {
            backgroundColor: isConfirmed ? colors.linoProfundo : isCancelled ? c.surfaceRaised : c.surfaceRaised,
            borderBottomColor: c.border,
            paddingHorizontal: spacing.s20,
            paddingVertical: spacing.s12,
          },
        ]}>
          <Text style={[{ color: isConfirmed ? colors.fucsia : c.textSecondary, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}>
            {isConfirmed
              ? '¡apañe confirmado por ambas!'
              : isCancelled
                ? 'apañe cancelado'
                : 'esperando que la otra parte confirme'
            }
          </Text>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m._id}
        renderItem={renderMessage}
        contentContainerStyle={{ paddingVertical: spacing.s16 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.center, { paddingTop: spacing.s64 }]}>
            <Text style={[{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.bodySm, textAlign: 'center' }]}>
              {`${detail?.myItem?.title ?? ''} ↔ ${detail?.theirItem?.title ?? ''}`}
            </Text>
            <Text style={[{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, marginTop: spacing.s8, textAlign: 'center' }]}>
              di hola para coordinar el apañe
            </Text>
          </View>
        }
      />

      {/* Confirm / Cancel apañe */}
      {!isCancelled && !isConfirmed && (
        <View style={[styles.apaneBar, { borderTopColor: c.border, paddingHorizontal: spacing.s20, paddingVertical: spacing.s12, gap: spacing.s12 }]}>
          {!confirmedByMe && (
            <TouchableOpacity
              onPress={handleConfirm}
              disabled={confirming}
              style={[styles.confirmBtn, { backgroundColor: colors.closetNegro }]}
            >
              {confirming
                ? <ActivityIndicator color={colors.white} size="small" />
                : <Text style={{ color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.bodySm }}>
                    confirmar apañe
                  </Text>
              }
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleReject} disabled={confirming}>
            <Text style={{ color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption, textDecorationLine: 'underline' }}>
              cancelar apañe
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Input */}
      {!isCancelled && !isConfirmed && (
        <View style={[styles.inputRow, { borderTopColor: c.border, paddingHorizontal: spacing.s20, paddingVertical: spacing.s12 }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="escribe un mensaje"
            placeholderTextColor={c.textTertiary}
            style={[
              styles.input,
              {
                color: c.text,
                fontFamily: fonts.sans,
                fontSize: fontSize.body,
                borderBottomColor: text.length > 0 ? colors.fucsia : c.borderInput,
              },
            ]}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            blurOnSubmit
            editable={!inputDisabled}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!text.trim() || sending}
            style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.fucsia : c.surfaceRaised }]}
          >
            {sending
              ? <ActivityIndicator color={colors.white} size="small" />
              : <Text style={{ color: text.trim() ? colors.white : c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.body }}>
                  ›
                </Text>
            }
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  headerName: { flex: 1, letterSpacing: 0 },
  banner: { borderBottomWidth: 1 },
  apaneBar: {
    borderTopWidth: 1,
    alignItems: 'center',
  },
  confirmBtn: {
    borderRadius: 9999,
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignItems: 'center',
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    gap: 12,
  },
  input: {
    flex: 1,
    borderBottomWidth: 1.5,
    paddingVertical: 8,
    maxHeight: 120,
    letterSpacing: 0,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
})
