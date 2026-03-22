package service

import "strings"

type AIService interface {
	GenerateSlidesFromSermon(text string) []string
}

type aiService struct{}

func NewAIService() AIService {
	return &aiService{}
}

func (s *aiService) GenerateSlidesFromSermon(text string) []string {
	clean := strings.ReplaceAll(text, "\r\n", "\n")
	paragraphs := strings.Split(clean, "\n")
	results := make([]string, 0)

	for _, p := range paragraphs {
		p = strings.TrimSpace(p)
		if p == "" {
			continue
		}

		if len([]rune(p)) <= 110 {
			results = append(results, p)
			continue
		}

		parts := strings.Split(p, ".")
		for _, part := range parts {
			part = strings.TrimSpace(part)
			if part == "" {
				continue
			}
			results = append(results, part)
		}
	}

	return results
}
