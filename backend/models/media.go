package models

type Uploadable struct {
	Uri  string `json:"uri"`
	Part string `json:"part"`
}

type PresignedMedia struct {
	FileName    string            `json:"fileName"`
	ContentType string            `json:"contentType"`
	StorageKey  string            `json:"storageKey"`
	UploadUrl   string            `json:"uploadUrl"`
	Fields      map[string]string `json:"fields"`
	Part        string            `json:"part"`
}

type PresignRequest struct {
	CrumbNonCompositeId string       `json:"crumbNonCompositeId"`
	Files               []Uploadable `json:"files"`
}

type PresignResponse struct {
	ValidFiles []PresignedMedia `json:"validFiles"`
}
