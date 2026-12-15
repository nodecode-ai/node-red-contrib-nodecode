"use strict";

module.exports = function (RED) {
  function NodecodeNode(config) {
    RED.nodes.createNode(this, config);
    const node = this;
    const creds = RED.nodes.getCredentials(node.id) || {};
    const baseUrl = String(config.baseUrl || creds.baseUrl || "https://api.nodecode.ai/v1").replace(/\/+$/, "");
    const model = config.model || "nodecode-cyber-v1";
    const systemPrompt = (config.systemPrompt || "").trim();

    node.on("input", async function (msg, send, done) {
      send = send || function () { node.send.apply(node, arguments); };
      done = done || function (err) { if (err) { node.error(err, msg); } };
      try {
        const prompt = typeof msg.payload === "string" ? msg.payload : JSON.stringify(msg.payload);
        const messages = [];
        if (systemPrompt) {
          messages.push({ role: "system", content: systemPrompt });
        }
        messages.push({ role: "user", content: prompt });
        const res = await fetch(baseUrl + "/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + (creds.apiKey || "")
          },
          body: JSON.stringify({ model: model, messages: messages })
        });
        if (!res.ok) {
          const text = await res.text();
          throw new Error("Nodecode API " + res.status + ": " + text.slice(0, 300));
        }
        const data = await res.json();
        const choice = (data.choices && data.choices[0]) || {};
        msg.payload = (choice.message && choice.message.content) || "";
        msg.nodecode = {
          model: data.model || model,
          usage: data.usage || null,
          finish_reason: choice.finish_reason || null,
          raw: data
        };
        send(msg);
        done();
      } catch (err) {
        node.status({ fill: "red", shape: "ring", text: String(err.message || err).slice(0, 40) });
        done(err);
      }
    });
  }

  RED.nodes.registerType("nodecode", NodecodeNode, {
    credentials: {
      apiKey: { type: "text" }
    }
  });
};
