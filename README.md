# sql-learn

A small project for learning **SQL** against a local **PostgreSQL 16** database. It ships with a ready-made schema (blog-style: users, posts, comments, categories, tags) and a **seed** script that loads sample data from Node.js (`pg` + Faker).

## Requirements

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose (`docker compose` plugin or legacy `docker-compose`)
- [Node.js](https://nodejs.org/) (LTS, e.g. 20+) and npm

## Quick start

### 1. Start PostgreSQL

From the project directory:

```bash
docker compose up -d
```

The container listens on **`localhost:5432`**. Data is stored in a Docker volume (`postgres_data`), so it survives container restarts.

### 2. Install Node dependencies

```bash
npm install
```

### 3. (Optional) Load sample data

```bash
node seed.js
```

The script connects to the database and inserts users, categories, tags, posts, comments, and post–tag links. Run it **after** the database has started successfully for the first time (once `init.sql` has run — see below).

## Database credentials

| Setting  | Value       |
| -------- | ----------- |
| Host     | `localhost` |
| Port     | `5432`      |
| User     | `admin`     |
| Password | `secret`    |
| Database | `sql_learn` |

**Connection string** (for `seed.js`, GUI clients, etc.):

```text
postgresql://admin:secret@localhost:5432/sql_learn
```

## Schema (`init.sql`)

Tables and relationships:

- **users** — application users
- **categories** — post categories
- **tags** — tags
- **posts** — posts (`user_id`, `category_id`)
- **comments** — comments on posts
- **post_tags** — many-to-many between posts and tags

`init.sql` is mounted into the container as a Postgres init script and runs **only on first initialization** of an empty data directory in the volume.

## Useful Docker commands

Stop the container:

```bash
docker compose down
```

**Full database reset** (removes the data volume — you will lose all data; the next `up` runs `init.sql` again):

```bash
docker compose down -v
docker compose up -d
```

Postgres logs:

```bash
docker compose logs -f db
```

## Connect from the shell (`psql`)

If you have the `psql` client installed:

```bash
psql postgresql://admin:secret@localhost:5432/sql_learn
```

Example query:

```sql
SELECT COUNT(*) FROM posts;
```

## Repository layout

| Path                 | Description                                      |
| -------------------- | ------------------------------------------------ |
| `docker-compose.yml` | Postgres 16, port 5432, persistent volume        |
| `init.sql`           | Creates tables on first-time volume init         |
| `seed.js`            | Generates test data (Node + `pg`)               |
| `package.json`       | Dependencies: `pg`, `@faker-js/faker`           |

## Troubleshooting

- **Port 5432 already in use** — stop another Postgres on the host or change the port mapping in `docker-compose.yml` (e.g. `5433:5432`) and use `localhost:5433` in your connection string.
- **`init.sql` did not run** — the cluster was probably already initialized on the same volume. Run `docker compose down -v` then `up -d` again (this deletes data).
- **`seed.js` connection errors** — ensure the container is running (`docker compose ps`) and that credentials in Compose match those in `seed.js` if you changed them.
