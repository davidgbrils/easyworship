package service

import (
	"sync"

	"easyworship/backend/internal/model"
)

type LiveState struct {
	CurrentSlide *model.Slide `json:"current_slide"`
	IsPlaying    bool         `json:"is_playing"`
}

type PresentationService interface {
	GetState() LiveState
	SetCurrentSlide(slide model.Slide) LiveState
	SetPlayback(isPlaying bool) LiveState
}

type presentationService struct {
	mu    sync.RWMutex
	state LiveState
}

func NewPresentationService() PresentationService {
	return &presentationService{
		state: LiveState{CurrentSlide: nil, IsPlaying: false},
	}
}

func (s *presentationService) GetState() LiveState {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.state
}

func (s *presentationService) SetCurrentSlide(slide model.Slide) LiveState {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.CurrentSlide = &slide
	return s.state
}

func (s *presentationService) SetPlayback(isPlaying bool) LiveState {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.IsPlaying = isPlaying
	return s.state
}
