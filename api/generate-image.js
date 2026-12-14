export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, aspectRatio = "9:16" } = req.body || {};
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const token = process.env.HF_TOKEN;
  if (!token) {
    return res.status(500).json({ error: "Missing HF_TOKEN on server" });
  }

  const dimensions = {
    "9:16": { width: 576, height: 1024 },
    "16:9": { width: 1024, height: 576 },
    "1:1": { width: 768, height: 768 }
  };
  const { width, height } = dimensions[aspectRatio] || dimensions["9:16"];

  try {
    const hfRes = await fetch(
      "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: { width, height, num_inference_steps: 4 }
        })
      }
    );

    if (!hfRes.ok) {
      const errText = await hfRes.text();
      return res.status(hfRes.status).json({ error: "Model error", details: errText });
    }

    const arrayBuffer = await hfRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    return res.status(200).json({
      image: `data:image/jpeg;base64,${base64}`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
                                }
            
