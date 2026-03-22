package test

import (
	"reflect"
	"testing"

	"easyworship/backend/internal/service"
)

func TestSplitToSlides(t *testing.T) {
	svc := service.NewLyricsService()
	input := "Ku masuk hadiratMu\nDengan penuh syukur"

	actual := svc.SplitToSlides(input)
	expected := []string{"Ku masuk hadiratMu", "Dengan penuh syukur"}

	if !reflect.DeepEqual(actual, expected) {
		t.Fatalf("hasil split tidak sesuai. expected=%v actual=%v", expected, actual)
	}
}

func TestSplitToSlidesDenganBarisKosong(t *testing.T) {
	svc := service.NewLyricsService()
	input := "Verse 1\n\nHaleluya\n"

	actual := svc.SplitToSlides(input)
	expected := []string{"Verse 1", "Haleluya"}

	if !reflect.DeepEqual(actual, expected) {
		t.Fatalf("hasil split tidak sesuai. expected=%v actual=%v", expected, actual)
	}
}
