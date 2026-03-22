package config

import (
	"log"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

// Config menyimpan konfigurasi runtime aplikasi backend.
type Config struct {
	Port              string
	SupabaseURL       string
	SupabaseAnonKey   string
	SupabaseServiceKey string
	DatabaseURL       string
	AllowedOrigin     string
}

// Load memuat konfigurasi dari environment dan fallback nilai default.
func Load() Config {
	_ = godotenv.Load("../.env")
	_ = godotenv.Load(".env")

	cfg := Config{
		Port:               getEnv("BACKEND_PORT", "8080"),
		SupabaseURL:        getEnv("SUPABASE_URL", ""),
		SupabaseAnonKey:    getEnv("SUPABASE_ANON_KEY", ""),
		SupabaseServiceKey: getEnv("SUPABASE_SERVICE_ROLE_KEY", ""),
		DatabaseURL:        getEnv("SUPABASE_DB_URL", ""),
		AllowedOrigin:      getEnv("ALLOWED_ORIGIN", "http://localhost:5173"),
	}

	if _, err := strconv.Atoi(cfg.Port); err != nil {
		log.Printf("BACKEND_PORT tidak valid, fallback ke 8080")
		cfg.Port = "8080"
	}

	return cfg
}

func getEnv(key string, fallback string) string {
	if v, ok := os.LookupEnv(key); ok {
		return v
	}
	return fallback
}
