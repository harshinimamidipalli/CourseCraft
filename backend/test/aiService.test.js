const test = require("node:test");
const assert = require("node:assert/strict");
const { parseGeminiJsonResponse } = require("../src/services/aiService");

test("parses strict JSON from Gemini even when wrapped in markdown fences", () => {
  const parsed = parseGeminiJsonResponse('```json\n{"isEducational":true,"confidence":0.98,"reason":"This is a computer science concept."}\n```');

  assert.deepStrictEqual(parsed, {
    isEducational: true,
    confidence: 0.98,
    reason: "This is a computer science concept."
  });
});

test("returns a parse error when Gemini output is not valid JSON", () => {
  const parsed = parseGeminiJsonResponse("The topic is educational.");

  assert.equal(parsed.error, true);
  assert.equal(parsed.message, "Invalid JSON response from Gemini.");
});
