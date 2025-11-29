const { ApiClient } = require("nexli");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const api = new ApiClient({
  baseUrl: "https://jsonplaceholder.typicode.com",
  queue: {
    concurrency: 3,
  },
  rateLimit: {
    maxRequests: 5,
    perMilliseconds: 2000,
  },
  retry: {
    maxAttempts: 3,
    delayMs: 500,
    statusCodes: [500, 503],
  },
  offline: {
    enabled: true,
    storageKey: "node_nexli_offline_requests",
    limit: 50,
  },
});

async function testQueueAndRateLimiter() {
  console.log("--- 1. Testing Queue, Rate Limiter, and Priority ---");

  const totalRequests = 10;
  const requestPromises = [];
  const startTime = Date.now();
  console.log(`Sending ${totalRequests} requests simultaneously...`);

  for (let i = 1; i <= totalRequests; i++) {
    const priorityLevel = i === 1 || i === 2 ? 10 : 1;

    const promise = api
      .get(`/todos/${i}`, {
        priority: priorityLevel,
      })
      .then((res) => {
        console.log(
          `✅ Req ${i} [P:${priorityLevel}] finished. Status: ${
            res.status
          }. Time: ${Date.now() - startTime}ms`
        );
      })
      .catch((err) => {
        console.error(`❌ Req ${i} failed: ${err.message}`);
      });
    requestPromises.push(promise);
  }

  await Promise.allSettled(requestPromises);

  const endTime = Date.now();
  console.log(`\nTest Summary: Total Time taken: ${endTime - startTime}ms`);
}

async function testRetryStrategy() {
  console.log("\n--- 2. Testing Retry Strategy (500 Error) ---");

  const retryClient = new ApiClient({
    baseUrl: "https://httpstat.us",
    retry: {
      maxAttempts: 3,
      delayMs: 500,
      statusCodes: [500],
    },
    offline: { enabled: false, storageKey: "temp", limit: 1 },
  });

  try {
    await retryClient.get("/500");
  } catch (error) {
    console.log(`✅ Retry Test Failed as expected after max attempts.`);
  }
}

async function main() {
  await testQueueAndRateLimiter();
  await sleep(2000);
  await testRetryStrategy();
}

main();
