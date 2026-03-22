package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"easyworship/backend/internal/config"
	"easyworship/backend/internal/db"
	apphttp "easyworship/backend/internal/http"
	"easyworship/backend/internal/http/handler"
	"easyworship/backend/internal/plugin"
	"easyworship/backend/internal/repository"
	"easyworship/backend/internal/service"
	"easyworship/backend/internal/ws"
)

func main() {
	cfg := config.Load()
	ctx := context.Background()

	pool, err := db.NewPool(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("startup gagal: %v", err)
	}
	defer pool.Close()

	songRepo := repository.NewSongRepository(pool)
	bibleRepo := repository.NewBibleRepository(pool)
	slideRepo := repository.NewSlideRepository(pool)
	mediaRepo := repository.NewMediaRepository(pool)

	lyricsSvc := service.NewLyricsService()
	aiSvc := service.NewAIService()
	presentationSvc := service.NewPresentationService()
	pluginManager := plugin.NewManager()
	pluginManager.Register(&plugin.LoggerPlugin{})
	hub := ws.NewHub()

	songHandler := handler.NewSongHandler(songRepo, lyricsSvc)
	bibleHandler := handler.NewBibleHandler(bibleRepo)
	slideHandler := handler.NewSlideHandler(slideRepo, presentationSvc, hub)
	mediaHandler := handler.NewMediaHandler(mediaRepo)
	featureHandler := handler.NewFeatureHandler(aiSvc, pluginManager)

	router := apphttp.NewRouter(apphttp.RouterDeps{
		AllowedOrigin: cfg.AllowedOrigin,
		SongHandler:   songHandler,
		BibleHandler:  bibleHandler,
		SlideHandler:  slideHandler,
		MediaHandler:  mediaHandler,
		FeatureHandler: featureHandler,
		Hub:           hub,
	})

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           router,
		ReadHeaderTimeout: 10 * time.Second,
	}

	go func() {
		log.Printf("backend jalan di http://localhost:%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server berhenti dengan error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("gagal shutdown server dengan bersih: %v", err)
	}
}
