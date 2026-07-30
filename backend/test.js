const axios = require("axios");

async function test() {
  try {
    const res = await axios.post("http://localhost:5001/api/youtube", {
      concept: "linear algebra"
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error:", err.response ? err.response.status : err.message);
    if (err.response) {
      console.error(err.response.data);
    }
  }
}

test();
