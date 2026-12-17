import { Colors } from "@/constants/Colors";
import { usePreviewStore } from "@/utils/previewStore";
import { Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface props {
  disabled?: boolean
  recipientNames: string[]
  onShare: () => void
}

const BG = Colors.light.darkenVibrant


export default function ShareCrumbButton({ recipientNames, onShare, disabled }: props) {
  const insets = useSafeAreaInsets()
  const previews = usePreviewStore(s => s.previews)

  const usePlural = previews.length > 1

  return (
    <TouchableOpacity
      disabled={disabled}
      style={{
        marginHorizontal: insets.bottom,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        paddingHorizontal: 25,
        backgroundColor: BG,
        marginBottom: insets.bottom,
        borderRadius: 1000,
        overflow: "hidden",
      }}
      onPress={onShare}
    >
      <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>{`Leave Crumb${usePlural ? "s" : ""} Here`}</Text>
      {recipientNames.length > 1 && <Text style={{ color: "white", fontSize: 16 }}>{` [${recipientNames.length}]`}</Text>}
    </TouchableOpacity>
  )
}