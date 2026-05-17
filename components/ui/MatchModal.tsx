import { useEffect } from 'react'
import { View, Text, Image, Modal, TouchableOpacity, StyleSheet, Dimensions } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated'
import { useTheme } from '../../lib/theme'

const { width: W, height: H } = Dimensions.get('window')

type Props = {
  visible: boolean
  myItem: { imageUri: string; name: string }
  theirItem: { imageUri: string; name: string }
  onChat: () => void
  onDismiss: () => void
}

export function MatchModal({ visible, myItem, theirItem, onChat, onDismiss }: Props) {
  const { colors, fonts, fontSize, letterSpacing, spacing } = useTheme()

  // Stripe slides in from top
  const stripeY = useSharedValue(-80)
  // Thumbnails scale up
  const thumbScale = useSharedValue(0.85)
  // Watermark fades in last
  const watermarkOpacity = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      stripeY.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.exp) })
      thumbScale.value = withDelay(160, withSpring(1, { damping: 18, stiffness: 200 }))
      watermarkOpacity.value = withDelay(300, withTiming(1, { duration: 180 }))
    } else {
      stripeY.value = -80
      thumbScale.value = 0.85
      watermarkOpacity.value = 0
    }
  }, [visible])

  const stripeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: stripeY.value }] }))
  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ scale: thumbScale.value }] }))
  const watermarkStyle = useAnimatedStyle(() => ({ opacity: watermarkOpacity.value }))

  const thumbSize = (W - spacing.s40 * 2 - spacing.s16) / 2

  return (
    <Modal visible={visible} animationType="fade" transparent={false} statusBarTranslucent>
      <View style={[styles.root, { backgroundColor: colors.linoCanvas }]}>

        {/* Fucsia stripe — the single full-fucsia moment */}
        <Animated.View style={[styles.stripe, { backgroundColor: colors.fucsia }, stripeStyle]}>
          <Text style={[
            styles.apane,
            {
              color: colors.white,
              fontFamily: fonts.dispXl,
              fontSize: fontSize.displaySm,
              lineHeight: fontSize.displaySm,
              letterSpacing: letterSpacing.displaySm,
            },
          ]}>
            ¡apañe!
          </Text>
        </Animated.View>

        {/* Watermark wordmark */}
        <Animated.Text style={[
          styles.watermark,
          {
            color: colors.closetNegro,
            fontFamily: fonts.dispXl,
            fontSize: fontSize.display,
            lineHeight: fontSize.display,
            letterSpacing: letterSpacing.display,
          },
          watermarkStyle,
        ]}>
          chomba.
        </Animated.Text>

        {/* Thumbnails — asymmetric vertical offset */}
        <Animated.View style={[styles.thumbsRow, { marginTop: spacing.s48, gap: spacing.s16 }, thumbStyle]}>
          {/* My item — slightly lower */}
          <View style={{ marginTop: spacing.s24 }}>
            <Image
              source={{ uri: myItem.imageUri }}
              style={{ width: thumbSize, height: thumbSize * 1.3 }}
              resizeMode="cover"
            />
            <Text style={[styles.thumbName, { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.closetNegro }]} numberOfLines={1}>
              {myItem.name}
            </Text>
          </View>

          {/* Their item — higher */}
          <View>
            <Image
              source={{ uri: theirItem.imageUri }}
              style={{ width: thumbSize, height: thumbSize * 1.3 }}
              resizeMode="cover"
            />
            <Text style={[styles.thumbName, { fontFamily: fonts.sans, fontSize: fontSize.bodySm, color: colors.closetNegro }]} numberOfLines={1}>
              {theirItem.name}
            </Text>
          </View>
        </Animated.View>

        {/* Actions */}
        <View style={[styles.actions, { marginTop: spacing.s40, paddingHorizontal: spacing.s20 }]}>
          <TouchableOpacity
            onPress={onChat}
            activeOpacity={0.8}
            style={[styles.chatBtn, { backgroundColor: colors.fucsia }]}
          >
            <Text style={[styles.chatBtnLabel, { color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
              ir al chat
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onDismiss} activeOpacity={0.7} style={{ marginTop: spacing.s16 }}>
            <Text style={[styles.dismissLabel, { color: colors.closetNegro, fontFamily: fonts.sans, fontSize: fontSize.bodySm }]}>
              seguir explorando
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    overflow: 'hidden',
  },
  stripe: {
    width: W,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: H * 0.18,
  },
  apane: {
    textAlign: 'center',
  },
  watermark: {
    position: 'absolute',
    opacity: 0.04,
    top: H * 0.3,
    alignSelf: 'center',
    textAlign: 'center',
    zIndex: -1,
  },
  thumbsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 40,
  },
  thumbName: {
    textAlign: 'center',
    marginTop: 6,
    letterSpacing: 0,
  },
  actions: {
    width: '100%',
    alignItems: 'center',
  },
  chatBtn: {
    height: 52,
    borderRadius: 9999,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  chatBtnLabel: {
    letterSpacing: 0,
  },
  dismissLabel: {
    letterSpacing: 0,
    textDecorationLine: 'underline',
  },
})
