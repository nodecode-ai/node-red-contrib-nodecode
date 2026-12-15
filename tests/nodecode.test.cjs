"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const registerNode = require(path.join(__dirname, "..", "nodecode.js"));

function makeRed() {
  const registry = {};
  return {
    registry,
    nodes: {
      registerType(name, ctor, opts) { registry[name] = { ctor, opts }; },
      createNode(node, config) { node.id = "n1"; node.config = config; },
      getCredentials() { return { apiKey: "sk-nc-test" }; }
    }
  };
}

test("package.json carries node-red metadata and homepage", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));
  assert.equal(pkg.homepage, "https://nodecode.ai");
  assert.ok(pkg.keywords.includes("node-red"));
  assert.ok(pkg["node-red"].nodes.nodecode);
});

test("node registers and sends the completion to msg.payload", async () => {
  const red = makeRed();
  registerNode(red);
  assert.ok(red.registry.nodecode);
  const NodecodeNode = red.registry.nodecode.ctor;
  const node = { on(ev, fn) { this.handler = fn; } };
  NodecodeNode.call(node, { baseUrl: "https://api.nodecode.ai/v1", model: "nodecode-cyber-v1", systemPrompt: "be brief" });
  global.fetch = async (url, opts) => {
    assert.equal(url, "https://api.nodecode.ai/v1/chat/completions");
    assert.equal(opts.headers.Authorization, "Bearer sk-nc-test");
    const body = JSON.parse(opts.body);
    assert.equal(body.model, "nodecode-cyber-v1");
    assert.deepEqual(body.messages[0], { role: "system", content: "be brief" });
    return { ok: true, json: async () => ({ model: "nodecode-cyber-v1", choices: [{ message: { content: "hi" }, finish_reason: "stop" }], usage: { total_tokens: 3 } }) };
  };
  const sent = [];
  let doneErr = null;
  await node.handler({ payload: "hello" }, (m) => sent.push(m), (e) => { doneErr = e; });
  assert.equal(doneErr, undefined);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].payload, "hi");
  assert.equal(sent[0].nodecode.model, "nodecode-cyber-v1");
});
