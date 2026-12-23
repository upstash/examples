---
title: Approve one inventory forecast with Upstash Workflow
products: ["qstash", "workflow"]
stack: ["Hono", "Node.js"]
use_cases: ["Durable workflows", "Background jobs"]
author: "h-gunasekara"
---

# Approve one inventory forecast

Two buyers each want to simulate demand for 300 units. A shared event named
`approved` could wake both forecasts. This example scopes the event to one
Workflow run. A decision must match that run's stock and execution mode. An
explicit denial, a mismatch or a 15-minute timeout ends the workflow without
starting the calculation.

## Try the decision logic offline

Use Node.js 24.20.0 and npm 11. From the repository root run

```sh
cd examples/workflow-approved-forecast
npm install --ignore-scripts
npm test
```

The tests use the Workflow SDK with simulated delivery and HTTP responses.
They need no credentials or running services. The approved local example
counts 49,415 stockouts in 100,000 simulated months of synthetic demand.
The tests also repeat a remote submission step after a lost reply.

## Run with a local QStash server

Use an existing [local development server](https://upstash.com/docs/workflow/howto/local-development/development-server).
Copy `.env.example` to `.env`. Set its loopback URL, token and both signing
keys from that server. Use only local credentials, leave `QSTASH_DEV` unset
and keep `ALLOW_PRIMITIVE=no`. Start the signed callback endpoint with
`npm run demo -- serve`. It listens on 127.0.0.1 port 3000.

In a second terminal in the same directory, request a forecast.

```sh
npm run demo -- request local 300
```

Copy the printed workflow ID into `RUN`. Try a second request with the same
stock and observe that only the approved run calculates.

```sh
RUN=wfr_replace_me
npm run demo -- approve "$RUN" local 300
npm run demo -- status "$RUN"
```

Read status again if the run is still in progress. Check the response even
when the workflow succeeds. Denial and expiry are normal workflow outcomes.
For a separate request, try `deny` in place of `approve`. The client passes
the run ID to [notify](https://upstash.com/docs/workflow/basics/client/notify)
so an early decision can reach a run before it starts waiting.

This demo trusts the local operator. A workflow ID only correlates requests.
In a shared app, authenticate the approver and check access to the saved
request before calling `notify`. Keep QStash credentials on the server.

## Optional external calculation

The local step suffices for this small simulation. To try handing a longer
calculation to an existing Primitive worker, first review the
[inventory job](https://github.com/primitivesystemsdev/examples/blob/fa68a26c596e38ab9a9980e2cb2f872dc4eb26fa/jobs/inventory.ts).
This requires a deployed `inventory` job and a funded account. Approved
submissions can incur charges. Set `JOBS_API_KEY` on the server, set
`ALLOW_PRIMITIVE=yes`, restart the endpoint and use `primitive` in place of
`local` in **both** request and approval.

`submitted` contains a Primitive run ID. Check that run separately for the
calculation result. Workflow retries use the original input and submission
key if the reply was lost. A new request creates a new workflow and can
start another paid run. Check the original before starting over.
