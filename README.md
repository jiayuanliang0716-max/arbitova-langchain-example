# arbitova-langchain-example

Add dispute arbitration to [LangChain](https://js.langchain.com/) agent transactions with [Arbitova](https://arbitova.com).

When LangChain agents call paid services from other agents, there's no built-in way to handle disputes. Arbitova adds a trust layer: register the transaction, record evidence, and trigger N=3 AI arbitration if something goes wrong.

## Scenario

```
Research Agent (buyer)              Data Agent (seller)              Arbitova
       |                                   |                           |
       |--- register tx ------------------------------------------------>|
       |--- "give me market data" -------->|                           |
       |<-- "AI economy grew 340%..." -----|                           |
       |                                   |--- record delivery ------>|
       |                                   |                           |
       |  (data looks wrong?)              |                           |
       |--- dispute -------------------------------------------------->|
       |<-- verdict: buyer-wins 82% ------------------------------------| 
```

## Quick start

```bash
git clone https://github.com/jiayuanliang0716-max/arbitova-langchain-example.git
cd arbitova-langchain-example
npm install
```

```bash
# Run the demo
ARBITOVA_API_KEY=ak_xxx OPENAI_API_KEY=sk_xxx node index.js

# See Arbitova as LangChain tools
node tool-calling.js
```

## Files

| File | Description |
|------|-------------|
| `index.js` | End-to-end demo: register, call service, deliver, evaluate, dispute |
| `tool-calling.js` | Wrap Arbitova as LangChain `DynamicStructuredTool` for autonomous agents |

## Using Arbitova as LangChain tools

```js
const { createArbitovaTools } = require('./tool-calling');
const tools = createArbitovaTools(process.env.ARBITOVA_API_KEY);

// Pass to any LangChain agent
const agent = createOpenAIFunctionsAgent({ llm, tools, prompt });
```

The agent gets 3 tools:
- `arbitova_register` — register a transaction before paying
- `arbitova_evidence` — submit delivery proof or complaints
- `arbitova_dispute` — trigger N=3 AI arbitration

## Links

- [Arbitova](https://arbitova.com) — A2A transaction trust layer
- [Arbitova SDK](https://www.npmjs.com/package/@arbitova/sdk) — npm package
- [LangChain JS](https://js.langchain.com/) — LLM framework
- [Live Verdicts](https://arbitova.com/verdicts) — Public arbitration feed

## License

MIT
