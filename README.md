# sql-learn

Projekt do nauki **SQL** na lokalnej bazie **PostgreSQL 16**. Zawiera gotowy schemat (blog: użytkownicy, posty, komentarze, kategorie, tagi) oraz skrypt **seed** generujący przykładowe dane przez Node.js (`pg` + Faker).

## Wymagania

- [Docker](https://docs.docker.com/get-docker/) i Docker Compose (plugin `docker compose` lub starszy `docker-compose`)
- [Node.js](https://nodejs.org/) (LTS, np. 20+) i npm

## Szybki start

### 1. Uruchom PostgreSQL

W katalogu projektu:

```bash
docker compose up -d
```

Kontener nasłuchuje na **`localhost:5432`**. Dane trzymane są w wolumenie Dockera (`postgres_data`), więc przetrwają restart kontenera.

### 2. Zainstaluj zależności Node

```bash
npm install
```

### 3. (Opcjonalnie) Wypełnij bazę przykładowymi danymi

```bash
node seed.js
```

Skrypt łączy się z bazą i wstawia m.in. użytkowników, kategorie, tagi, posty, komentarze oraz powiązania post–tag. Uruchom go **po** pierwszym poprawnym starcie bazy (gdy `init.sql` już się wykonał — patrz niżej).

## Dane logowania do bazy

| Parametr   | Wartość     |
| ---------- | ----------- |
| Host       | `localhost` |
| Port       | `5432`      |
| Użytkownik | `admin`     |
| Hasło      | `secret`    |
| Baza       | `sql_learn` |

**Connection string (np. dla `seed.js` lub klientów GUI):**

```text
postgresql://admin:secret@localhost:5432/sql_learn
```

## Schemat (`init.sql`)

Tabele i relacje:

- **users** — użytkownicy
- **categories** — kategorie postów
- **tags** — tagi
- **posts** — posty (`user_id`, `category_id`)
- **comments** — komentarze do postów
- **post_tags** — powiązanie wiele-do-wielu post ↔ tag

Plik `init.sql` jest montowany do kontenera jako skrypt startowy Postgresa i wykonuje się **tylko przy pierwszej inicjalizacji** pustego katalogu danych w wolumenie.

## Przydatne komendy Dockera

Zatrzymanie kontenera:

```bash
docker compose down
```

**Reset bazy od zera** (usuwa wolumen z danymi — stracisz zawartość bazy; przy następnym `up` znowu wykona się `init.sql`):

```bash
docker compose down -v
docker compose up -d
```

Logi Postgresa:

```bash
docker compose logs -f db
```

## Łączenie z konsoli (`psql`)

Jeśli masz zainstalowany klient `psql`:

```bash
psql postgresql://admin:secret@localhost:5432/sql_learn
```

Przykładowe zapytanie:

```sql
SELECT COUNT(*) FROM posts;
```

## Struktura repozytorium

| Plik / katalog   | Opis                                      |
| ---------------- | ----------------------------------------- |
| `docker-compose.yml` | Postgres 16, port 5432, wolumen danych |
| `init.sql`       | Tworzenie tabel przy pierwszym starcie    |
| `seed.js`        | Generowanie danych testowych (Node + `pg`) |
| `package.json`   | Zależności: `pg`, `@faker-js/faker`       |

## Rozwiązywanie problemów

- **Port 5432 zajęty** — zatrzymaj inny Postgres na hoście albo zmień mapowanie portu w `docker-compose.yml` (np. `5433:5432`) i wtedy w connection stringu użyj `localhost:5433`.
- **`init.sql` się nie wykonał** — zwykle baza była już wcześniej zainicjalizowana na tym samym wolumenie. Użyj `docker compose down -v` i ponownie `up -d` (uwaga: kasuje dane).
- **Błąd połączenia z `seed.js`** — upewnij się, że kontener działa (`docker compose ps`) i że nie zmieniłeś hasła/użytkownika w compose bez aktualizacji `seed.js`.

## Licencja

ISC (zgodnie z `package.json`).
