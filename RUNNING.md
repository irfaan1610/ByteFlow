# Running ByteFlow

This project has two separate parts that must both be running at the same time,
in two separate terminals. The frontend (React) calls the backend (Spring Boot)
over HTTP at `http://localhost:8080`.

## 1. Backend (Java / Spring Boot) — run first

From the **project root** (the folder with `pom.xml`, NOT the `frontend` folder):

```
./mvnw spring-boot:run
```

On Windows:

```
mvnw.cmd spring-boot:run
```

Wait for a line like `Started ToDoApplication in X seconds` in the terminal.
That means it's up and listening on port 8080. Leave this terminal running.

If you use an IDE (Eclipse/IntelliJ) instead of the CLI, just run
`ToDoApplication.java` as a Java application, and do a clean rebuild first if
you've pulled in new source changes (Eclipse: Project → Clean).

## 2. Frontend (React / Vite) — run second, in a new terminal

```
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Troubleshooting

- **"Failed to fetch" toast** → the backend isn't running or isn't on port
  8080. Check terminal #1.
- **Whitelabel Error Page / 404 "No static resource api/tasks"** → the
  backend process is up but is running stale/old compiled code. Stop it,
  clean-rebuild, and start it again.
- Backend API base URL is hardcoded in `frontend/src/app/App.tsx` as
  `http://localhost:8080/api/tasks` — change it there if you run the backend
  on a different port.
