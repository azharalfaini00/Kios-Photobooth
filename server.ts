import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase limit to handle base64 image uploads
app.use(express.json({ limit: "20mb" }));

// In-memory store for uploaded photo strips (lives as long as the server container is running)
const photoStore = new Map<string, { base64: string; mimeType: string; timestamp: number }>();

// Cleanup routine: remove items older than 24 hours
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of photoStore.entries()) {
    if (now - val.timestamp > 24 * 60 * 60 * 1000) {
      photoStore.delete(key);
    }
  }
}, 60 * 60 * 1000);

// API: Check server health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API: Upload photostrip for QR sharing
app.post("/api/photo/upload", (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "Missing imageBase64 content" });
  }

  const id = Math.random().toString(36).substring(2, 8); // short 6-char id
  photoStore.set(id, {
    base64: imageBase64,
    mimeType: mimeType || "image/png",
    timestamp: Date.now(),
  });

  const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
  const downloadUrl = `${appUrl}/shared/${id}`;

  res.json({ id, downloadUrl });
});

// Route: Render shared photo page for mobile scans
app.get("/shared/:id", (req, res) => {
  const id = req.params.id;
  const photo = photoStore.get(id);

  if (!photo) {
    return res.status(404).send(`
      <html>
        <head>
          <title>Photo Not Found</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0c10; color: #fff; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; margin: 0; text-align: center; }
            h1 { color: #f43f5e; margin-bottom: 8px; }
            p { opacity: 0.7; max-width: 300px; line-height: 1.5; }
          </style>
        </head>
        <body>
          <h1>Aduh, Foto Tidak Ditemukan!</h1>
          <p>Foto ini sudah kedaluwarsa atau server telah di-restart. Silakan ambil foto baru di mesin Photobooth!</p>
        </body>
      </html>
    `);
  }

  // Beautiful mobile-friendly page to download their photo strip
  res.send(`
    <html>
      <head>
        <title>Korean Photobooth Kiosk - Hasil Foto Anda</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta property="og:title" content="Korean Photobooth Kiosk" />
        <meta property="og:description" content="Simpan foto cantikmu dari Photobooth Kiosk!" />
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: radial-gradient(circle at center, #111827, #030712);
            color: #fff;
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
            box-sizing: border-box;
          }
          .container {
            max-width: 480px;
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          h1 {
            font-size: 1.5rem;
            margin: 10px 0 2px 0;
            background: linear-gradient(to right, #ff758c, #ff7eb3);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            font-weight: 800;
          }
          p {
            font-size: 0.9rem;
            opacity: 0.7;
            margin-bottom: 20px;
            text-align: center;
          }
          .photo-wrapper {
            background: rgba(255, 255, 255, 0.05);
            padding: 10px;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            border: 1px solid rgba(255, 255, 255, 0.1);
            max-width: 100%;
            display: flex;
            justify-content: center;
          }
          img {
            max-width: 100%;
            max-height: 70vh;
            border-radius: 8px;
            display: block;
            object-fit: contain;
          }
          .btn {
            margin-top: 20px;
            background: linear-gradient(135deg, #f43f5e, #ec4899);
            color: white;
            border: none;
            padding: 12px 24px;
            font-size: 1rem;
            font-weight: 600;
            border-radius: 30px;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            box-shadow: 0 4px 15px rgba(244, 63, 94, 0.4);
            cursor: pointer;
            transition: transform 0.2s;
          }
          .btn:active {
            transform: scale(0.95);
          }
          .footer {
            margin-top: 30px;
            font-size: 0.75rem;
            opacity: 0.4;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>✨ PHOTOBOOTH KOREA ✨</h1>
          <p>Ketuk dan tahan gambar untuk menyimpan, atau gunakan tombol di bawah ini!</p>
          
          <div class="photo-wrapper">
            <img src="${photo.base64}" alt="Photobooth Strip" />
          </div>

          <a href="${photo.base64}" download="Photobooth_Korea_${id}.png" class="btn">
            💾 Unduh Gambar
          </a>

          <div class="footer">
            Terima kasih telah berkunjung • Korean Kiosk Photobooth
          </div>
        </div>
      </body>
    </html>
  `);
});

// API: Generate AI Background using Gemini-2.5-flash-image
app.post("/api/background/generate", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Missing text prompt" });
  }

  // Check if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    // Elegant preset fallbacks when Gemini is not configured, to keep app beautiful and bulletproof
    console.warn("GEMINI_API_KEY is not configured. Returning premium procedural background fallback.");
    return res.json({
      imageUrl: null,
      warning: "Gemini API Key belum dikonfigurasi. Menggunakan backdrop preset studio premium.",
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Request image generation using the recommended gemini-2.5-flash-image model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            text: `High quality studio photo backdrop, aesthetic photobooth background: ${prompt}. Minimalist, pastel, clean composition, studio lighting, highly photorealistic.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1", // Square aspect ratio matches perfect photobooth dimensions
        },
      },
    });

    let base64Image = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      return res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } else {
      throw new Error("No image data returned from model candidate parts");
    }
  } catch (error: any) {
    console.error("Gemini Image generation failed:", error);
    res.status(500).json({
      error: "Gagal men-generate background dengan AI",
      details: error.message,
    });
  }
});

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
