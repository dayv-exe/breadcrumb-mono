import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme.web";
import { useThemeColor } from "@/hooks/useThemeColor";
import { Image, ScrollView, View } from "react-native";
import CustomButton from "../buttons/CustomButton";
import CustomLabel from "../CustomLabel";

const OPACITY = 0
const ELEVATION = 0
const FONT_WEIGHT = "600"
const FONT_OPACITY = .775
const FONT_SIZE = 12

interface props {
  forceDark?: boolean
}

const icons = {
  unopened: {
    light: require("../../assets/images/unopened_black.png"),
    dark: require("../../assets/images/unopened_white.png"),
  },
  nearby: {
    light: require("../../assets/images/nearby_black.png"),
    dark: require("../../assets/images/nearby_white.png"),
  },
  sent: {
    light: require("../../assets/images/sent_black.png"),
    dark: require("../../assets/images/sent_white.png"),
  },
  private: {
    light: require("../../assets/images/private_black.png"),
    dark: require("../../assets/images/private_white.png"),
  },
  friendRequests: {
    light: require("../../assets/images/requests_black.png"),
    dark: require("../../assets/images/requests_white.png"),
  },
}

type Filter = {
  labelText: string
  iconName?: keyof typeof icons
  onClick?: () => void
}

const getIcon = (name: keyof typeof icons, isDarkMode?: boolean) => {
  const theme = isDarkMode ? "dark" : "light"
  return icons[name][theme]
}

const FILTERS: Filter[] = [
  { labelText: "📬 Unopened", },
  { labelText: "🎯 Nearby", },
  { labelText: "🛫 Sent", },
  { labelText: "🔒 Private", },
  { labelText: "👋 Friend requests", },
]

// const FILTERS: Filter[] = [
//   { labelText: "Unopened", iconName: "unopened" },
//   { labelText: "Nearby", iconName: "nearby" },
//   { labelText: "Sent", iconName: "sent" },
//   { labelText: "Private", iconName: "private" },
//   { labelText: "Friend requests", iconName: "friendRequests" },
// ]

export default function MapFilter({ forceDark }: props) {
  const themeBgCol = useThemeColor({}, "background")
  const themeTxtCol = useThemeColor({}, "text")

  const bgCol = forceDark ? Colors.dark.background : themeBgCol
  const textCol = forceDark ? Colors.dark.text : themeTxtCol

  const mode = useColorScheme()

  return (
    <View style={[{
      width: "100%",
      alignItems: "center",
      justifyContent: "flex-start",
      flexDirection: "row",
    }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 10
        }}
      >
        {
          FILTERS.map(f => (
            <CustomButton key={f.labelText} freed type="text" adaptToTheme handleClick={() => {

            }} customStyle={{
              shadowColor: "#000",
              shadowOffset: { height: 2, width: 2, },
              shadowOpacity: OPACITY,
              shadowRadius: 2,
              marginBottom: 5,
              elevation: ELEVATION,
              marginRight: 8,
              backgroundColor: bgCol,
              padding: 7,
              paddingHorizontal: 10,
            }}>
              {f.iconName && <Image
                source={getIcon(f.iconName, forceDark ? true : mode === "dark")}
                style={{
                  width: 13,
                  height: 13,
                  opacity: .8,
                  marginRight: 7,
                }}
              />}
              <CustomLabel
                labelText={f.labelText}
                customStyle={{
                  fontWeight: FONT_WEIGHT,
                  opacity: FONT_OPACITY,
                  fontSize: FONT_SIZE,
                  color: textCol,
                }}
              />
            </CustomButton>
          ))
        }
      </ScrollView>
    </View>
  )
}