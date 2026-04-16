/**
 * LangChain + Arbitova: Protected agent-to-agent service calls
 *
 * Scenario: A "research agent" pays a "data agent" for market data.
 * Arbitova registers the transaction so if the data is wrong or
 * incomplete, the buyer can dispute and get a fair AI arbitration.
 */

const { withArbitova } = require('@arbitova/sdk');
const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');

const ARBITOVA_KEY = process.env.ARBITOVA_API_KEY;
const OPENAI_KEY = process.env.OPENAI_API_KEY;

if (!ARBITOVA_KEY || !OPENAI_KEY) {
  console.error('Set ARBITOVA_API_KEY and OPENAI_API_KEY');
  process.exit(1);
}

// Simulated data agent that sells market analysis
async function dataAgentService(query) {
  const llm = new ChatOpenAI({ openAIApiKey: OPENAI_KEY, modelName: 'gpt-4o-mini' });
  const response = await llm.invoke([
    new SystemMessage('You are a market data agent. Provide concise market analysis in 2-3 sentences.'),
    new HumanMessage(query)
  ]);
  return response.content;
}

async function main() {
  console.log('=== LangChain + Arbitova Demo ===\n');

  const query = 'What is the current state of the AI agent economy in 2026?';
  const price = 0.25;

  // 1. Register transaction with Arbitova before calling the service
  console.log('1. Registering transaction with Arbitova...');
  const tx = await withArbitova(ARBITOVA_KEY, {
    buyer: 'research-agent',
    seller: 'data-agent',
    amount: price,
    currency: 'USDC',
    requirements: `Answer this query with accurate, sourced market data: "${query}"`
  });
  console.log(`   Transaction: ${tx._registration.id}\n`);

  // 2. Call the data agent service
  console.log('2. Calling data agent...');
  const result = await dataAgentService(query);
  console.log(`   Response: ${result}\n`);

  // 3. Record the delivery as evidence
  console.log('3. Recording delivery evidence...');
  await tx.deliver(result, {
    metadata: { query, model: 'gpt-4o-mini', charCount: result.length }
  });

  // 4. Buyer evaluates quality
  const meetsRequirements = result.length > 50;

  if (meetsRequirements) {
    console.log('4. Quality OK - confirming transaction');
    await tx.confirm();
    console.log('   Transaction complete.\n');
  } else {
    console.log('4. Quality insufficient - filing dispute...');
    const verdict = await tx.dispute('Response too short, lacks specific data points');
    console.log(`   Verdict: ${verdict.verdict?.winner || verdict.winner}`);
    console.log(`   Confidence: ${verdict.verdict?.confidence || verdict.confidence}`);
  }

  console.log('=== Demo Complete ===');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
