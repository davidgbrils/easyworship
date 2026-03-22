package repository

import (
	"context"
	"fmt"

	"easyworship/backend/internal/dto"
	"easyworship/backend/internal/model"

	"github.com/jackc/pgx/v5/pgxpool"
)

type SlideRepository interface {
	List(ctx context.Context) ([]model.Slide, error)
	Create(ctx context.Context, req dto.SlideCreateRequest) (model.Slide, error)
	Reorder(ctx context.Context, ids []int64) error
}

type slideRepository struct {
	pool *pgxpool.Pool
}

func NewSlideRepository(pool *pgxpool.Pool) SlideRepository {
	return &slideRepository{pool: pool}
}

func (r *slideRepository) List(ctx context.Context) ([]model.Slide, error) {
	q := `
		SELECT id, title, content, type, order_index, COALESCE(template_id, ''), COALESCE(background, ''), COALESCE(stage_text, '')
		FROM slides
		ORDER BY order_index ASC, id ASC
	`

	rows, err := r.pool.Query(ctx, q)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil slide: %w", err)
	}
	defer rows.Close()

	items := make([]model.Slide, 0)
	for rows.Next() {
		var s model.Slide
		if err := rows.Scan(&s.ID, &s.Title, &s.Content, &s.Type, &s.OrderIndex, &s.TemplateID, &s.Background, &s.StageText); err != nil {
			return nil, fmt.Errorf("gagal membaca slide: %w", err)
		}
		items = append(items, s)
	}

	return items, rows.Err()
}

func (r *slideRepository) Create(ctx context.Context, req dto.SlideCreateRequest) (model.Slide, error) {
	q := `
		INSERT INTO slides (title, content, type, order_index)
		VALUES ($1, $2, $3, $4)
		RETURNING id, title, content, type, order_index, COALESCE(template_id, ''), COALESCE(background, ''), COALESCE(stage_text, '')
	`
	var s model.Slide
	err := r.pool.QueryRow(ctx, q, req.Title, req.Content, req.Type, req.OrderIndex).
		Scan(&s.ID, &s.Title, &s.Content, &s.Type, &s.OrderIndex, &s.TemplateID, &s.Background, &s.StageText)
	if err != nil {
		return model.Slide{}, fmt.Errorf("gagal membuat slide: %w", err)
	}
	return s, nil
}

func (r *slideRepository) Reorder(ctx context.Context, ids []int64) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("gagal memulai transaksi reorder: %w", err)
	}
	defer tx.Rollback(ctx)

	for idx, id := range ids {
		if _, err := tx.Exec(ctx, `UPDATE slides SET order_index = $1 WHERE id = $2`, idx, id); err != nil {
			return fmt.Errorf("gagal update urutan slide: %w", err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("gagal commit reorder slide: %w", err)
	}

	return nil
}
