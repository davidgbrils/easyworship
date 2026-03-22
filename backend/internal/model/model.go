package model

import "time"

type Song struct {
	ID        int64     `json:"id"`
	Judul     string    `json:"judul"`
	Lirik     string    `json:"lirik"`
	Kategori  string    `json:"kategori"`
	CreatedAt time.Time `json:"created_at"`
}

type BibleVerse struct {
	ID    int64  `json:"id"`
	Kitab string `json:"kitab"`
	Pasal int    `json:"pasal"`
	Ayat  int    `json:"ayat"`
	Isi   string `json:"isi"`
}

type Slide struct {
	ID          int64  `json:"id"`
	Title       string `json:"title"`
	Content     string `json:"content"`
	Type        string `json:"type"`
	OrderIndex  int    `json:"order_index"`
	TemplateID  string `json:"template_id"`
	Background  string `json:"background"`
	StageText   string `json:"stage_text"`
}

type MediaItem struct {
	ID         string    `json:"id"`
	Name       string    `json:"name"`
	Type       string    `json:"type"`
	URL        string    `json:"url"`
	CreatedAt  time.Time `json:"created_at"`
	BucketName string    `json:"bucket_name"`
}
