package notes

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Note struct {
	ID        primitive.ObjectID `bson:"_id"       json:"id"`
	Title     string             `bson:"title"     json:"title"`
	Content   string             `bson:"content"   json:"content"`
	Pinned    bool               `bson:"pinned"    json:"pinned"`
	CreatedAt time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt time.Time          `bson:"updatedAt" json:"updatedAt"`
}

type CreateNoteRequest struct {
	Title   string `json:"title"   binding:"required"`
	Content string `json:"content" binding:"required"`
	Pinned  bool   `json:"pinned"`
}

type UpdateNoteRequest struct {
	Title   string `json:"title"   binding:"required"`
	Content string `json:"content" binding:"required"`
	Pinned  bool   `json:"pinned"`
}

type ListParams struct {
	Page   int64
	Limit  int64
	Search string
}

type ListResult struct {
	Notes      []Note `json:"notes"`
	Total      int64  `json:"total"`
	Page       int64  `json:"page"`
	Limit      int64  `json:"limit"`
	TotalPages int64  `json:"totalPages"`
}
