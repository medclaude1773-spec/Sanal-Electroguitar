package main

import (
	"embed"
	"fmt"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"time"
)

//go:embed www
var assets embed.FS

func main() {
	addrBind := "127.0.0.1:47321"
	if len(os.Args) == 2 && os.Args[1] == "--server-only" {
		addrBind = "127.0.0.1:0"
	}
	l, e := net.Listen("tcp4", addrBind)
	if e != nil {
		l, e = net.Listen("tcp4", "127.0.0.1:0")
	}
	if e != nil {
		panic(e)
	}
	addr := l.Addr().String()
	url := "http://" + addr + "/"
	root, _ := fs.Sub(assets, "www")
	h := http.FileServer(http.FS(root))
	mime.AddExtensionType(".wasm", "application/wasm")
	mime.AddExtensionType(".js", "text/javascript")
	go http.Serve(l, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != addr || r.Method != "GET" {
			http.Error(w, "Forbidden", 403)
			return
		}
		w.Header().Set("X-Frame-Options", "DENY")
		h.ServeHTTP(w, r)
	}))
	fmt.Println("SANAL GITAR | Gitar Atolyesi", url, "\nBu pencereyi ders boyunca acik tut. Cikmak icin pencereyi kapat.")
	if len(os.Args) == 2 && os.Args[1] == "--server-only" {
		// Let the Windows smoke test own the browser and its media devices.
		for {
			time.Sleep(time.Hour)
		}
	}
	for _, base := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		p := filepath.Join(os.Getenv(base), "Microsoft", "Edge", "Application", "msedge.exe")
		if filepath.IsAbs(p) && exec.Command(p, "--app="+url).Start() == nil {
			for {
				time.Sleep(time.Hour)
			}
		}
	}
	exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url).Start()
	for {
		time.Sleep(time.Hour)
	}
}
