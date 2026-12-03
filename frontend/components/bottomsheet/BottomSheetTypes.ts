import { ReactNode } from "react";
import { ViewStyle } from "react-native";

export type BottomSheetOptions = {
  content: ReactNode
  snapPoints?: (string | number)[]
  dynamicHeight?: boolean
  allowDrag?: boolean
  showOverlay?: boolean
  backgroundStyle?: ViewStyle
  tapOutsideDismiss?: boolean
  onSheetDismissed?: () => void
  showHandle?: boolean
  reduceAnimations?: boolean
  fullExpansionOnOpen?: boolean
  absoluteFill?: boolean
  borderRadius?: string | ViewStyle["borderRadius"] | undefined
  isScrollableContent?: boolean
  useRawComponent?: boolean
  anchoredComponent?: ReactNode
  onChange?: (position: number) => void
};