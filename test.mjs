import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { ImpulseMailApi } = require("./dist/credentials/ImpulseMailApi.credentials.js");
const { ImpulseMail } = require("./dist/nodes/ImpulseMail/ImpulseMail.node.js");

test("ImpulseMailApi credential defines Bearer auth and /v1/domains test", () => {
  const cred = new ImpulseMailApi();
  assert.equal(cred.name, "impulseMailApi");
  assert.equal(cred.test.request.url, "/v1/domains");
});

test("ImpulseMail node executes send, validate, and shield summary operations", async () => {
  const node = new ImpulseMail();
  const requests = [];

  async function runWith(params) {
    const ctx = {
      getInputData: () => [{ json: {} }],
      getCredentials: async () => ({ apiKey: "imk_test", baseUrl: "https://api.impulsemail.io" }),
      getNodeParameter: (name, _idx, fallback = "") => (name in params ? params[name] : fallback),
      helpers: {
        httpRequestWithAuthentication: async function (_credName, opts) {
          requests.push(opts);
          return { ok: true, url: opts.url, method: opts.method };
        },
      },
    };
    return node.execute.call(ctx);
  }

  const r1 = await runWith({
    resource: "email",
    operation: "send",
    from: "no-reply@acme.io",
    to: "a@example.com,b@example.com",
    subject: "Hi",
    html: "<p>Hello</p>",
    stream: "transactional",
  });
  assert.equal(r1[0][0].json.ok, true);
  assert.equal(requests[0].url, "https://api.impulsemail.io/v1/send");
  assert.deepEqual(requests[0].body.to, ["a@example.com", "b@example.com"]);

  await runWith({ resource: "validation", operation: "validate", email: "alice@acme.io" });
  assert.equal(requests[1].url, "https://api.impulsemail.io/v1/validate");

  await runWith({ resource: "shield", operation: "summary", domain: "acme.io" });
  assert.equal(requests[2].url, "https://api.impulsemail.io/v1/shield/summary?domain=acme.io");
});
