# EvalForge

[Try the demo](https://jayantsinghbisht.vercel.app/projects/evalforge/) · [Portfolio](https://jayantsinghbisht.vercel.app/)

Compare paired answers, inspect regressions and set a cost budget before releasing.

## Run and verify

Use Node 22 or later. No packages or provider credentials are required.

```sh
npm test
npm start
# From another shell
curl -s http://127.0.0.1:3000/api/evalforge -H 'Content-Type: application/json' -d @fixture.json
```

Open http://127.0.0.1:3000. The browser runs the same pure function as the HTTP service. Editing a fixture does not send it to a server. The optional POST endpoint accepts the JSON shape in fixture.json and returns an independent calculation. It has no accounts or shared database. Only submit synthetic inputs. The hosted endpoint is /api/evalforge on the portfolio domain.

## Why the first run fails

Baseline and candidate both pass seven of eight checks. A repaired citation hides a new issuer regression. The issuer is critical, so the release is blocked. Try v13 to clear it and v14 to test the spending guard.

Each JSON row pairs one expected answer with both outputs. Last two columns are integer millionths of a US dollar. A pass means exact equality after trimming surrounding whitespace. This cannot grade paraphrases or establish factual truth. The caller owns the suite and can omit rows, so a production gate would require an independently versioned manifest and protected policy. This demo does not deploy models.

## Durable local workflow

Use Node 24 or newer for the SQLite command line. Each command opens the same local database, obtains a write reservation before reading the latest state, and commits one complete operation. RUN_DB selects a separate file. The public website and HTTP handler remain stateless on the server.

```sh
npm run record -- baseline fixture.json
# This deliberately exits 2 because the issuer check fails.
npm run record -- review fixture.json
npm run record -- history
npm run record -- show 1
```

The first run fixes IDs, expected answers, baseline outputs, baseline costs, critical flags and thresholds. Subsequent runs may change only candidate outputs and candidate costs. A blocked review is recorded and exits 2. Invalid input exits 1. A new suite needs a new database.

The database contains raw inputs and results in plain text. Keep it local and use synthetic data. This single-operator tool has no tenant boundaries, tamper protection, remote backup or automated retention policy.
