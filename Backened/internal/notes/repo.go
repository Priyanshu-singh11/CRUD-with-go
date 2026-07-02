package notes

import (
	"context"
	"fmt"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type Repo struct {
	coll *mongo.Collection
}

func NewRepo(db *mongo.Database) *Repo {
	return &Repo{coll: db.Collection("notes")}
}

func (r *Repo) Create(ctx context.Context, note Note) (Note, error) {
	opCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	_, err := r.coll.InsertOne(opCtx, note)
	if err != nil {
		return Note{}, fmt.Errorf("insert note failed: %w", err)
	}
	return note, nil
}

func (r *Repo) List(ctx context.Context, p ListParams) (ListResult, error) {
	opCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if p.Page < 1 {
		p.Page = 1
	}
	if p.Limit < 1 || p.Limit > 100 {
		p.Limit = 8
	}

	filter := bson.M{}
	if p.Search != "" {
		filter = bson.M{
			"$or": bson.A{
				bson.M{"title": bson.M{"$regex": p.Search, "$options": "i"}},
				bson.M{"content": bson.M{"$regex": p.Search, "$options": "i"}},
			},
		}
	}

	total, err := r.coll.CountDocuments(opCtx, filter)
	if err != nil {
		return ListResult{}, fmt.Errorf("count notes failed: %w", err)
	}

	sort := bson.D{
		{Key: "pinned", Value: -1},
		{Key: "updatedAt", Value: -1},
	}

	skip := (p.Page - 1) * p.Limit
	opts := options.Find().
		SetSort(sort).
		SetSkip(skip).
		SetLimit(p.Limit)

	cursor, err := r.coll.Find(opCtx, filter, opts)
	if err != nil {
		return ListResult{}, fmt.Errorf("find notes failed: %w", err)
	}
	defer cursor.Close(opCtx)

	var notes []Note
	if err := cursor.All(opCtx, &notes); err != nil {
		return ListResult{}, fmt.Errorf("decode notes failed: %w", err)
	}

	if notes == nil {
		notes = []Note{}
	}

	totalPages := total / p.Limit
	if total%p.Limit != 0 {
		totalPages++
	}
	if totalPages < 1 {
		totalPages = 1
	}

	return ListResult{
		Notes:      notes,
		Total:      total,
		Page:       p.Page,
		Limit:      p.Limit,
		TotalPages: totalPages,
	}, nil
}

func (r *Repo) GetByID(ctx context.Context, id primitive.ObjectID) (Note, error) {
	opCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	var note Note
	err := r.coll.FindOne(opCtx, bson.M{"_id": id}).Decode(&note)
	if err != nil {
		return Note{}, fmt.Errorf("find note by id failed: %w", err)
	}
	return note, nil
}

func (r *Repo) UpdateByID(ctx context.Context, id primitive.ObjectID, req UpdateNoteRequest) (Note, error) {
	opCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	after := options.After
	opts := options.FindOneAndUpdateOptions{ReturnDocument: &after}

	update := bson.M{
		"$set": bson.M{
			"title":     req.Title,
			"content":   req.Content,
			"pinned":    req.Pinned,
			"updatedAt": time.Now().UTC(),
		},
	}

	var updated Note
	err := r.coll.FindOneAndUpdate(opCtx, bson.M{"_id": id}, update, &opts).Decode(&updated)
	if err != nil {
		return Note{}, fmt.Errorf("update note failed: %w", err)
	}
	return updated, nil
}

func (r *Repo) DeleteByID(ctx context.Context, id primitive.ObjectID) error {
	opCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	result, err := r.coll.DeleteOne(opCtx, bson.M{"_id": id})
	if err != nil {
		return fmt.Errorf("delete note failed: %w", err)
	}
	if result.DeletedCount == 0 {
		return mongo.ErrNoDocuments
	}
	return nil
}
