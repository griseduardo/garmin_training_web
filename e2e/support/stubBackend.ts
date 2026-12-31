import { createServer, type IncomingMessage, type ServerResponse } from "node:http";

type Scenario = { status: number; body: unknown; delayMs: number };

const STUB_PORT = 4001;
const receivedRequests: { method?: string; path?: string }[] = [];
let scenario: Scenario = { status: 200, body: [], delayMs: 0 };

function answerJson(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

async function replaceScenario(request: IncomingMessage, response: ServerResponse) {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk);
  scenario = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  answerJson(response, 200, {});
}

createServer((request, response) => {
  if (request.url === "/scenario") return replaceScenario(request, response);
  if (request.url === "/requests") return answerJson(response, 200, receivedRequests);

  receivedRequests.push({ method: request.method, path: request.url });
  const { status, body, delayMs } = scenario;
  setTimeout(() => answerJson(response, status, body), delayMs);
}).listen(STUB_PORT);
