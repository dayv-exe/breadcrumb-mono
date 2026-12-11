package utils

import (
	"fmt"
	"path/filepath"
	"strings"
)

const MediaTypePhoto = "photo"
const MediaTypeVideo = "video"

func GetMediaType(localUri string) (string, error) {
	ext := strings.ToLower(strings.TrimPrefix(filepath.Ext(localUri), "."))
	if ext == "" {
		return "", fmt.Errorf("file has no extension: %s", localUri)
	}

	switch ext {
	case "jpg", "jpeg":
		return MediaTypePhoto, nil
	case "mp4", "mov":
		return MediaTypeVideo, nil
	default:
		return "", fmt.Errorf("this file has an invalid extension: %s", localUri)
	}
}
