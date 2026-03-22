package http

import (
	"easyworship/backend/internal/http/handler"
	"easyworship/backend/internal/http/middleware"
	"easyworship/backend/internal/ws"

	"github.com/gin-gonic/gin"
)

type RouterDeps struct {
	AllowedOrigin string
	SongHandler   *handler.SongHandler
	BibleHandler  *handler.BibleHandler
	SlideHandler  *handler.SlideHandler
	MediaHandler  *handler.MediaHandler
	FeatureHandler *handler.FeatureHandler
	Hub           *ws.Hub
}

func NewRouter(deps RouterDeps) *gin.Engine {
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery(), middleware.CORSMiddleware(deps.AllowedOrigin))

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	api := r.Group("/api")
	{
		api.GET("/songs", deps.SongHandler.List)
		api.POST("/songs", deps.SongHandler.Create)
		api.PUT("/songs/:id", deps.SongHandler.Update)

		api.GET("/bible/books", deps.BibleHandler.ListBooks)
		api.GET("/bible", deps.BibleHandler.ListVerses)

		api.GET("/slides", deps.SlideHandler.List)
		api.POST("/slides", deps.SlideHandler.Create)
		api.POST("/slides/reorder", deps.SlideHandler.Reorder)
		api.POST("/slides/:id/live", deps.SlideHandler.GoLive)
		api.POST("/slides/playback", deps.SlideHandler.Playback)
		api.POST("/slides/sync", deps.SlideHandler.SyncState)

		api.GET("/media", deps.MediaHandler.List)

		api.POST("/features/ai/slides", deps.FeatureHandler.GenerateAISlides)
		api.GET("/features/streaming/providers", deps.FeatureHandler.StreamingProviders)
		api.POST("/plugins/events", deps.FeatureHandler.DispatchPluginEvent)
	}

	r.GET("/ws", func(c *gin.Context) {
		deps.Hub.HandleWS(c.Writer, c.Request)
	})

	return r
}
