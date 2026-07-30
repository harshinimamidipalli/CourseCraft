const axios = require("axios");

async function test(concept, preferences) {
  try {
    const res = await axios.post("http://localhost:5001/api/youtube", {
      concept,
      preferences
    });
    console.log(`\n--- Test: ${concept} | Channel: ${preferences.channel || 'None'} ---`);
    console.log("Success: Best Video Title:", res.data.bestVideo?.title);
    console.log("Channel:", res.data.bestVideo?.channelTitle);
    console.log(`Score: ${res.data.bestVideo.score}`);
    console.log(`Explanation: ${res.data.aiBlock?.explanation}`);
    console.log(`Queue Length: ${res.data.queue?.length || 0}`);
    if (res.data.queue && res.data.queue.length > 0) {
      console.log(`First 3 Queue Titles:`);
      res.data.queue.slice(0, 3).forEach(v => console.log(` - ${v.title}`));
    }
  } catch (e) {
    console.log(`\n--- Test: ${concept} | Channel: ${preferences.channel || 'None'} ---`);
    console.log(`Error:`, e.response?.data || e.message);
  }
}

async function run() {
  // Test 1: Channel exists and matches
  await test("linear algebra", { duration: "any", type: "", channel: "3Blue1Brown" });

  // Test 2: Channel does NOT exist (should fallback gracefully to another channel and show note in explanation)
  await test("linear algebra", { duration: "any", type: "", channel: "NonExistentChannelName" });

  // Test 3: Duration medium (4-20 mins) match
  await test("React Hooks tutorial", { duration: "medium", type: "" });

  // Test 4: Duration medium filter with non-existent channel (should fallback and show both notes in explanation)
  await test("React Hooks tutorial", { duration: "medium", type: "", channel: "NonExistentChannelName" });
}

run();
