package handler

import (
	"net/http"
	"strconv"

	"easyworship/backend/internal/dto"
	"easyworship/backend/internal/model"
	"easyworship/backend/internal/repository"
	"easyworship/backend/internal/service"
	"easyworship/backend/internal/ws"

	"github.com/gin-gonic/gin"
)

type SlideHandler struct {
	repo         repository.SlideRepository
	presentation service.PresentationService
	hub          *ws.Hub
}

func NewSlideHandler(repo repository.SlideRepository, presentation service.PresentationService, hub *ws.Hub) *SlideHandler {
	return &SlideHandler{repo: repo, presentation: presentation, hub: hub}
}

func (h *SlideHandler) List(c *gin.Context) {
	items, err := h.repo.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": items})
}

func (h *SlideHandler) Create(c *gin.Context) {
	var req dto.SlideCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload slide tidak valid"})
		return
	}

	item, err := h.repo.Create(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": item})
}

func (h *SlideHandler) Reorder(c *gin.Context) {
	var payload struct {
		IDs []int64 `json:"ids" binding:"required"`
	}

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload reorder tidak valid"})
		return
	}

	if err := h.repo.Reorder(c.Request.Context(), payload.IDs); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	h.hub.Broadcast(dto.BroadcastEvent{Type: "sync_state", Data: h.presentation.GetState()})
	c.JSON(http.StatusOK, gin.H{"message": "urutan slide berhasil diperbarui"})
}

func (h *SlideHandler) GoLive(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id slide tidak valid"})
		return
	}

	slides, err := h.repo.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var selected *model.Slide
	for i := range slides {
		if slides[i].ID == id {
			selected = &slides[i]
			break
		}
	}

	if selected == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "slide tidak ditemukan"})
		return
	}

	state := h.presentation.SetCurrentSlide(*selected)
	h.hub.Broadcast(dto.BroadcastEvent{Type: "slide_change", Data: state})
	c.JSON(http.StatusOK, gin.H{"data": state})
}

func (h *SlideHandler) Playback(c *gin.Context) {
	var payload struct {
		Play bool `json:"play"`
	}

	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload play/pause tidak valid"})
		return
	}

	state := h.presentation.SetPlayback(payload.Play)
	h.hub.Broadcast(dto.BroadcastEvent{Type: "play_pause", Data: state})
	c.JSON(http.StatusOK, gin.H{"data": state})
}

func (h *SlideHandler) SyncState(c *gin.Context) {
	state := h.presentation.GetState()
	h.hub.Broadcast(dto.BroadcastEvent{Type: "sync_state", Data: state})
	c.JSON(http.StatusOK, gin.H{"data": state})
}
