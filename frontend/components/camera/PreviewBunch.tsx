import { getMediaType } from "@/utils/mediaTypeChecker";
import { usePreviewStore } from "@/utils/previewStore";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Reanimated from "react-native-reanimated";
import { useShallow } from "zustand/shallow";
import SmallPreviewCard from "./SmallPreviewCard";

interface props {
  style?: StyleProp<ViewStyle>
  size?: number
}

export default function PreviewBunch({ style, size }: props) {
  const SIZE = size ?? 1080 * 0.05
  const { mediaPreview, isRecording } =
    usePreviewStore(
      useShallow((s) => ({
        mediaPreview: s.previews,
        isRecording: s.isRecording,
      }))
    );

  return (
    <>
      {(
        <Reanimated.View style={[styles.previewContainer, style, {
          // width: SIZE,
          // height: SIZE,
        }]}>
          <View style={[styles.previewTouchable, {
            opacity: isRecording ? 0 : 1
          }]}>
            {mediaPreview.map((media, index) => {
              return (
                <SmallPreviewCard
                  key={index}
                  media={media}
                  index={index}
                  src={getMediaType(media.raw) === "video" && media.thumbnail ? media.thumbnail : media.raw}
                  size={SIZE}
                  animateIn={index === mediaPreview.length - 1}
                />
              );
            })}
          </View>
        </Reanimated.View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  previewContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "red",
  },
  previewTouchable: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});