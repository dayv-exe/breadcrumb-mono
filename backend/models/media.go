package models

type LocalMedia struct {
	Raw       string `json:"raw"`
	Filtered  string `json:"filtered"`
	Thumbnail string `json:"thumbnail"`
	Type      string `json:"type"`
}

type PresignedMedia struct {
	Raw       PresignedFile `json:"media,omitempty"`
	Filtered  PresignedFile `json:"filtered,omitempty"`
	Thumbnail PresignedFile `json:"thumbnail,omitempty"`
	Type      string        `json:"type"`
}

type PresignRequest struct {
	CrumbNonCompositeId string       `json:"crumbNonCompositeId"`
	Files               []LocalMedia `json:"files"`
}

type PresignedFile struct {
	FileName    string            `json:"fileName"`
	ContentType string            `json:"contentType"`
	StorageKey  string            `json:"storageKey"`
	UploadUrl   string            `json:"uploadUrl"`
	Fields      map[string]string `json:"fields"`
}

type PresignResponse struct {
	ValidFiles []PresignedMedia `json:"validFiles"`
}
