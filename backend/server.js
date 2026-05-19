require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    console.log("Using model: stable-diffusion-v1-5");
    const response = await axios({
      url: "https://router.huggingface.co/hf-inference/models/runwayml/stable-diffusion-v1-5",
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      data: {
        inputs: prompt,
      },
      responseType: "arraybuffer",
    });

    if (response.headers["content-type"].includes("application/json")) {
      const error = JSON.parse(response.data.toString());
      return res.status(500).json({ error });
    }

    const image = Buffer.from(response.data, "binary").toString("base64");

    res.json({
      image: `data:image/png;base64,${image}`,
      id: Date.now(),
    });

  } catch (err) {
    console.error("HF API Error:", err.response?.status, err.response?.data);
    res.status(500).json({ error: "Image generation failed" });
  }
});

app.listen(3001, () => {
  console.log("Server running on port 3001");
});
