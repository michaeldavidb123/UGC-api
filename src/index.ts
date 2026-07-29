import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { supabase } from "./supabase";
import { setupSwagger } from "./swagger";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Setup Swagger UI at /api-docs
setupSwagger(app);

/**
 * @openapi
 * /health:
 *   get:
 *     summary: System Health Check
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: API Service Health Status
 *         content:
 *           application/json:
 *             example:
 *               status: "ok"
 *               service: "UGC Platform API"
 *               timestamp: "2026-07-28T15:00:00.000Z"
 */
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", service: "UGC Platform API", timestamp: new Date().toISOString() });
});

/**
 * @openapi
 * /api/test-supabase:
 *   get:
 *     summary: Test Supabase Database Connection
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Supabase connection successful
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Connected to Supabase successfully!"
 *               latencyMs: 120
 *               httpStatus: 200
 *               supabaseUrl: "https://stqqqrhqvleolhvzanvj.supabase.co"
 *       500:
 *         description: Connection error
 */
app.get("/api/test-supabase", async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    const { data, error, status } = await supabase
      .from("profiles")
      .select("count", { count: "exact", head: true });

    const latencyMs = Date.now() - startTime;

    if (error && status !== 404 && !error.message.includes("relation")) {
      return res.status(500).json({
        success: false,
        message: "Supabase connection error",
        error: error.message,
      });
    }

    return res.json({
      success: true,
      message: "Connected to Supabase successfully!",
      latencyMs,
      httpStatus: status,
      supabaseUrl: process.env.SUPABASE_URL,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      message: "Server error testing Supabase",
      error: err.message,
    });
  }
});

/**
 * @openapi
 * /api/campaigns:
 *   get:
 *     summary: Get List of Campaigns
 *     tags:
 *       - Campaigns
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of campaigns to fetch
 *     responses:
 *       200:
 *         description: Array of campaigns
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 campaigns:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Campaign'
 *   post:
 *     summary: Create New Campaign
 *     tags:
 *       - Campaigns
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - budget
 *             properties:
 *               title: { type: string, example: "Summer Activewear Promo" }
 *               description: { type: string, example: "30s fitness workout video" }
 *               budget: { type: number, example: 2500 }
 *               content_type: { type: string, enum: [video, photo, video_photo], example: "video" }
 *     responses:
 *       201:
 *         description: Campaign created successfully
 */
app.get("/api/campaigns", async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const { data, error } = await supabase.from("campaigns").select("*").limit(limit);
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json({ campaigns: data || [] });
});

app.post("/api/campaigns", async (req: Request, res: Response) => {
  const { title, description, budget, content_type } = req.body;
  if (!title || !description || !budget) {
    return res.status(400).json({ error: "title, description, and budget are required" });
  }
  const { data, error } = await supabase.from("campaigns").insert([
    { title, description, budget, content_type: content_type || "video" }
  ]).select();

  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.status(201).json({ campaign: data?.[0] });
});

/**
 * @openapi
 * /api/profiles:
 *   get:
 *     summary: Get All User Profiles
 *     tags:
 *       - Profiles
 *     responses:
 *       200:
 *         description: List of profiles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 profiles:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Profile'
 */
app.get("/api/profiles", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("profiles").select("*").limit(20);
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json({ profiles: data || [] });
});

/**
 * @openapi
 * /api/submissions:
 *   get:
 *     summary: Get UGC Content Submissions
 *     tags:
 *       - Submissions
 *     responses:
 *       200:
 *         description: List of content submissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 submissions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Submission'
 */
app.get("/api/submissions", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("submissions").select("*").limit(20);
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json({ submissions: data || [] });
});

app.listen(PORT, () => {
  console.log(`🚀 UGC API Server running on http://localhost:${PORT}`);
  console.log(`📚 Swagger UI documentation available at: http://localhost:${PORT}/api-docs`);
  console.log(`🔗 Supabase URL: ${process.env.SUPABASE_URL}`);
});
