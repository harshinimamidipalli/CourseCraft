const axios = require('axios');
const start = Date.now();
axios.post('http://localhost:5001/api/youtube/notes', {
  concept: "math algebra basics",
  videoId: "K5KVEU3aaeQ"
}).then(res => {
  console.log("Success! Took:", (Date.now() - start) / 1000, "seconds");
  console.log("Notes length:", res.data.notes.length);
}).catch(err => {
  console.log("Error! Took:", (Date.now() - start) / 1000, "seconds", err.message);
});
