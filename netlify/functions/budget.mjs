import { getStore } from "@netlify/blobs";

/* ======================================================================
   Shared storage for the budget planner.

   GET  /api/budget  -> { revision, data, updatedBy, updatedAt }
   PUT  /api/budget  -> body { revision, data, updatedBy }

   Writes use optimistic concurrency: the client sends the revision it
   last saw. If the stored revision has moved on, the write is rejected
   with 409 and the current record is returned, so a second editor can
   never silently overwrite the first.
   ====================================================================== */

const STORE_NAME = "budget-plan";
const RECORD_KEY = "plan";
const MAX_BODY_BYTES = 512 * 1024;

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store"
    }
  });
}

/* Length-independent comparison, so response timing does not leak the
   password one character at a time. */
function matchesSecret(provided, expected) {
  const a = String(provided);
  const b = String(expected);
  if (a.length !== b.length) {
    return false;
  }
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

function emptyRecord() {
  return { revision: 0, data: null, updatedBy: null, updatedAt: null };
}

export default async (request) => {
  const expected = process.env.BUDGET_PASSWORD;

  if (!expected) {
    return json({ error: "not_configured" }, 500);
  }
  if (!matchesSecret(request.headers.get("x-budget-key") || "", expected)) {
    return json({ error: "unauthorized" }, 401);
  }

  /* Strong consistency is required here. With the default eventual model
     a read straight after a write can return the previous record, whose
     older revision then looks like a write conflict to the client. */
  const store = getStore({ name: STORE_NAME, consistency: "strong" });

  if (request.method === "GET") {
    const record = await store.get(RECORD_KEY, { type: "json" });
    return json(record || emptyRecord());
  }

  if (request.method === "PUT") {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ error: "too_large" }, 413);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch (error) {
      return json({ error: "bad_request" }, 400);
    }
    if (!body || typeof body.revision !== "number" || typeof body.data !== "object") {
      return json({ error: "bad_request" }, 400);
    }

    const current = await store.get(RECORD_KEY, { type: "json" });
    const currentRevision = current ? current.revision : 0;

    if (body.revision !== currentRevision) {
      return json({ error: "conflict", current: current || emptyRecord() }, 409);
    }

    const next = {
      revision: currentRevision + 1,
      data: body.data,
      updatedBy: typeof body.updatedBy === "string" ? body.updatedBy.slice(0, 40) : "",
      updatedAt: new Date().toISOString()
    };

    await store.setJSON(RECORD_KEY, next);
    return json(next);
  }

  return json({ error: "method_not_allowed" }, 405);
};

export const config = {
  path: "/api/budget"
};
