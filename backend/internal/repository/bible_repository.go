package repository

import (
	"context"
	"fmt"
	"strings"

	"easyworship/backend/internal/model"

	"github.com/jackc/pgx/v5/pgxpool"
)

type BibleRepository interface {
	ListBooks(ctx context.Context) ([]string, error)
	ListVerses(ctx context.Context, kitab string, pasal int, query string) ([]model.BibleVerse, error)
}

type bibleRepository struct {
	pool *pgxpool.Pool
}

func NewBibleRepository(pool *pgxpool.Pool) BibleRepository {
	return &bibleRepository{pool: pool}
}

func (r *bibleRepository) ListBooks(ctx context.Context) ([]string, error) {
	q := `SELECT DISTINCT kitab FROM bible ORDER BY kitab ASC`
	rows, err := r.pool.Query(ctx, q)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil daftar kitab: %w", err)
	}
	defer rows.Close()

	books := make([]string, 0)
	for rows.Next() {
		var book string
		if err := rows.Scan(&book); err != nil {
			return nil, fmt.Errorf("gagal membaca kitab: %w", err)
		}
		books = append(books, book)
	}

	return books, rows.Err()
}

func (r *bibleRepository) ListVerses(ctx context.Context, kitab string, pasal int, query string) ([]model.BibleVerse, error) {
	q := `
		SELECT id, kitab, pasal, ayat, isi
		FROM bible
		WHERE 1=1
	`
	args := []interface{}{}
	idx := 1

	if strings.TrimSpace(kitab) != "" {
		q += fmt.Sprintf(" AND kitab = $%d", idx)
		args = append(args, kitab)
		idx++
	}

	if pasal > 0 {
		q += fmt.Sprintf(" AND pasal = $%d", idx)
		args = append(args, pasal)
		idx++
	}

	if strings.TrimSpace(query) != "" {
		q += fmt.Sprintf(" AND isi ILIKE $%d", idx)
		args = append(args, "%"+query+"%")
		idx++
	}

	q += " ORDER BY kitab ASC, pasal ASC, ayat ASC LIMIT 300"

	rows, err := r.pool.Query(ctx, q, args...)
	if err != nil {
		return nil, fmt.Errorf("gagal mengambil ayat: %w", err)
	}
	defer rows.Close()

	verses := make([]model.BibleVerse, 0)
	for rows.Next() {
		var v model.BibleVerse
		if err := rows.Scan(&v.ID, &v.Kitab, &v.Pasal, &v.Ayat, &v.Isi); err != nil {
			return nil, fmt.Errorf("gagal membaca ayat: %w", err)
		}
		verses = append(verses, v)
	}

	return verses, rows.Err()
}
