# node-red-contrib-nodecode

Node-RED node for **[Nodecode Cyber v1](https://nodecode.ai/cyber)** (`nodecode-cyber-v1`) - an abliterated DeepSeek V4.1 Flash served with native FP8 and memory-only zero data retention by Foresight Labs (Netherlands, KvK 97182214).

- **Model & pricing:** [nodecode.ai/cyber](https://nodecode.ai/cyber) · [nodecode.ai/pricing](https://nodecode.ai/pricing)
- **Zero Data Retention spec:** [nodecode.ai/zero-data-retention](https://nodecode.ai/zero-data-retention)
- **API documentation:** [nodecode.ai/docs/cyber](https://nodecode.ai/docs/cyber)
- **Get an API key:** [nodecode.ai/account/keys](https://nodecode.ai/account/keys)

## Install

```sh
cd ~/.node-red
npm install node-red-contrib-nodecode
```

Or search for `nodecode` in the Node-RED palette manager.

## Usage

Drag the **nodecode** node onto the canvas, open it and set:

- **API key:** your `sk-nc-...` key from [nodecode.ai/account/keys](https://nodecode.ai/account/keys)
- **Base URL:** `https://api.nodecode.ai/v1` (default)
- **Model:** `nodecode-cyber-v1` (default, or any model from `GET /v1/models`)
- **System prompt:** optional instruction prepended to the conversation

The input `msg.payload` (string or object) is sent as the user message and the assistant reply lands in `msg.payload`; `msg.nodecode` carries the model, usage, finish reason and raw response.

## License

MIT - Foresight Labs.
