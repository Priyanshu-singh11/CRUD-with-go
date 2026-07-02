# Pinboard — Notes Frontend (Next.js)

A dark, corkboard-style frontend for a Gin CRUD API on `/notes`.

## Install & run

```bash
npm install
cp .env.example .env.local
# edit .env.local if your Gin API isn't on localhost:8080
npm run dev
```

Open http://localhost:3000

## Backend contract expected

- `GET    /notes`      -> Note[]
- `POST   /notes`      -> Note        (body: { title, content })
- `PUT    /notes/:id`  -> Note        (body: { title, content })
- `DELETE /notes/:id`  -> 204/200

```go
type Note struct {
    ID        string `json:"id"`
    Title     string `json:"title"`
    Content   string `json:"content"`
    CreatedAt string `json:"created_at"`
    UpdatedAt string `json:"updated_at"`
}
```

Enable CORS in Gin (gin-contrib/cors) for `http://localhost:3000`, or requests from the browser will be blocked.
