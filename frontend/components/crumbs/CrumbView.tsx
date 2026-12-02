import { Media } from "@/api/models/media";
import { LocalMediaFile } from "@/constants/media";
import { Colors } from "@/constants/theme";
import { useMediaStore } from "@/utils/mediaStore";
// import { Image } from "expo-image";
import { deleteDraftMedia } from "@/api/deleteDraftMedia";
import { Trash2Icon } from "lucide-react-native";
import { ComponentRef, useRef, useState } from "react";
import { Image, StyleProp, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions, View, ViewStyle } from "react-native";
import { useShallow } from "zustand/shallow";
import CustomButton from "../buttons/CustomButton";
import Skeleton from "../skeletons/Skeleton";

interface baseProps {
  size: number
  maxSize?: number
  style?: StyleProp<ViewStyle>
}

type PreviewType = baseProps & {
  type: "preview"
  LocalMediaFile: LocalMediaFile
  onCaptionFocus?: () => void
}

type ReadonlyType = baseProps & {
  type: "readonly"
  media: Media
}

type props = PreviewType | ReadonlyType

export default function CrumbView(props: props) {
  const screenWidth = useWindowDimensions().width

  const c = props.type === "preview" ? props.LocalMediaFile.caption : props.media.caption
  const [caption, setCaption] = useState(c)
  const size = Math.min(props.size, props.maxSize ?? screenWidth * .8)
  const borderThickness = size / 20
  const borderRadius = borderThickness / 15
  const captionInputRef = useRef<ComponentRef<typeof TextInput>>(null)

  const {
    removeCrumb,
    updateCaption,
  } = useMediaStore(useShallow(s => ({
    updateCaption: s.updateMediaCaption,
    removeCrumb: s.remove,
  })))

  const handleRemoveCrumb = () => {
    if (props.type === "readonly") return
    const LocalMediaFile = props.LocalMediaFile
    deleteDraftMedia([LocalMediaFile])
    removeCrumb(LocalMediaFile.id)
  }

  const getImageUri = () => {
    if (props.type === "preview") {
      const LocalMediaFile = props.LocalMediaFile
      return LocalMediaFile.type === "video" ? LocalMediaFile.thumbnail : LocalMediaFile.localUri
    }

    const media = props.media
    return media.type === "video" ? media.thumbnail : media.media
  }

  return (
    <View
      style={[props.style, {
        shadowColor: "rgba(0, 0, 0, .3)",
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 10,
        elevation: 10,
      }]}
    >
      <View
        style={{
          width: size,
          height: size,
          borderWidth: borderThickness,
          borderBottomWidth: 0,
          borderColor: "#FFF",
          borderTopEndRadius: borderRadius,
          borderTopStartRadius: borderRadius,
        }}
      >
        {<Skeleton style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          backgroundColor: "hsl(0, 0%, 15%)"
        }} glintColor="rgba(255, 255, 255, .075)" />}
        <Image
          source={{ uri: getImageUri() }}
          style={{
            width: "100%",
            height: "100%",

          }}
          resizeMode="cover"
        />
        {/* Inner shadow overlay */}
        <View
          pointerEvents="none"
          style={{
            ...StyleSheet.absoluteFill,
            boxShadow: [

              { inset: true, offsetX: 0, offsetY: 0, blurRadius: borderThickness / 2.5, color: "rgba(0,0,0, .25)" },
            ],
          }}
        />
        {props.type === "preview" && <CustomButton
          customStyle={{
            position: "absolute",
            right: 5,
            top: 5,
            padding: 5,
            backgroundColor: "rgba(0, 0, 0, .175)"
          }}
          freed
          handleClick={handleRemoveCrumb}
        >
          <Trash2Icon stroke="white" strokeWidth={2.5} size={20} />
        </CustomButton>}
      </View>
      <TouchableOpacity
        activeOpacity={1}
        style={{
          width: size,
          height: size / 4.25,
          backgroundColor: "#FFF",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start",
          borderBottomEndRadius: borderRadius,
          borderBottomStartRadius: borderRadius,
        }}
        onPress={() => {
          if (props.type === "readonly") return
          captionInputRef.current?.focus()
        }}
      >
        <TextInput
          ref={captionInputRef}
          maxLength={60}
          readOnly={props.type === "readonly"}
          value={caption}
          onFocus={props.type === "preview" ? props.onCaptionFocus : undefined}
          onChangeText={e => setCaption(e)}
          onEndEditing={() => {
            if (props.type === "readonly") return
            const LocalMediaFile = props.LocalMediaFile
            updateCaption(LocalMediaFile.id, caption ?? "")
          }}
          placeholder={props.type === "preview" ? "Add caption..." : undefined}
          placeholderTextColor={Colors.light.text + "55"}
          style={{
            marginBottom: borderThickness / 2,
            textAlignVertical: "center",
            textAlign: "center",
            paddingHorizontal: borderThickness,
            fontSize: size / 17,
            color: Colors.light.text,
            width: "100%",
          }}
          multiline
          submitBehavior="blurAndSubmit"
          returnKeyType="done"
          scrollEnabled={false}
        />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 5,
    borderColor: "white"
  }
})