// server.js — Express proxy za RapidAPI (SofaScore)
const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5174;
const RAPID_HOST = process.env.RAPIDAPI_HOST || "sofascore.p.rapidapi.com";
const RAPID_KEY  = process.env.RAPIDAPI_KEY || "";

// Health-check
app.get("/health", (req, res) => {
  res.json({ ok: true, host: RAPID_HOST, time: new Date().toISOString() });
});

// Proxy: /api/*  →  https://sofascore.p.rapidapi.com/*
app.get("/api/*", async (req, res) => {
  try {
    const targetPath = req.params[0];                  // sve posle /api/
    const url = `https://${RAPID_HOST}/${targetPath}`; // puna meta adresa

    const r = await fetch(url, {
      headers: {
        "X-RapidAPI-Key": RAPID_KEY,
        "X-RapidAPI-Host": RAPID_HOST,
      },
    });

    res.status(r.status);
    const ct = r.headers.get("content-type") || "application/json";
    res.setHeader("content-type", ct);

    if (ct.includes("application/json")) {
      const json = await r.json();
      res.json(json);
    } else {
      const text = await r.text();
      res.send(text);
    }
  } catch (err) {
    res.status(500).json({ error: "Proxy error", details: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`[OK] Proxy listening on http://localhost:${PORT}`);
});
