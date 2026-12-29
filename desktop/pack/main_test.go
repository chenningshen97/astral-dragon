package main

import (
	"archive/zip"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestPreparedRelease(t *testing.T) {
	root, stage := t.TempDir(), t.TempDir()
	entry := `if ("serviceWorker" in navigator) { /* schema */ }`
	write := func(name, body string) {
		file := filepath.Join(root, name)
		if err := os.MkdirAll(filepath.Dir(file), 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(file, []byte(body), 0644); err != nil {
			t.Fatal(err)
		}
	}
	for _, n := range []string{"index.html", "battle.html", "play.html", "bell.css", "bell.webmanifest", "js/boot230.js", "art/bell.png", "art/audio/sfx.mp3", "art/film.mp4"} {
		write(n, "game")
	}
	write("js/bell.js", entry)
	extra := []string{"desktop/main.go", "art/audio/credits.md", "js/.env.js", "js/node_modules/c.js", "tests/spec.js", "README.md", ".git/config", "art/unused.zip", "sw.js"}
	for _, n := range extra {
		write(n, "exclude")
	}
	if err := stageGame(root, stage); err != nil {
		t.Fatal(err)
	}
	for _, n := range extra {
		if _, err := os.Stat(filepath.Join(stage, n)); !os.IsNotExist(err) {
			t.Error("unexpected file", n)
		}
	}
	js, err := os.ReadFile(filepath.Join(stage, "js/bell.js"))
	if err != nil || !strings.Contains(string(js), "if (false)") {
		t.Fatal("worker enabled")
	}
	online, err := os.ReadFile(filepath.Join(root, "js/bell.js"))
	if err != nil || string(online) != entry {
		t.Fatal("online source changed")
	}
	write("js/bell.js", "new registration")
	if stageGame(root, t.TempDir()) == nil {
		t.Fatal("unrecognised registration")
	}
}
func TestArchiveContainsOnlyLauncher(t *testing.T) {
	root := t.TempDir()
	exe, output := filepath.Join(root, "game.exe"), filepath.Join(root, "release.zip")
	if err := os.WriteFile(exe, []byte("MZ"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := writeZip(exe, output); err != nil {
		t.Fatal(err)
	}
	if writeZip(exe, output) == nil {
		t.Fatal("overwrote older release")
	}
	zipfile, err := zip.OpenReader(output)
	if err != nil {
		t.Fatal(err)
	}
	defer zipfile.Close()
	if len(zipfile.File) != 1 || zipfile.File[0].Name != "Bellvale.exe" {
		t.Fatal("unexpected zip contents")
	}
}
