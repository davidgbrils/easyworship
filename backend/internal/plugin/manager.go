package plugin

import "sync"

type Event struct {
	Name string      `json:"name"`
	Data interface{} `json:"data"`
}

type Plugin interface {
	Name() string
	Handle(Event) error
}

type Manager interface {
	Register(plugin Plugin)
	Dispatch(event Event) []string
}

type manager struct {
	mu      sync.RWMutex
	plugins []Plugin
}

func NewManager() Manager {
	return &manager{plugins: []Plugin{}}
}

func (m *manager) Register(p Plugin) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.plugins = append(m.plugins, p)
}

func (m *manager) Dispatch(event Event) []string {
	m.mu.RLock()
	defer m.mu.RUnlock()

	called := make([]string, 0, len(m.plugins))
	for _, p := range m.plugins {
		_ = p.Handle(event)
		called = append(called, p.Name())
	}
	return called
}
