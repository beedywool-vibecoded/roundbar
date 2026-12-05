package configui

import (
	"net/http"
	"regexp"
	"runtime/debug"
	"strings"
)

// releaseTag is a release's version as Go stamps it from the git tag the binary was built at
// (v0.3.0, v1.0.0-rc.1). Pseudo-versions (a commit past a tag) and "+dirty" builds aren't releases.
var (
	releaseTag = regexp.MustCompile(`^v\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$`)
	pseudo     = regexp.MustCompile(`\d{14}-[0-9a-f]{12}$`)
)

// releaseVersion turns the module version of a build into the release it is ("0.3.0"), or ""
// for a development build (go run, a source tarball without git, an untagged commit).
func releaseVersion(v string) string {
	if !releaseTag.MatchString(v) || pseudo.MatchString(v) {
		return ""
	}
	return strings.TrimPrefix(v, "v")
}

// Version is the Roundbar release this binary was built from, "" when it isn't one.
func Version() string {
	bi, ok := debug.ReadBuildInfo()
	if !ok {
		return ""
	}
	return releaseVersion(bi.Main.Version)
}

// getVersion answers GET /api/version: Settings › About shows it (the page falls back to the
// version it was built with when this one is "").
func (s *server) getVersion(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, map[string]string{"version": Version()})
}
