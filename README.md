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
