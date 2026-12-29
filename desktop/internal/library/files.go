// Package library is shared by the packer and the runtime. The launcher
// has no access to the player's filesystem through HTTP.
package library

import (
	"io/fs"
	"path"
	"strings"
)

func MIME(name string) string {
	switch name {
	case "index.html", "play.html", "battle.html":
		return "text/html; charset=utf-8"
	case "bell.webmanifest":
		return "application/manifest+json"
	case "bell.css":
		return "text/css; charset=utf-8"
	}
	if !fs.ValidPath(name) || strings.Contains(name, "/.") || strings.ContainsAny(name, ":\\") {
		return ""
	}
	if strings.HasPrefix(name, "js/") {
		switch path.Ext(name) {
		case ".js":
			return "text/javascript; charset=utf-8"
		case ".css":
			return "text/css; charset=utf-8"
		}
	}
	if strings.HasPrefix(name, "art/") {
		switch path.Ext(name) {
		case ".png":
			return "image/png"
		case ".webp":
			return "image/webp"
		case ".mp3":
			return "audio/mpeg"
		case ".wav":
			return "audio/wav"
		case ".mp4":
			return "video/mp4"
		}
	}
	return ""
}
