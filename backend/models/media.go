package models

type Uploadable struct {
	Uri  string `json:"uri"`
	Type string `json:"type"`
}

type PresignedMedia struct {
	FileName    string            `json:"fileName"`
	ContentType string            `json:"contentType"`
	StorageKey  string            `json:"storageKey"`
	UploadUrl   string            `json:"uploadUrl"`
	Fields      map[string]string `json:"fields"`
	Type        string            `json:"type"`
}

type PresignRequest struct {
	CrumbNonCompositeId string       `json:"crumbNonCompositeId"`
	Files               []Uploadable `json:"files"`
}

type PresignResponse struct {
	ValidFiles []PresignedMedia `json:"validFiles"`
}
