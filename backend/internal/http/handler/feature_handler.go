package handler

import (
	"net/http"

	"easyworship/backend/internal/plugin"
	"easyworship/backend/internal/service"

	"github.com/gin-gonic/gin"
)

type FeatureHandler struct {
	ai      service.AIService
	plugins plugin.Manager
}

func NewFeatureHandler(ai service.AIService, plugins plugin.Manager) *FeatureHandler {
	return &FeatureHandler{ai: ai, plugins: plugins}
}

func (h *FeatureHandler) GenerateAISlides(c *gin.Context) {
	var payload struct {
		Text string `json:"text" binding:"required"`
	}
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload AI tidak valid"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": h.ai.GenerateSlidesFromSermon(payload.Text)})
}

func (h *FeatureHandler) StreamingProviders(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"data": []string{"OBS WebSocket", "WebRTC"}})
}

func (h *FeatureHandler) DispatchPluginEvent(c *gin.Context) {
	var payload plugin.Event
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payload plugin tidak valid"})
		return
	}

	called := h.plugins.Dispatch(payload)
	c.JSON(http.StatusOK, gin.H{"called": called})
}
