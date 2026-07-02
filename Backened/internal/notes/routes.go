package notes

import (
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
)

func RegisterRoutes(r *gin.Engine, db *mongo.Database) {
	repo := NewRepo(db)
	h := NewHandler(repo)
	g := r.Group("/notes")
	{
		g.POST("", h.CreateNote)
		g.GET("", h.ListNotes)
		g.GET("/:id", h.GetNoteByID)
		g.PUT("/:id", h.UpdateNoteByID)
		g.DELETE("/:id", h.DeleteNoteByID)
	}
}
