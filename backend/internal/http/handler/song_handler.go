package handler

import (
	"net/http"
	"strconv"

	"easyworship/backend/internal/dto"
	"easyworship/backend/internal/repository"
	"easyworship/backend/internal/service"

	"github.com/gin-gonic/gin"
)

type SongHandler struct {
	repo    repository.SongRepository
	lyrics  service.LyricsService
}

func NewSongHandler(repo repository.SongRepository, lyrics service.LyricsService) *SongHandler {
	return &SongHandler{repo: repo, lyrics: lyrics}
}

func (h *SongHandler) List(c *gin.Context) {
	q := c.Query("q")
	items, err := h.repo.List(c.Request.Context(), q)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": items})
}

func (h *SongHandler) Create(c *gin.Context) {
	var req dto.SongUpsertRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload lagu tidak valid"})
		return
	}

	item, err := h.repo.Create(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	slides := h.lyrics.SplitToSlides(req.Lirik)
	c.JSON(http.StatusCreated, gin.H{"data": item, "slides": slides})
}

func (h *SongHandler) Update(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id lagu tidak valid"})
		return
	}

	var req dto.SongUpsertRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload lagu tidak valid"})
		return
	}

	item, err := h.repo.Update(c.Request.Context(), id, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	slides := h.lyrics.SplitToSlides(req.Lirik)
	c.JSON(http.StatusOK, gin.H{"data": item, "slides": slides})
}
