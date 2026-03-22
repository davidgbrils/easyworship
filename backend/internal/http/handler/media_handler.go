package handler

import (
	"net/http"

	"easyworship/backend/internal/repository"

	"github.com/gin-gonic/gin"
)

type MediaHandler struct {
	repo repository.MediaRepository
}

func NewMediaHandler(repo repository.MediaRepository) *MediaHandler {
	return &MediaHandler{repo: repo}
}

func (h *MediaHandler) List(c *gin.Context) {
	items, err := h.repo.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": items})
}
