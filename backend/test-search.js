const axios = require('axios');
const start = Date.now();
axios.post('http://localhost:5001/api/youtube', {
  concept: "math algebra basics",
  preferences: { type: "teaching", duration: "any" }
}).then(res => {
  console.log("Success! Took:", (Date.now() - start) / 1000, "seconds");
}).catch(err => {
  console.log("Error! Took:", (Date.now() - start) / 1000, "seconds", err.message);
});
