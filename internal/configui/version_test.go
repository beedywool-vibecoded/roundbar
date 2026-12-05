package configui

import (
	"encoding/json"
	"net/http/httptest"
	"testing"
)

func TestReleaseVersion(t *testing.T) {
	for in, want := range map[string]string{
		"v0.3.0":                               "0.3.0",
		"v1.2.10":                              "1.2.10",
		"v1.0.0-rc.1":                          "1.0.0-rc.1",
		"(devel)":                              "",
		"":                                     "",
		"v0.3.1-0.20261205134501-abcdef012345": "",
		"v0.3.0+dirty":                         "",
	} {
		if got := releaseVersion(in); got != want {
			t.Errorf("releaseVersion(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestGetVersion(t *testing.T) {
	rec := httptest.NewRecorder()
	(&server{}).getVersion(rec, httptest.NewRequest("GET", "/api/version", nil))
	var body map[string]string
	if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
		t.Fatal(err)
	}
	// A test binary isn't a release build: the page falls back to its own version
	if v, ok := body["version"]; !ok || v != "" {
		t.Errorf("GET /api/version = %v, want {version: \"\"}", body)
	}
}
