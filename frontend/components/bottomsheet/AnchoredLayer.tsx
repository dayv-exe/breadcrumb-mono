import { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle
} from 'react-native-reanimated'

export const AnchoredLayer = ({
  animatedIndex,
  children,
}: {
  animatedIndex: SharedValue<number>
  children: ReactNode
}) => {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(animatedIndex.value, [-1, 0], [0, 1], Extrapolation.CLAMP),
  }))

  return (
    <Animated.View style={[StyleSheet.absoluteFill, style, {
      // backgroundColor: "red",
    }]} pointerEvents="box-none">
      {children}
    </Animated.View>
  )
}