package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func request(method, path, host, origin, span string) *httptest.ResponseRecorder {
	root := fstest.MapFS{
		"index.html":           {Data: []byte("start")},
		"js/main.js":           {Data: []byte("export const ready=true")},
		"art/clip.mp4":         {Data: []byte("1234567890")},
		"art/audio/sound.mp3":  {Data: []byte("SFX")},
		"art/audio/license.md": {Data: []byte("private")},
		"js/.env.js":           {Data: []byte("secret")},
		"js/x.js/source.js":    {Data: []byte("x")},
	}
	r := httptest.NewRequest(method, path, nil)
	r.Host = host
	if origin != "" {
		r.Header.Set("Sec-Fetch-Site", origin)
	}
	if span != "" {
		r.Header.Set("Range", span)
	}
	w := httptest.NewRecorder()
	handler(root).ServeHTTP(w, r)
	return w
}
func TestLoopbackAndPaths(t *testing.T) {
	if address != "127.0.0.1:39857" {
		t.Fatal("changing the origin hides local saves")
	}
	for _, path := range []string{"/tests/a.js", "/art/audio/license.md", "/js/.env.js", "/js/main.js.bak", "/js/x.js", "/js/", "/js", "/art/audio/", "/sw.js", "/js/%2e%2e/index.html", "/js%2fmain.js", "/js/../js/main.js"} {
		if got := request("GET", path, address, "", "").Code; got != 404 {
			t.Errorf("%s: %d", path, got)
		}
	}
	for _, host := range []string{"example.com", "localhost:39857", "127.0.0.1", "127.0.0.1:8080"} {
		if request("GET", "/index.html", host, "", "").Code != 403 {
			t.Errorf("host %s", host)
		}
	}
	if request("GET", "/index.html", address, "cross-site", "").Code != 403 {
		t.Fatal("cross site request")
	}
	if request("POST", "/index.html", address, "", "").Code != 405 {
		t.Fatal("methods")
	}
	if request("GET", "/", address, "", "").Header().Get("Location") != "/desktop-launch" {
		t.Fatal("launch route")
	}
}
func TestResources(t *testing.T) {
	for path, kind := range map[string]string{"/index.html": "text/html", "/js/main.js?rev=2": "text/javascript", "/art/audio/sound.mp3": "audio/mpeg"} {
		w := request("GET", path, address, "same-origin", "")
		if w.Code != 200 || !strings.HasPrefix(w.Header().Get("Content-Type"), kind) || w.Header().Get("Cache-Control") != "no-store" {
			t.Fatal(path, w)
		}
	}
	w := request("GET", "/art/clip.mp4", address, "", "bytes=2-6")
	if w.Code != 206 || w.Body.String() != "34567" || w.Header().Get("Content-Range") != "bytes 2-6/10" {
		t.Fatal("range", w)
	}
	w = request("HEAD", "/art/clip.mp4", address, "", "")
	if w.Code != 200 || w.Body.Len() != 0 || w.Header().Get("Content-Length") != "10" {
		t.Fatal("head", w)
	}
}
func TestLaunchPreservesSaves(t *testing.T) {
	w := request(http.MethodGet, "/desktop-launch", address, "none", "")
	text, _ := io.ReadAll(w.Body)
	page := string(text)
	if !strings.Contains(page, "/index.html") || !strings.Contains(page, "unregister()") || !strings.Contains(page, "sw.scope===root") || strings.Contains(page, "localStorage") || strings.Contains(page, "indexedDB") {
		t.Fatal("bootstrap")
	}
}
