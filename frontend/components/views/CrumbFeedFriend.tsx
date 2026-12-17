import { openCrumb } from "@/api/crumbsApi";
import { FeedItem } from "@/api/db/crumbsDb";
import { extractBackendMsg } from "@/api/models/apiResponse";
import { getDisplayName, UserInitialDetails } from "@/api/userApi";
import { Colors } from "@/constants/Colors";
import { useGetUser } from "@/hooks/queries/useUserApi";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useRouter } from "expo-router";
import { CameraIcon, MessageSquareIcon } from "lucide-react-native";
import { useMemo, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import CustomButton from "../buttons/CustomButton";
import CustomLabel from "../CustomLabel";
import CustomProfilePictureCircle from "../profile/CustomProfilePictureCircle";

interface props {
  friendId: string
  feedItem: FeedItem
  simplified?: boolean
}

export default function CrumbFeedFriend({ feedItem, friendId, simplified }: props) {
  const {
    data: friend,
    error: friendError,
    isPending: friendPending,
  } = useGetUser(friendId)

  const router = useRouter()

  const [hasCrumb, setHasCrumb] = useState(feedItem.crumbs.length > 0)
  const textCol = useThemeColor({}, "text")

  const crumbCount: number = useMemo(() => {
    let count = 0
    feedItem.crumbs.map(c => {
      if (c.unlocked) count += c.mediaCount
    })

    return count
  }, [feedItem.crumbs])

  const handleNewCrumb = () => {
    router.push("/(protected)/(home)/(main)/camera")
  }

  const GoToProfile = () => {
    router.push({
      pathname: "/(protected)/(home)/user-profile",
      params: { userid: friendId, displayNickname: getDisplayName(friend, true) }
    })
  }

  const handleShowShared = () => {
    if (!friend) return
    const userSharedDetails: UserInitialDetails = {
      displayName: getDisplayName(friend, false),
      userid: friend.userId,
    }
    router.push(
      {
        pathname: "/(protected)/(home)/(main)/shared",
        params: userSharedDetails,
      }
    )
  }

  const handleShowCrumb = async () => {
    openCrumb(feedItem.crumbs[0].id).then(media => {
      console.log(media)
    }).catch(err => {
      console.log(extractBackendMsg(err))
    })
  }

  return (
    <TouchableOpacity
      style={[styles.container, {
        width: simplified ? "auto" : "100%",
      }]}
      onPress={hasCrumb ? handleShowCrumb : handleShowShared}
      onLongPress={() => { }}
    >
      <View>
        <CustomProfilePictureCircle
          size={50}
          flat
          userId={friendId}
          customStyle={{
            outlineWidth: 0,
            borderWidth: 1,
            borderColor: "rgba(0, 0, 0, .1)"
          }}
          handleClick={!simplified ? GoToProfile : undefined}
        />

        {simplified && hasCrumb &&
          <View
            style={{
              position: "absolute",
              width: 13,
              height: 13,
              backgroundColor: "red",
              borderRadius: 10000,
              top: 0,
              right: 0,
            }}
          />
        }
      </View>
      {!simplified && <>
        <View
          style={{
            marginLeft: 15,
            flexGrow: 1,
            flexShrink: 1,
          }}
        >
          <CustomLabel allowTruncate adaptToTheme bold={hasCrumb} fontSize={17} labelText={getDisplayName(friend, false)} />
          <View
            style={{
              marginTop: 2,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-start",
            }}
          >
            <View style={{
              width: 14,
              height: 14,
              backgroundColor: hasCrumb ? Colors.light.vibrantButton : "transparent",
              borderRadius: 4,
              marginRight: 4,
              borderWidth: 1.5,
              borderColor: Colors.light.vibrantButton,
            }} />
            <CustomLabel allowTruncate adaptToTheme bold={hasCrumb} fontSize={13} labelText={
              hasCrumb ? `${crumbCount} nearby crumb${crumbCount > 1 ? "s" : ""}` : feedItem.action
            }
              fade={!hasCrumb}
              customStyle={{
                color: hasCrumb ? Colors.light.vibrantButton : textCol
              }}
            />
          </View>
        </View>

        <CustomButton
          freed
          type="text"
          handleClick={hasCrumb ? handleShowShared : handleNewCrumb}
        >
          {!hasCrumb && <CameraIcon stroke={textCol} strokeWidth={2.5} size={23} />}
          {hasCrumb && <MessageSquareIcon stroke={textCol} strokeWidth={2.5} size={21} />}
        </CustomButton>
      </>}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  }
})