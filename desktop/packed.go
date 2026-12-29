//go:build packed

package main

import (
	"embed"
	"io/fs"
)

// The packer creates game/ in its staging directory only.
//
//go:embed game
var game embed.FS

func init() {
	resources, _ = fs.Sub(game, "game")
}
