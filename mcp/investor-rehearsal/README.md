# Investor rehearsal coach (reference MCP server)

The coaching tool behind the `/investor-rehearsal/` demo. It reviews a spoken
exchange between an investor and a founder and returns a short report: whether
the answer met the question, how long it ran, whether the founder stopped after
the investor agreed, and, on a retry, what changed. A browser page renders the
report from a link.

It is a stand-in. The rules adapt the published [Quiet Confidence
v3.5](https://github.com/storied-inc/quiet-confidence) method by Michael
Margolis, © 2026 Get Storied, Inc., under [CC BY
4.0](https://creativecommons.org/licenses/by/4.0/). They are English text
patterns, not a model, and not Storied's own coaching. To use a richer coach,
point the Coach agent at your own MCP server instead (see
[Use your own coaching server](#use-your-own-coaching-server)).

| File | What it does |
| --- | --- |
| `coach.cjs` | The tools and the stateless JSON-RPC handler: `initialize`, `ping`, `tools/list`, `tools/call`, plus `GET /report` |
| `report.html` | The report viewer. The report travels in the link's `#fragment`, so the server never receives it |
| `coach.test.cjs` | Unit tests |
| `dev-server.cjs` | Local server on port 8789 |
| `stack.cjs` | Writes a CloudFormation template: one Lambda function and an HTTP API, throttled, with no storage or logging permissions |

## Tools

- `review_rehearsal` reviews up to 12 question-and-answer pairs and picks one
  question to practice. Pass the first take as `previous` to compare a retry.
- `analyze_conversation`, `identify_coaching_moments`, `suggest_alternative`
  and `compare_attempts` look at a single exchange.

The ending of an exchange gets one signal:

| Signal | Meaning |
| --- | --- |
| `stop` | The founder stopped after the investor agreed. Keep it |
| `possible-resell` | The founder kept selling after "That makes sense." The signature moment |
| `qualification` | A condition came after the yes. Put it in the answer |
| `next-step` | A concrete next step followed the yes |
| `open` | The investor still had a question or a "but" |
| `unclear` | No clear yes |

A retry that drops a figure or a condition from the first answer is flagged
before anything else.

## Run it

```bash
npm run test:mcp    # includes coach.test.cjs
npm run coach:dev   # http://127.0.0.1:8789/mcp
```

A hosted Parivox agent can't reach `localhost`. To deploy your own copy to AWS:

```bash
node mcp/investor-rehearsal/stack.cjs
aws cloudformation deploy --stack-name my-rehearsal-coach \
  --template-file mcp/investor-rehearsal/stack.generated.json \
  --capabilities CAPABILITY_IAM
```

The stack's output is the `/mcp` URL to give the Coach agent.

## Use your own coaching server

Any MCP server works, including one that requires each person to sign in. In
the Parivox agent editor, replace the Coach's **Parivox Rehearsal** MCP server
with yours. If your server needs an account, choose per-user credentials: each
person connects their own account to the agent, and the agent calls your server
as them.

In the hosted demo, the turn-taking (when Coach speaks, the "Yes" to retry,
asking Morgan to repeat the question) is run by the Parivox agent worker for
the two demo rooms only. It calls `review_rehearsal` and posts the report link.
Importing `bundle.yaml` gives you the agents and rooms, and Coach can still call
the tools when asked, but the automatic turns stay with the demo rooms.

## Privacy

The server keeps nothing. The report link contains the reviewed excerpts,
compressed, and anyone with the link can read them. Don't use sensitive speech,
and don't forward links you want to keep private.
