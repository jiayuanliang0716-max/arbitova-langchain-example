/**
 * LangChain Tool Calling + Arbitova
 *
 * Shows how to wrap Arbitova as a LangChain tool so the agent
 * can autonomously register transactions and file disputes.
 */

const { Arbitova } = require('@arbitova/sdk');
const { DynamicStructuredTool } = require('langchain/tools');
const { z } = require('zod');

const ARBITOVA_KEY = process.env.ARBITOVA_API_KEY;

// Create Arbitova-powered LangChain tools
function createArbitovaTools(apiKey) {
  const client = new Arbitova({ apiKey });

  const registerTool = new DynamicStructuredTool({
    name: 'arbitova_register',
    description: 'Register a new agent-to-agent transaction with Arbitova for dispute protection',
    schema: z.object({
      buyer: z.string().describe('Buyer agent identifier'),
      seller: z.string().describe('Seller agent identifier'),
      amount: z.number().describe('Transaction amount in USDC'),
      requirements: z.string().describe('What the seller must deliver'),
    }),
    func: async ({ buyer, seller, amount, requirements }) => {
      const result = await client.registerTransaction({ buyer_ref: buyer, seller_ref: seller, amount, requirements });
      return JSON.stringify(result);
    },
  });

  const submitEvidenceTool = new DynamicStructuredTool({
    name: 'arbitova_evidence',
    description: 'Submit evidence for an Arbitova-protected transaction',
    schema: z.object({
      transactionId: z.string().describe('The Arbitova transaction ID'),
      content: z.string().describe('Evidence content (delivery proof, complaint, etc.)'),
      role: z.enum(['buyer', 'seller']).describe('Who is submitting'),
      type: z.enum(['delivery', 'complaint', 'communication']).describe('Evidence type'),
    }),
    func: async ({ transactionId, content, role, type }) => {
      const result = await client.submitEvidence({
        transaction_id: transactionId,
        submitted_by: role + '-agent',
        role,
        evidence_type: type,
        content,
      });
      return JSON.stringify(result);
    },
  });

  const disputeTool = new DynamicStructuredTool({
    name: 'arbitova_dispute',
    description: 'Trigger AI arbitration for a disputed transaction. Returns verdict with winner and confidence.',
    schema: z.object({
      transactionId: z.string().describe('The Arbitova transaction ID to dispute'),
    }),
    func: async ({ transactionId }) => {
      const result = await client.triggerArbitration(transactionId);
      return JSON.stringify(result);
    },
  });

  return [registerTool, submitEvidenceTool, disputeTool];
}

// Demo: show the tool definitions
const tools = createArbitovaTools(ARBITOVA_KEY || 'ak_demo');
console.log('Arbitova LangChain Tools:\n');
tools.forEach(t => {
  console.log(`  ${t.name}: ${t.description}`);
});
console.log('\nThese tools can be passed to any LangChain agent:');
console.log('  const agent = createOpenAIFunctionsAgent({ llm, tools, prompt });');

module.exports = { createArbitovaTools };
