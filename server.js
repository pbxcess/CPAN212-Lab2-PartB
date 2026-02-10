// server.js
const express = require("express");
const fs = require("fs").promises;

const app = express();
const PORT = 3000;

// callback simulation using setTimeout
// This returns { id: value, name: 'yourname' }
function fakeApiCallCallback(cb) {
    setTimeout(() => {
        const data = { id: 1, name: "Princess Bernardino" }
        cb(null, data);
    }, 1000);
}

// Wrap the same logic with a Promise
function fakeApiCallPromise() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const data = { id: 1, name: "Princess Bernardino"};
            resolve(data);
            //to test errors:
            //reject(new Error("API failed in Promise"))
        }, 1000);
    });
}

// simlateDelays(ms) -> Promise resolves after ms
function simulateDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

//helpers for /chain
async function loginStep() {
    await simulateDelay(300);
    return "Login complete";
}

async function fetchUserStep() {
    await simulateDelay(400);
    return "Fetched user data";
}

async function renderUiStep() {
    await simulateDelay(300);
    return "Rendered UI";
}

//Endpoints with error handling
// callback, promise, async, file, chain

// callback
app.get("/callback", (req, res) => {
    try {
        fakeApiCallCallback((err, data) => {
            if (err) {
                return res.status(500).json({ error: "Callback API error", details: err.message });
            }
            res.json({
                method: "callback",
                data,
            });
        });
    } catch (error) {
        res.status(500).json({ error: "Unexpected error in /callback", details: error,message });
    }
});

// Promise (uses Promise then /catch)
app.get("/promise", (req, res) => {
  fakeApiCallPromise()
    .then((data) => {
      res.json({
        method: "promise",
        data,
      });
    })
    .catch((error) => {
      res.status(500).json({ error: "Promise API error", details: error.message });
    });
});

// async (uses async/await version)
app.get("/async", async (req, res) => {
  try {
    const data = await fakeApiCallPromise(); // reusing promise function
    res.json({
      method: "async/await",
      data,
    });
  } catch (error) {
    res.status(500).json({ error: "Async API error", details: error.message });
  }
});

// file (fs.promises to read a file async)
app.get("/file", async (req, res) => {
  try {
    const contents = await fs.readFile("data.txt", "utf8");
    res.json({
      method: "fs.promises",
      file: "data.txt",
      contents,
    });
  } catch (error) {
    res.status(500).json({
      error: "File read error",
      details: error.message,
      tip: "Make sure data.txt exists in the same folder as server.js",
    });
  }
});

// chain (steps using simulateDelay)
app.get("/chain", async (req, res) => {
  try {
    const steps = [];
    steps.push(await loginStep());
    steps.push(await fetchUserStep());
    steps.push(await renderUiStep());

    res.json({ steps });
  } catch (error) {
    res.status(500).json({ error: "Chain error", details: error.message });
  }
});

// Root
app.get("/", (req, res) => {
  res.send("Server is running. Try /callback, /promise, /async, /file, /chain");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});