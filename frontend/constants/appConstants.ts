import { Easing } from "react-native-reanimated";
import Toast from "react-native-toast-message";

const kib = 1 << 10
const mib = 1 << 20

export const SUGGESTED_EMAIL_DOMAINS = ["@gmail.com", "@icloud.com",];
export const MAX_AGE = 120;
export const MIN_AGE = 13;
export const MAX_USERNAME_LEN = 15;
export const MIN_USERNAME_LEN = 3;
export const MAX_FULLNAME_LEN = 20;
export const MAX_BIO_CHARS = 50;
export const MAX_RIDICULOUS_AGE = 200;
export const MIN_RIDICULOUS_AGE = -21;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 32;
export const MAX_VIDEO_DURATION_MILLISECONDS = 15_000;
export const MAX_AUDIO_DURATION_MILLISECONDS = 30000;
export const MAX_SEARCH_STRING_CHARS = 20;
export const USERNAME_CHANGE_DELAY = 3; //days
export const NAME_CHANGE_DELAY = 3; //days
export const BIRTHDATE_CHANGE_DELAY = 3; //days
export const EMAIL_CHANGE_DELAY = 21; //days
export const TEXT_CRUMB_LIMIT = 150//chars
export const DEFAULT_CRUMB_RADIUS = 25 // meters
export const S3_PROCESSED_MEDIA_DIR = "uploads/processed"
export const LOCAL_DATABASE_NAME = "app.db"
export const RADIUS_OF_EARTH_M = 6_371_000
export const DEFAULT_ZOOM_LEVEL = 12.5
export const DEFAULT_CLOSE_ZOOM_LEVEL = 17
export const MIN_ZOOM = DEFAULT_ZOOM_LEVEL
export const MAX_ZOOM = 18
export const MAX_PITCH = 45
export const MIN_PITCH = 0
export const MAX_PHOTO_EDGE = 1440
export const MAX_THUMBNAIL_UPLOAD_SIZE = 100 * kib
export const MAX_PHOTO_UPLOAD_SIZE = 500 * kib
export const MAX_VIDEO_UPLOAD_SIZE = 50 * mib

export const STATUS_FRIENDS = "true";
export const STATUS_REQUESTED = "requested";
export const STATUS_RECEIVED = "received";
export const STATUS_NOT_FRIENDS = "false";
export enum FRIENDSHIP_STATUS {
  FRIENDS = STATUS_FRIENDS,
  REQUESTED = STATUS_REQUESTED,
  RECEIVED = STATUS_RECEIVED,
  NOT_FRIENDS = STATUS_NOT_FRIENDS,
}

export enum TIME {
  SECOND = 1000,
  MINUTE = (60 * 1000),
  HOUR = 60 * (60 * 1000)
}

export const MAX_PREVIEW_MEDIA = 10;

export const PRESET_COLORS = [
  "#FFFFFF", "#000000", "#FF3B30", "#FF9500", "#FFCC00",
  "#34C759", "#007AFF", "#5856D6", "#AF52DE", "#FF2D55",
  "#8E8E93", "#F2F2F7", "#1C1C1E", "#2C2C2E", "#48484A",
  "#D1D1D6", "#E5E5EA", "#C7C7CC", "#AEAEB2", "#636366",
];

export const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 56, 64, 72];
export const MEDIA_FULL_MESSAGE = `Only ${MAX_PREVIEW_MEDIA} items max allowed!`
export type EmojiCategory = {
  id: string;
  label: string;
  emojis: string[];
};


export enum FRIENDSHIP_ACTIONS {
  REQUEST = "request",
  CANCEL_REQUEST = "cancel-request",
  ACCEPT = "accept",
  REJECT = "reject",
  END = "end",
  GET_FRIENDS = "all",
  GET_REQUESTS = "pending",
}

export function ShowToast(message: string) {
  Toast.show({
    text1: message,
    position: "top",
    type: "info",
  });
}

export const VISIBLE_DEPTH = 3;

export const TILTS = [-8, 6.5, -5.5, 9, -7, 5.5];

export const SPRING = { damping: 20, stiffness: 260, mass: 0.8 };

export const EXIT_TIMING = { duration: 100, easing: Easing.in(Easing.cubic) };
export const OPEN_TIMING = { duration: 100, easing: Easing.out(Easing.cubic) };
export const CLOSE_TIMING = { duration: 100, easing: Easing.inOut(Easing.cubic) };
export const RETURN_TIMING = { duration: 100, easing: Easing.out(Easing.cubic) };
export const BACK_ZONE_RATIO = 0.35

export const DISMISS_DISTANCE_RATIO = 0.15;
export const DISMISS_VELOCITY = 800;

export const CRUMB_MEDIA_URL_TTL = 5 * TIME.MINUTE

export function FN_GET_CARD_DIMENSIONS(screenWidth: number, size?: number) {
  const cardSize = Math.min(size ?? screenWidth * 0.9, screenWidth * 0.95);
  const cardHeight = cardSize + cardSize / 4.75 + cardSize / 40;
  return { cardSize, cardHeight };
}