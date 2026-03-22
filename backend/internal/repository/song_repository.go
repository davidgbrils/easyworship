package repository

import (
	"context"
	"fmt"
	"strings"

	"easyworship/backend/internal/dto"
	"easyworship/backend/internal/model"

	"github.com/jackc/pgx/v5/pgxpool"
)

type SongRepository interface {
	List(ctx context.Context, query string) ([]model.Song, error)
	Create(ctx context.Context, req dto.SongUpsertRequest) (model.Song, error)
	Update(ctx context.Context, id int64, req dto.SongUpsertRequest) (model.Song, error)
}

type songRepository struct {
	pool *pgxpool.Pool
}

func NewSongRepository(pool *pgxpool.Pool) SongRepository {
	return &songRepository{pool: pool}
}

func (r *songRepository) List(ctx context.Context, query string) ([]model.Song, error) {
	baseQuery := `
		SELECT id, judul, lirik, kategori, created_at
		FROM songs
	`

	args := []interface{}{}
	if strings.TrimSpace(query) != "" {
		baseQuery += " WHERE judul ILIKE $1 OR lirik ILIKE $1 "
		args = append(args, "%"+query+"%")
	}

	baseQuery += " ORDER BY created_at DESC LIMIT 200"

	rows, err := r.pool.Query(ctx, baseQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil daftar lagu: %w", err)
	}
	defer rows.Close()

	items := make([]model.Song, 0)
	for rows.Next() {
		var s model.Song
		if err := rows.Scan(&s.ID, &s.Judul, &s.Lirik, &s.Kategori, &s.CreatedAt); err != nil {
			return nil, fmt.Errorf("gagal membaca data lagu: %w", err)
		}
		items = append(items, s)
	}

	return items, rows.Err()
}

func (r *songRepository) Create(ctx context.Context, req dto.SongUpsertRequest) (model.Song, error) {
	q := `
		INSERT INTO songs (judul, lirik, kategori)
		VALUES ($1, $2, $3)
		RETURNING id, judul, lirik, kategori, created_at
	`

	var s model.Song
	err := r.pool.QueryRow(ctx, q, req.Judul, req.Lirik, req.Kategori).
		Scan(&s.ID, &s.Judul, &s.Lirik, &s.Kategori, &s.CreatedAt)
	if err != nil {
		return model.Song{}, fmt.Errorf("gagal membuat lagu: %w", err)
	}

	return s, nil
}

func (r *songRepository) Update(ctx context.Context, id int64, req dto.SongUpsertRequest) (model.Song, error) {
	q := `
		UPDATE songs
		SET judul = $1, lirik = $2, kategori = $3
		WHERE id = $4
		RETURNING id, judul, lirik, kategori, created_at
	`

	var s model.Song
	err := r.pool.QueryRow(ctx, q, req.Judul, req.Lirik, req.Kategori, id).
		Scan(&s.ID, &s.Judul, &s.Lirik, &s.Kategori, &s.CreatedAt)
	if err != nil {
		return model.Song{}, fmt.Errorf("gagal memperbarui lagu: %w", err)
	}

	return s, nil
}
