package models

type Uploadable struct {
	Uri  string `json:"uri"`
	Part string `json:"part"`
}

type PresignedMedia struct {
	LocalUri    string            `json:"localUri"`
	ContentType string            `json:"contentType"`
	StorageKey  string            `json:"storageKey"`
	UploadUrl   string            `json:"uploadUrl"`
	Fields      map[string]string `json:"fields"`
	Part        string            `json:"part"`
}

type PresignRequest struct {
	CrumbNonCompositeId string     `json:"crumbNonCompositeId"`
	File                Uploadable `json:"file"`
}

type PresignResponse struct {
	ValidFile PresignedMedia `json:"validFile"`
}
