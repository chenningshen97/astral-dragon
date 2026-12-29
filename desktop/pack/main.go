// Build a standalone Windows executable from the current working tree.
// This command runs on any Go host, including Linux release builders.
package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"bellvale.local/desktop/internal/library"
)

func copyFile(src, dst string, browserEntry bool) error {
	info, err := os.Lstat(src)
	if err != nil {
		return err
	}
	if !info.Mode().IsRegular() {
		return fmt.Errorf("not a regular file: %s", src)
	}
	body, err := os.ReadFile(src)
	if err != nil {
		return err
	}
	if browserEntry {
		// Staging only. A worker is redundant when every asset is embedded.
		// Fail loudly if the online registration changes instead of silently
		// producing stale desktop builds.
		before := []byte(`if ("serviceWorker" in navigator) {`)
		if bytes.Count(body, before) != 1 {
			return errors.New("check the service worker registration in js/bell.js")
		}
		body = bytes.Replace(body, before, []byte("if (false) { /* embedded desktop build */"), 1)
	}
	if err = os.MkdirAll(filepath.Dir(dst), 0755); err != nil {
		return err
	}
	return os.WriteFile(dst, body, 0644)
}

func stageGame(root, dst string) error {
	copyAsset := func(name string) error {
		if library.MIME(name) == "" {
			return fmt.Errorf("invalid release path: %s", name)
		}
		return copyFile(filepath.Join(root, name), filepath.Join(dst, name), name == "js/bell.js")
	}
	for _, name := range []string{"index.html", "play.html", "battle.html", "bell.css", "bell.webmanifest"} {
		if err := copyAsset(name); err != nil {
			return err
		}
	}
	for _, dir := range []string{"js", "art"} {
		err := fs.WalkDir(os.DirFS(root), dir, func(name string, entry fs.DirEntry, err error) error {
			if err != nil {
				return err
			}
			if entry.Type()&fs.ModeSymlink != 0 {
				return fmt.Errorf("symlink in release input: %s", name)
			}
			if entry.IsDir() {
				if strings.HasPrefix(entry.Name(), ".") || entry.Name() == "node_modules" {
					return fs.SkipDir
				}
				return nil
			}
			if library.MIME(name) != "" {
				return copyAsset(name)
			}
			return nil
		})
		if err != nil {
			return err
		}
	}
	for _, file := range []string{"js/bell.js", "js/boot230.js", "art/bell.png"} {
		if _, err := os.Stat(filepath.Join(dst, file)); err != nil {
			return err
		}
	}
	return nil
}

func writeZip(src, out string) error {
	exe, err := os.Open(src)
	if err != nil {
		return err
	}
	defer exe.Close()
	dest, err := os.OpenFile(out, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0644)
	if err != nil {
		return err
	}
	good := false
	defer func() {
		if !good {
			dest.Close()
			os.Remove(out)
		}
	}()
	archive := zip.NewWriter(dest)
	writer, err := archive.Create("Bellvale.exe")
	if err != nil {
		return err
	}
	if _, err = io.Copy(writer, exe); err != nil {
		return err
	}
	if err = archive.Close(); err != nil {
		return err
	}
	if err = dest.Close(); err != nil {
		return err
	}
	good = true
	return nil
}

func build() error {
	out := flag.String("out", "", "path to new ZIP (default: home directory)")
	flag.Parse()
	desktop, err := os.Getwd()
	if err != nil {
		return err
	}
	root := filepath.Dir(desktop)
	if *out == "" {
		home, err := os.UserHomeDir()
		if err != nil {
			return err
		}
		data, err := os.ReadFile(filepath.Join(root, "package.json"))
		if err != nil {
			return err
		}
		var config struct{ Version string }
		if err = json.Unmarshal(data, &config); err != nil {
			return err
		}
		if config.Version == "" || strings.ContainsAny(config.Version, "/\\:") {
			return errors.New("invalid package version")
		}
		*out = filepath.Join(home, "Bellvale-"+config.Version+"-Windows-x64.zip")
	}
	stage, err := os.MkdirTemp("", "bellvale-stage-*")
	if err != nil {
		return err
	}
	defer os.RemoveAll(stage)
	for _, name := range []string{"go.mod", "main.go", "packed.go", "internal/library/files.go"} {
		if err = copyFile(filepath.Join(desktop, name), filepath.Join(stage, name), false); err != nil {
			return err
		}
	}
	if err = stageGame(root, filepath.Join(stage, "game")); err != nil {
		return err
	}
	exe := filepath.Join(stage, "Bellvale.exe")
	compile := exec.Command("go", "build", "-trimpath", "-buildvcs=false", "-tags=packed", "-ldflags=-s -w", "-o", exe, ".")
	compile.Dir = stage
	compile.Stdout = os.Stdout
	compile.Stderr = os.Stderr
	compile.Env = append(os.Environ(), "GOOS=windows", "GOARCH=amd64", "CGO_ENABLED=0", "GOWORK=off", "GOPROXY=off")
	if err = compile.Run(); err != nil {
		return err
	}
	if err = writeZip(exe, *out); err != nil {
		return err
	}
	fmt.Println("Built", *out)
	return nil
}
func main() {
	if err := build(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
