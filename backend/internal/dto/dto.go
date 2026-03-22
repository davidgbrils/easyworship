package dto

type SongUpsertRequest struct {
	Judul    string `json:"judul" binding:"required"`
	Lirik    string `json:"lirik" binding:"required"`
	Kategori string `json:"kategori" binding:"required"`
}

type SlideCreateRequest struct {
	Title      string `json:"title" binding:"required"`
	Content    string `json:"content" binding:"required"`
	Type       string `json:"type" binding:"required"`
	OrderIndex int    `json:"order_index"`
}

type BroadcastEvent struct {
	Type string      `json:"type"`
	Data interface{} `json:"data"`
}
