import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "UGC Platform REST API",
      version: "1.0.0",
      description: "Complete REST API for UGC Studio Platform — connected to Supabase PostgreSQL.",
      contact: {
        name: "API Support",
        email: "support@ugcstudio.com",
      },
    },
    servers: [
      {
        url: "http://localhost:4000",
        description: "Local Development Server",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Supabase User Auth Bearer Token",
        },
      },
      schemas: {
        Profile: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            full_name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["admin", "user"] },
            user_type: { type: "string", enum: ["creator", "normal"] },
            bio: { type: "string" },
            avatar_url: { type: "string" },
            niches: { type: "array", items: { type: "string" } },
            created_at: { type: "string", format: "date-time" },
          },
        },
        Campaign: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            owner_id: { type: "string", format: "uuid" },
            title: { type: "string" },
            description: { type: "string" },
            content_type: { type: "string", enum: ["video", "photo", "video_photo"] },
            budget: { type: "number" },
            pay_per_creator: { type: "number" },
            status: { type: "string", enum: ["draft", "active", "reviewing", "completed"] },
            created_at: { type: "string", format: "date-time" },
          },
        },
        Submission: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            campaign_id: { type: "string", format: "uuid" },
            creator_id: { type: "string", format: "uuid" },
            content_url: { type: "string" },
            status: { type: "string", enum: ["pending", "approved", "rejected", "revision_requested"] },
            feedback: { type: "string" },
            amount: { type: "number" },
            created_at: { type: "string", format: "date-time" },
          },
        },
      },
    },
  },
  apis: ["./src/index.ts", "./dist/index.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "UGC Platform API Documentation",
  }));

  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
}
