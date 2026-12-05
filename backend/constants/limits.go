package constants

import "time"

const kib = 1 << 10
const mib = 1 << 20

const (
	MIN_AGE                             = 13
	MAX_AGE                             = 120
	MIN_USERNAME_CHARS                  = 3
	MAX_USERNAME_CHARS                  = 15
	MAX_FULLNAME_CHARS                  = 20
	MAX_STALE_ACCOUNTS_LOOPS            = 100 // max number of pages stale account function can loop through before aborting cleanup
	FULL_DATE_LAYOUT                    = "02-01-2006"
	FULL_DATE_TIME_LAYOUT               = "2006-01-02T15:04:05Z07:00"
	MAX_BIO_CHARS                       = 50 // max chars allowed in user bio
	MAX_CHUNKABLE_LEN                   = 10 // max length a nickname or name can be for creating search index
	MAX_SEARCH_STRING_CHARS             = 20
	PRESIGNED_URL_EXPIRY                = 15
	MAX_CRUMB_MEDIA_LEN                 = 10 // number of crumbs that can be uploaded at once
	CRUMB_MEDIA_URL_TTL                 = 5  //mins
	PROFILE_PICTURE_URL_TTL             = 15 //mins
	NAME_CHANGE_DELAY                   = 3  // days
	DRAFT_MEDIA_TTL                     = 6 * time.Hour
	USER_LOCATION_TTL                   = 6 * time.Hour
	BIRTHDATE_CHANGE_DELAY              = 3         // days
	EMAIL_CHANGE_DELAY                  = 21        // days
	MAX_FRIENDS                         = 258       // friends
	MAX_UPLOAD_AMOUNT                   = 2         // items
	MAX_UPLOAD_SIZE                     = 50 * mib  // 50 MB
	MAX_PROFILE_PICTURE_SIZE            = 200 * kib // 200 KB
	MAX_PROFILE_PICTURE_THUMBNAIL_SIZE  = 20 * kib  // 20 KB
	MAP_ZOOM_SMALL                      = 10        // for geo hashing
	MAP_ZOOM_MID                        = 7         // for geo hashing
	MAP_ZOOM_BIG                        = 2         // for geo hashing
	MAP_ZOOM_VBIG                       = 0         // for geo hashing
	LOCATION_TYPE_MINE                  = "gps"
	LOCATION_TYPE_NONE                  = "none" // crumb visibility is global
	LOCATION_TYPE_LABEL                 = "label"
	LOCATION_TYPE_DROPPED_PIN           = "dropped-pin"
	EARTH_RADIUS                        = 6_371_000 // meters
	MAPBOX_TILEQUERY_API                = "https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery"
	MAPBOX_GEOCODING_API                = "https://api.mapbox.com/search/geocode/v6/reverse"
	MAPBOX_SEARCH_API                   = "https://api.mapbox.com/search/searchbox/v1/suggest"
	MAPBOX_RETRIEVE_API                 = "https://api.mapbox.com/search/searchbox/v1/retrieve"
	MAPBOX_TILEQUERY_LIMIT              = 15
	MAPBOX_PLACE_SEARCH_LIMIT           = 10
	MAILBOX_SENT                        = "sent"
	MAILBOX_RECEIVED                    = "received"
	MIN_ALLOWED_DISTANCE_OFFSET         = 25    // meters // the min allowed difference between cur user location and last known location before we have to check for location spoofing
	MAX_USER_TRAVEL_SPEED_METERS_SECOND = 22.35 // how fast a user can realistically travel between to points greater than min allowed distance offset
	LIVE_EVENT_CHANNEL                  = "/live/"
	DEFAULT_MEDIA_DIR                   = "uploads/unprocessed"
	PROCESSED_MEDIA_DIR                 = "uploads/processed"
	PUBLIC_MEDIA_DIR                    = "public"
	UPLOADABLE_TYPE_THUMBNAIL           = "thumbnail"
	UPLOADABLE_TYPE_PICTURE             = "picture"
	UPLOADABLE_TYPE_VIDEO               = "video"
	UPLOADABLE_TYPE_PROFILE_PICTURE     = "profilePicture"
)

var ALLOWED_LABELS = []string{
	"poi_label",
	"transit_stop_label",
	"housenum_label",
	"airport_label",
}

var ALLOWED_UPLOADABLE_TYPE = []string{
	"picture",
	"video",
	"profilePicture",
	"thumbnail",
}

var ALLOWED_FILE_TYPES = map[string]struct{}{
	".jpg": {},
	".mp4": {},
}
