/**
 * Staging-only D1 transaction probe.
 *
 * Deploy as a separate Worker with a staging-only D1 binding. Never import this
 * handler into the production Worker. Enable only with STAGING_D1_TEST_ENABLED
 * and a high-entropy STAGING_D1_TEST_TOKEN secret.
 */
function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer"
    }
  });
}

function authorized(request, env) {
  const token = env.STAGING_D1_TEST_TOKEN;
  const supplied = request.headers.get("Authorization") || "";
  return env.STAGING_D1_TEST_ENABLED === "true" &&
    typeof token === "string" && token.length >= 32 &&
    supplied === "Bearer " + token;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/__staging/d1-transaction-probe") {
      return response({ error: "Not found." }, 404);
    }
    if (request.method !== "POST") return response({ error: "Method not allowed." }, 405);
    if (!authorized(request, env)) return response({ error: "Not found." }, 404);
    if (!env.DB) return response({ error: "Staging D1 binding is missing." }, 503);

    let body;
    try { body = await request.json(); }
    catch { return response({ error: "A JSON body is required." }, 400); }
    if (!body || body.confirm !== "SPORTS-ONE-STAGING-ONLY") {
      return response({ error: "Explicit staging confirmation is required." }, 400);
    }

    const runId = crypto.randomUUID();
    try {
      // The staging-only table is created manually by the runbook. The duplicate
      // primary key in statement two must roll back statement one as a batch.
      let rollbackRejected = false;
      try {
        await env.DB.batch([
          env.DB.prepare("INSERT INTO sports_one_d1_probe (run_id, sequence_no, marker) VALUES (?, 1, 'rollback-probe')").bind(runId),
          env.DB.prepare("INSERT INTO sports_one_d1_probe (run_id, sequence_no, marker) VALUES (?, 1, 'must-fail')").bind(runId)
        ]);
      } catch {
        rollbackRejected = true;
      }
      if (!rollbackRejected) {
        await env.DB.prepare("DELETE FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).run();
        return response({ error: "Expected constraint failure did not occur; rollback was not demonstrated." }, 500);
      }

      const afterFailure = await env.DB.prepare("SELECT COUNT(*) AS count FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).first();
      const rollbackClean = Number(afterFailure?.count) === 0;
      if (!rollbackClean) {
        await env.DB.prepare("DELETE FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).run();
        return response({ error: "D1 batch failure left a partial write; rollback check failed.", rollbackClean: false }, 500);
      }

      await env.DB.batch([
        env.DB.prepare("INSERT INTO sports_one_d1_probe (run_id, sequence_no, marker) VALUES (?, 1, 'success-probe')").bind(runId),
        env.DB.prepare("INSERT INTO sports_one_d1_probe (run_id, sequence_no, marker) VALUES (?, 2, 'success-probe')").bind(runId)
      ]);
      const afterSuccess = await env.DB.prepare("SELECT COUNT(*) AS count FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).first();
      const successCount = Number(afterSuccess?.count);
      await env.DB.prepare("DELETE FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).run();
      if (successCount !== 2) return response({ error: "Successful D1 batch did not persist both statements.", rollbackClean: true, successCount }, 500);
      return response({ passed: true, rollbackAtomic: true, successfulBatchRows: successCount, cleanedUp: true });
    } catch {
      try { await env.DB.prepare("DELETE FROM sports_one_d1_probe WHERE run_id = ?").bind(runId).run(); } catch {}
      return response({ error: "D1 transaction probe failed. Check staging table and D1 binding." }, 503);
    }
  }
};
