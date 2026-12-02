package models

type LocalMediaFile struct {
	Raw       string `json:"raw"`
	Filtered  string `json:"filtered"`
	Thumbnail string `json:"thumbnail"`
	Type      string `json:"type"`
}

type ValidPresignedLocalMediaFile struct {
	MediaFile     ValidPresignedFile `json:"media,omitempty"`
	ThumbnailFile ValidPresignedFile `json:"thumbnail,omitempty"`
	Type          string             `json:"type"`
}

type PresignRequest struct {
	CrumbNonCompositeId string           `json:"crumbNonCompositeId"`
	Files               []LocalMediaFile `json:"files"`
}

type ValidPresignedFile struct {
	FileName    string            `json:"fileName"`
	ContentType string            `json:"contentType"`
	MediaKey    string            `json:"mediaKey"`
	UploadUrl   string            `json:"uploadUrl"`
	Fields      map[string]string `json:"fields"`
}

type PresignResponse struct {
	ValidFiles []ValidPresignedLocalMediaFile `json:"validFiles"`
}
