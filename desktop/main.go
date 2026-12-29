// Bellvale desktop preview. All resources are embedded by pack/. No
// user-writable directory, browser data or build files are served.
package main

import (
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"strings"
	"time"

	"bellvale.local/desktop/internal/library"
)

const address = "127.0.0.1:39857"
const startURL = "http://" + address + "/desktop-launch"

var resources fs.FS

// This URL has never been part of the site's offline precache. A worker
// from an older build may control /index.html even with a cache-buster.
// Leave Web Storage and IndexedDB alone, including all six save slots.
const launchPage = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>铃谷纪行 · 桌面体验版</title>
<body style="background:#14233e;color:#ffedbf;text-align:center;padding:16vh 1em;font:21px serif">
<h1>铃谷纪行</h1><p id="status">正在打开本地游戏…</p>
<script>
(async()=>{
 if("serviceWorker" in navigator){
   const root=location.origin+"/";
   for(const sw of await navigator.serviceWorker.getRegistrations()){
     if(sw.scope===root)await sw.unregister();
   }
   if("caches" in window)for(const key of await caches.keys()){
     if(key.startsWith("bellvale:"+root+":")||key.startsWith("astral-dragon-"+root+"-"))await caches.delete(key);
   }
 }
 location.replace("/index.html");
})().catch(()=>document.querySelector("#status").textContent="无法更新本地缓存。请关闭旧版游戏窗口，允许浏览器访问本站数据后重试。");
</script></body></html>`

func handler(files fs.FS) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
		if r.Host != address || r.URL.IsAbs() || r.Header.Get("Sec-Fetch-Site") == "cross-site" {
			http.Error(w, "Forbidden", http.StatusForbidden)
			return
		}
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}
		if r.URL.Path == "/" {
			http.Redirect(w, r, "/desktop-launch", http.StatusTemporaryRedirect)
			return
		}
		if r.URL.Path == "/desktop-launch" {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			http.ServeContent(w, r, "launch.html", time.Time{}, strings.NewReader(launchPage))
			return
		}
		name := strings.TrimPrefix(r.URL.Path, "/")
		kind := library.MIME(name)
		if kind == "" || r.URL.RawPath != "" {
			http.NotFound(w, r)
			return
		}
		f, err := files.Open(name)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		defer f.Close()
		data, ok := f.(io.ReadSeeker)
		if !ok {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", kind)
		// ServeContent implements HEAD and Range, required by the cutscenes.
		http.ServeContent(w, r, name, time.Time{}, data)
	})
}

func openWindow() error {
	for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		if root := os.Getenv(env); filepath.IsAbs(root) {
			edge := filepath.Join(root, "Microsoft", "Edge", "Application", "msedge.exe")
			if err := exec.Command(edge, "--app="+startURL).Start(); err == nil {
				return nil
			}
		}
	}
	root := os.Getenv("SystemRoot")
	if !filepath.IsAbs(root) {
		return errors.New("SystemRoot not found")
	}
	return exec.Command(filepath.Join(root, "System32", "rundll32.exe"), "url.dll,FileProtocolHandler", startURL).Start()
}

func run() error {
	if resources == nil {
		return errors.New("Build with go run ./pack first.")
	}
	ln, err := net.Listen("tcp4", address)
	if err != nil {
		return fmt.Errorf("Cannot start on %s. Close older Bellvale windows and retry. %w", address, err)
	}
	defer ln.Close()
	srv := &http.Server{Handler: handler(resources), ReadHeaderTimeout: 5 * time.Second, IdleTimeout: 45 * time.Second, MaxHeaderBytes: 32 << 10}
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt)
	defer signal.Stop(stop)
	done := make(chan error, 1)
	go func() { done <- srv.Serve(ln) }()
	fmt.Println("Bellvale | Local preview |", startURL)
	fmt.Println("Keep this window open. Save and close the game before pressing Ctrl+C here.")
	if err := openWindow(); err != nil {
		fmt.Println("Open the address above in Edge or Chrome.")
	}
	select {
	case <-stop:
		return srv.Close()
	case err := <-done:
		return err
	}
}
func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err, "\nPress Enter to exit.")
		fmt.Scanln()
		os.Exit(1)
	}
}
