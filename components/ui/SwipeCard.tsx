import { useCallback } from 'react'
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated'
import { useTheme } from '../../lib/theme'

const { width: W, height: H } = Dimensions.get('window')

// How far the card needs to travel to trigger a decision
const SWIPE_THRESHOLD = W * 0.35

type Props = {
  imageUri: string
  name: string
  talla: string
  userHandle: string
  onLike: () => void
  onPass: () => void
}

export function SwipeCard({ imageUri, name, talla, userHandle, onLike, onPass }: Props) {
  const { colors, fonts, fontSize, spacing } = useTheme()

  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const startX = useSharedValue(0)
  const startY = useSharedValue(0)

  const flyOut = useCallback((direction: 'like' | 'pass') => {
    const targetX = direction === 'like' ? W * 1.4 : -W * 1.4
    translateX.value = withTiming(targetX, {
      duration: 280,
      easing: Easing.out(Easing.exp),
    }, () => {
      runOnJS(direction === 'like' ? onLike : onPass)()
    })
  }, [onLike, onPass])

  const gesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value
      startY.value = translateY.value
    })
    .onUpdate(e => {
      translateX.value = startX.value + e.translationX
      translateY.value = startY.value + e.translationY * 0.3
    })
    .onEnd(e => {
      if (e.translationX > SWIPE_THRESHOLD) {
        runOnJS(flyOut)('like')
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        runOnJS(flyOut)('pass')
      } else {
        // Snap back
        translateX.value = withSpring(0, { damping: 20, stiffness: 260 })
        translateY.value = withSpring(0, { damping: 20, stiffness: 260 })
      }
    })

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-W, 0, W],
      [-12, 0, 12],
      Extrapolation.CLAMP,
    )
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    }
  })

  // Like indicator (right swipe)
  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD * 0.5], [0, 1], Extrapolation.CLAMP),
  }))

  // Pass indicator (left swipe)
  const passOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, -SWIPE_THRESHOLD * 0.5], [0, 1], Extrapolation.CLAMP),
  }))

  const cardWidth = W - spacing.s20 * 2
  const cardHeight = H * 0.62

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.card, { width: cardWidth, height: cardHeight }, cardStyle]}>

        <Image
          source={{ uri: imageUri }}
          style={{ width: cardWidth, height: cardHeight * 0.78 }}
          resizeMode="cover"
        />

        {/* Swipe indicators */}
        <Animated.View style={[styles.indicator, styles.likeIndicator, likeOpacity]}>
          <Text style={[styles.indicatorText, { color: colors.fucsia, fontFamily: fonts.dispXl, fontSize: fontSize.headingSm }]}>
            ♡
          </Text>
        </Animated.View>

        <Animated.View style={[styles.indicator, styles.passIndicator, passOpacity]}>
          <Text style={[styles.indicatorText, { color: colors.closetNegro, fontFamily: fonts.sans, fontSize: fontSize.headingSm }]}>
            ✕
          </Text>
        </Animated.View>

        {/* Card info */}
        <View style={[styles.info, { paddingHorizontal: spacing.s12, paddingVertical: spacing.s12 }]}>
          <Text
            numberOfLines={1}
            style={[styles.name, { color: colors.closetNegro, fontFamily: fonts.sans, fontSize: fontSize.body }]}
          >
            {name}
          </Text>
          <View style={styles.row}>
            <View style={[styles.tallaTag, { backgroundColor: colors.fucsia }]}>
              <Text style={[styles.tallaText, { color: colors.white, fontFamily: fonts.sans, fontSize: fontSize.caption }]}>
                {talla}
              </Text>
            </View>
            <Text style={[styles.handle, { color: colors.closetNegro, fontFamily: fonts.sans, fontSize: fontSize.caption, opacity: 0.5 }]}>
              @{userHandle}
            </Text>
          </View>
        </View>

      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F5F0EB',
    overflow: 'hidden',
    // 0px radius — structural
  },
  indicator: {
    position: 'absolute',
    top: 24,
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
    borderWidth: 2,
  },
  likeIndicator: {
    right: 20,
    borderColor: '#E63B6F',
  },
  passIndicator: {
    left: 20,
    borderColor: '#0F1923',
  },
  indicatorText: {
    lineHeight: 44,
    textAlign: 'center',
  },
  info: {
    gap: 6,
  },
  name: {
    letterSpacing: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tallaTag: {
    borderRadius: 9999,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  tallaText: {
    letterSpacing: 0,
  },
  handle: {
    letterSpacing: 0,
  },
})
