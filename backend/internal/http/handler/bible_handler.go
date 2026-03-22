package handler

import (
	"net/http"
	"strconv"

	"easyworship/backend/internal/repository"

	"github.com/gin-gonic/gin"
)

type BibleHandler struct {
	repo repository.BibleRepository
}

func NewBibleHandler(repo repository.BibleRepository) *BibleHandler {
	return &BibleHandler{repo: repo}
}

func (h *BibleHandler) ListBooks(c *gin.Context) {
	items, err := h.repo.ListBooks(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": items})
}

func (h *BibleHandler) ListVerses(c *gin.Context) {
	kitab := c.Query("kitab")
	pasalStr := c.Query("pasal")
	q := c.Query("q")

	pasal := 0
	if pasalStr != "" {
		parsed, err := strconv.Atoi(pasalStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "pasal tidak valid"})
			return
		}
		pasal = parsed
	}

	verses, err := h.repo.ListVerses(c.Request.Context(), kitab, pasal, q)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": verses})
}
