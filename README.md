# full-stack-software-engineering

NestJS + MongoDB (Mongoose) API. Modules: `src/core/users`, `src/core/communities`.

## Run
```bash
docker compose up -d          # MongoDB on :27017 (or point MONGODB_URI at your own)
cp .env.example .env          # optional
npm install
npm run start:dev             # http://localhost:3000/api
```

## Endpoints
- `POST /api/users` `{ username, email, profile?: {displayName,bio,avatarUrl,location}, skills?: [{name, level?}] }`
- `GET /api/users/:id`
- `GET /api/communities?search=<name>`
- `GET /api/communities/:id`
- `POST /api/communities` `{ name, description?, type?, creatorId }` (creator becomes admin; slug is generated from the name)
- `POST /api/communities/:id/members` `{ userId }`

Invalid body or malformed ObjectId -> 400, unknown id -> 404, duplicate key -> 409.

## Tests
```bash
npm test            # unit tests (slugify, pipe, filter, DTOs), no database needed
npm run test:e2e    # HTTP-layer tests (400/409 mapping) with mocked services, no database needed
npm run test:int    # full integration tests against a real MongoDB (docker compose up -d first)
```
