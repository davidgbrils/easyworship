package service

import "strings"

type LyricsService interface {
	SplitToSlides(lirik string) []string
}

type lyricsService struct{}

func NewLyricsService() LyricsService {
	return &lyricsService{}
}

func (s *lyricsService) SplitToSlides(lirik string) []string {
	rawLines := strings.Split(strings.ReplaceAll(lirik, "\r\n", "\n"), "\n")
	results := make([]string, 0, len(rawLines))

	for _, line := range rawLines {
		clean := strings.TrimSpace(line)
		if clean == "" {
			continue
		}

		lower := strings.ToLower(clean)
		if strings.HasPrefix(lower, "verse") || strings.HasPrefix(lower, "chorus") {
			results = append(results, clean)
			continue
		}

		results = append(results, clean)
	}

	return results
}
