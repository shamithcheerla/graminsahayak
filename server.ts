import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load .env from the same directory as this file
dotenv.config({ path: path.join(__dirname, ".env") });

const DB_FILE = path.join(__dirname, "db.json");

// Initial data structure
const INITIAL_DATA = {
  schemes: [
    {
      id: "1",
      name: "Pradhan Mantri Awas Yojana (PMAY)",
      category: "Government",
      description: "A social welfare program to provide housing for the rural and urban poor. It offers financial assistance to build new houses or improve existing ones.",
      eligibility: "Families with no pucca house, low-income groups, and economically weaker sections.",
      documents: ["Aadhar Card", "Income Certificate", "Address Proof", "Bank Account Details"],
      deadline: "2026-12-31",
      lastUpdated: new Date().toISOString(),
      status: "Active",
      viewCount: 1240,
      minAge: 18,
      maxAge: 70,
      targetAudience: ["General", "Low Income"]
    },
    {
      id: "2",
      name: "National Scholarship Portal (NSP)",
      category: "Education",
      description: "A one-stop solution for various scholarship schemes provided by Central and State governments to students from Class 1 to PhD.",
      eligibility: "Students from minority communities, SC/ST categories, and low-income families with good academic records.",
      documents: ["Student ID", "Previous Year Marksheet", "Caste Certificate", "Income Certificate"],
      deadline: "2026-08-15",
      lastUpdated: new Date().toISOString(),
      status: "Closing Soon",
      viewCount: 850,
      minAge: 6,
      maxAge: 35,
      targetAudience: ["Student"]
    },
    {
      id: "3",
      name: "Ayushman Bharat (PM-JAY)",
      category: "Healthcare",
      description: "The world's largest health insurance scheme, providing a cover of up to 5 lakh rupees per family per year for secondary and tertiary care hospitalization.",
      eligibility: "Poor and vulnerable families identified based on the SECC database.",
      documents: ["Ration Card", "Aadhar Card", "Ayushman Card (if available)"],
      deadline: "2028-03-31",
      lastUpdated: new Date().toISOString(),
      status: "Active",
      viewCount: 2100,
      minAge: 0,
      maxAge: 100,
      targetAudience: ["General", "Family"]
    },
    {
      id: "4",
      name: "PM-Kisan Samman Nidhi",
      category: "Government",
      description: "An initiative by the government to provide income support to all landholding farmers' families to help them meet their farm related expenses.",
      eligibility: "Small and marginal farmers with land ownership up to 2 hectares.",
      documents: ["Land Records", "Bank Passbook", "Aadhar Card"],
      deadline: "2027-04-01",
      lastUpdated: new Date().toISOString(),
      status: "Updated",
      viewCount: 1560,
      minAge: 18,
      maxAge: 80,
      targetAudience: ["Farmer"]
    },
    {
      id: "5",
      name: "Digital India Internship Scheme",
      category: "Skill Development",
      description: "An opportunity for students to work on various projects under the Ministry of Electronics and Information Technology.",
      eligibility: "Indian students pursuing B.E/B.Tech, M.E/M.Tech, M.Sc(Electronics), MCA.",
      documents: ["College ID", "Recommendation Letter", "Marksheets"],
      deadline: "2026-05-30",
      lastUpdated: new Date().toISOString(),
      status: "Active",
      viewCount: 420,
      minAge: 18,
      maxAge: 25,
      targetAudience: ["Student", "Youth"]
    },
    {
      id: "6",
      name: "Sukanya Samriddhi Yojana",
      category: "Government",
      description: "A small deposit scheme for the girl child launched as a part of the 'Beti Bachao Beti Padhao' campaign.",
      eligibility: "Parents or legal guardians of a girl child below the age of 10 years.",
      documents: ["Birth Certificate of Girl Child", "Identity Proof of Parent", "Address Proof"],
      deadline: "2035-12-31",
      lastUpdated: new Date().toISOString(),
      status: "Active",
      viewCount: 980,
      minAge: 0,
      maxAge: 10,
      targetAudience: ["Girl Child", "Family"]
    },
    {
      id: "7",
      name: "Atal Pension Yojana",
      category: "Government",
      description: "A pension scheme for citizens in the unorganized sector, providing a guaranteed minimum pension of Rs. 1,000 to Rs. 5,000 per month.",
      eligibility: "Any citizen of India between 18 and 40 years of age having a savings bank account.",
      documents: ["Aadhar Card", "Bank Account Details", "Mobile Number"],
      deadline: "2029-12-31",
      lastUpdated: new Date().toISOString(),
      status: "Active",
      viewCount: 750,
      minAge: 18,
      maxAge: 40,
      targetAudience: ["General", "Unorganized Sector"]
    }
  ],
  events: [
    { type: 'view', schemeId: '1', region: 'Uttar Pradesh', category: 'Government', timestamp: Date.now() - 3600000 },
    { type: 'view', schemeId: '3', region: 'Bihar', category: 'Healthcare', timestamp: Date.now() - 7200000 },
    { type: 'intent', schemeId: '2', region: 'Maharashtra', category: 'Education', timestamp: Date.now() - 10800000 },
    { type: 'view', schemeId: '4', region: 'Punjab', category: 'Government', timestamp: Date.now() - 14400000 },
    { type: 'intent', schemeId: '3', region: 'Bihar', category: 'Healthcare', timestamp: Date.now() - 18000000 }
  ]
};

// Database helper
const getDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
};

const saveDb = (data: any) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Confirm env key loaded
  const apiKeyLoaded = !!process.env.NVIDIA_API_KEY;
  console.log(`[ENV] NVIDIA_API_KEY loaded: ${apiKeyLoaded}`);

  app.use(cors());
  app.use(express.json());

  // --- API ROUTES ---

  // 1. Get all schemes
  app.get("/api/schemes", (req, res) => {
    const db = getDb();
    res.json(db.schemes);
  });

  // 2. Mock Government API (External Simulator)
  app.get("/api/gov-external-api", (req, res) => {
    // Simulates what the real government API would return
    res.json([
      {
        id: "1",
        name: "Pradhan Mantri Awas Yojana (PMAY)",
        category: "Government",
        description: "A social welfare program to provide housing for the rural and urban poor. UPDATED: Now includes urban renewal grants.",
        eligibility: "Families with no pucca house, low-income groups, and now small artisans.",
        documents: ["Aadhar Card", "Income Certificate", "Artisan ID"],
        deadline: "2027-03-31",
        status: "Updated",
        minAge: 18,
        maxAge: 70,
        targetAudience: ["General", "Low Income", "Artisans"]
      },
      {
        id: "5",
        name: "New Rural Digital Literacy Mission",
        category: "Skill Development",
        description: "A new scheme to provide digital skills to rural youth.",
        eligibility: "Rural youth aged 18-35.",
        documents: ["Aadhar Card", "School Leaving Certificate"],
        deadline: "2026-12-31",
        status: "Active",
        minAge: 18,
        maxAge: 35,
        targetAudience: ["Youth", "Student"]
      }
    ]);
  });

  // 3. Sync Service (Triggered by backend or manual)
  app.post("/api/schemes/sync", async (req, res) => {
    try {
      // In a real app, this would be a fetch to a real .gov.in domain
      const db = getDb();
      const response = await fetch(`http://localhost:${PORT}/api/gov-external-api`);
      const externalSchemes = await response.json();

      let updatedCount = 0;
      let addedCount = 0;

      externalSchemes.forEach((ext: any) => {
        const index = db.schemes.findIndex((s: any) => s.id === ext.id);
        if (index !== -1) {
          // Update existing
          db.schemes[index] = {
            ...db.schemes[index],
            ...ext,
            lastUpdated: new Date().toISOString()
          };
          updatedCount++;
        } else {
          // Add new
          db.schemes.push({
            ...ext,
            viewCount: 0,
            lastUpdated: new Date().toISOString()
          });
          addedCount++;
        }
      });

      saveDb(db);
      res.json({ success: true, updatedCount, addedCount });
    } catch (error) {
      res.status(500).json({ error: "Sync failed" });
    }
  });

  // 4. Analytics Tracking
  app.post("/api/analytics/track", (req, res) => {
    const { type, schemeId, region, category } = req.body;
    const db = getDb();

    const event = {
      type,
      schemeId,
      region: region || "Unknown",
      category: category || "General",
      timestamp: Date.now()
    };

    db.events.push(event);

    // Update view count if it's a view event
    if (type === 'view') {
      const scheme = db.schemes.find((s: any) => s.id === schemeId);
      if (scheme) scheme.viewCount = (scheme.viewCount || 0) + 1;
    }

    saveDb(db);
    res.json({ success: true });
  });

  // 5. Admin Metrics
  app.get("/api/analytics/metrics", (req, res) => {
    const db = getDb();
    const events = db.events;

    const metrics = {
      totalViews: events.filter((e: any) => e.type === 'view').length,
      applicationIntent: events.filter((e: any) => e.type === 'intent').length,
      mostViewedSchemes: db.schemes
        .sort((a: any, b: any) => (b.viewCount || 0) - (a.viewCount || 0))
        .slice(0, 5)
        .map((s: any) => ({ name: s.name, views: s.viewCount || 0 })),
      regionInterest: Object.entries(
        events.reduce((acc: any, e: any) => {
          acc[e.region] = (acc[e.region] || 0) + 1;
          return acc;
        }, {})
      ).map(([region, count]) => ({ region, count })),
      categoryDemand: Object.entries(
        events.reduce((acc: any, e: any) => {
          acc[e.category] = (acc[e.category] || 0) + 1;
          return acc;
        }, {})
      ).map(([category, count]) => ({ category, count }))
    };

    res.json(metrics);
  });

  // 6. NVIDIA AI Chat Route
  app.post("/api/chat", async (req, res) => {
    const { messages, systemInstruction } = req.body;

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey || apiKey === 'your_nvidia_api_key_here') {
      res.status(500).json({ error: "NVIDIA_API_KEY is not configured in .env" });
      return;
    }

    const nvidiaMessages = [];
    if (systemInstruction) {
      nvidiaMessages.push({ role: "system", content: systemInstruction });
    }
    nvidiaMessages.push(...messages);

    const payload = {
      model: "qwen/qwen3.5-397b-a17b",
      messages: nvidiaMessages,
      max_tokens: 16384,
      temperature: 0.60,
      top_p: 0.95,
      top_k: 20,
      presence_penalty: 0,
      repetition_penalty: 1,
      stream: true,
      chat_template_kwargs: { enable_thinking: true },
    };

    try {
      const nvidiaRes = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Accept": "text/event-stream",
        },
        body: JSON.stringify(payload),
      });

      if (!nvidiaRes.ok) {
        const errText = await nvidiaRes.text();
        res.status(nvidiaRes.status).json({ error: `NVIDIA API error: ${errText}` });
        return;
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const reader = nvidiaRes.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data:")) continue;
          const dataStr = trimmed.slice(5).trim();
          if (dataStr === "[DONE]") {
            res.write("data: [DONE]\n\n");
            continue;
          }
          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta !== undefined && delta !== null) {
              res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
            }
          } catch (_) {
            // skip unparseable lines
          }
        }
      }
      res.end();
    } catch (error: any) {
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || "Internal server error" });
      } else {
        res.end();
      }
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
