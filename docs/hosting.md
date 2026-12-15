# Keeping the guide available during judging

The [game](https://villaalextor.github.io/TejiendoTuPueblo/?play) runs on GitHub Pages. Railway hosts the Go service that connects the guide to Groq. If either service is unavailable, players can still open the site, use the built-in guide, save locally and finish the campaign. Loading the site and its media still requires access to GitHub Pages.

[GenHacks judging](https://genhacks-open.devpost.com/details/dates) runs from December 26, 2026 at 7 p.m. to January 7, 2027 at 1 a.m. in Bolivia (UTC−4). Keeping the hosted guide available through January 15 covers a full month from the December 15 release check.

## Railway

Check [Plans](https://railway.com/workspace/plans) and [Usage](https://railway.com/workspace/usage) in the workspace containing the **TejiendoTuPueblo** service. Compare the end date and remaining credit separately. Low consumption cannot extend a trial.

| Plan | What matters during judging |
| --- | --- |
| [Trial](https://docs.railway.com/pricing/free-plan#trial) | The one-time US$5 grant lasts up to 30 days. Services stop when either limit is reached. Select Free or Hobby and redeploy the API if the trial ends. |
| [Free](https://docs.railway.com/pricing/free-plan) | US$5 of usage per billing cycle, one project and up to three services. Check that the game fits before switching. The API sleeps after 5–10 minutes without outbound traffic and wakes on demand. The first question can fall back locally. Exhausting the credit stops services until renewal or upgrade. |
| [Hobby](https://docs.railway.com/pricing/plans) | US$5 monthly minimum including US$5 of usage. Extra usage is billed separately. For an always-on API, upgrade before the trial expires and leave serverless sleeping off. Confirm that the billing cycle covers the intended dates. |

For one paid cycle, check the renewal date in [Billing](https://railway.com/workspace/billing). **Keep the subscription active for as long as the API is needed.** Railway’s [cancellation policy](https://docs.railway.com/pricing/faqs) says that cancellation stops all deployments in the workspace even though the plan remains active until the cycle ends. Review the other services before canceling. A [compute email alert](https://docs.railway.com/pricing/cost-control) warns about spending, while a compute hard limit takes workloads offline.

## Groq

The [server example](../server/.env.example) uses `openai/gpt-oss-20b`. Check the deployed `GROQ_MODEL` against the organization’s [actual limits](https://console.groq.com/settings/limits). Keep `GROQ_API_KEY` private. The [published free limits](https://console.groq.com/docs/rate-limits) for the example model on December 15 were 10 requests and 8,000 tokens per minute, with 100 requests and 200,000 tokens per day. The first limit reached applies across the organization. An HTTP 429 can temporarily switch the guide to local answers.

The [Go defaults](../server/cmd/server/main.go) allow 10 requests per IP per minute. The [in-memory budgets](../server/internal/tutor/runtime.go) count up to 40 hosted attempts per session and 900 overall per process per UTC day by default. Retries count. Cached and local replies avoid a new model call. A new browser session, service restart or replacement API key leaves Groq’s organization limits in effect.

## Check the live guide

1. Open [API health](https://tejiendotupueblo-production.up.railway.app/api/health). Look for `status: ok`, `ai: configured` and `provider: groq`. Note `runtime.lastSuccess`. This endpoint reads service counters without calling the model.
2. Open the [plaza](https://villaalextor.github.io/TejiendoTuPueblo/?play) in a fresh browser session. Ask a new computing question about how RAM helps a computer switch between two applications. Use a different example each time. Look for a hosted answer and refresh health to check that `lastSuccess` advanced. A cached or built-in answer alone cannot verify a new provider call.
3. If health is unreachable, check the Railway plan and deployment. If the status is `not_configured`, check the server variables. For `cooldown` or `budget_exhausted`, check `retryAt` and the provider limits. The game keeps answering locally during the wait.
4. Repeat after a plan change, redeployment or billing reset. The [campaign tests](playtests.md) exercise the fallback locally without taking production offline.
