package repository

import (
	"context"
	"fmt"

	"easyworship/backend/internal/model"

	"github.com/jackc/pgx/v5/pgxpool"
)

type MediaRepository interface {
	List(ctx context.Context) ([]model.MediaItem, error)
}

type mediaRepository struct {
	pool *pgxpool.Pool
}

func NewMediaRepository(pool *pgxpool.Pool) MediaRepository {
	return &mediaRepository{pool: pool}
}

func (r *mediaRepository) List(ctx context.Context) ([]model.MediaItem, error) {
	q := `
		SELECT id::text, name, type, url, created_at, bucket_name
		FROM media_items
		ORDER BY created_at DESC
		LIMIT 500
	`
	rows, err := r.pool.Query(ctx, q)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil media: %w", err)
	}
	defer rows.Close()

	items := make([]model.MediaItem, 0)
	for rows.Next() {
		var item model.MediaItem
		if err := rows.Scan(&item.ID, &item.Name, &item.Type, &item.URL, &item.CreatedAt, &item.BucketName); err != nil {
			return nil, fmt.Errorf("gagal membaca media: %w", err)
		}
		items = append(items, item)
	}

	return items, rows.Err()
}
