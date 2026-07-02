package main

import (
	"fmt"
	"log"
	"notes-api/internal/config"
	"notes-api/internal/db"
	"notes-api/internal/server"
)

func main() {

	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Config error")
		return
	}
	client, database, err := db.Connect(cfg)
	if err != nil {
		log.Fatalf("Config error")
		return
	}

	defer func() {

		if err := db.Disconnect(client); err != nil {
			log.Printf("DB DISCONNECTED %v", err)
			return
		}

	}()

	router := server.NewRouter(database)

	addr := fmt.Sprintf(":%s", cfg.ServerPort)
	if err := router.Run(addr); err != nil {
		log.Fatalf("Server failed")
	}
}
