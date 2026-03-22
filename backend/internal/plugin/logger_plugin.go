package plugin

import "log"

type LoggerPlugin struct{}

func (p *LoggerPlugin) Name() string {
	return "logger-plugin"
}

func (p *LoggerPlugin) Handle(event Event) error {
	log.Printf("plugin menerima event: %s", event.Name)
	return nil
}
