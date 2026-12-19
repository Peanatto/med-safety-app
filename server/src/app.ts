import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import { DrugSearchResponseSchema } from "@med-safety/shared";

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Smoke-test route
app.get("/api/health", (_req: Request, res: Response) => {
  // Quick verification that the shared workspace schema works at runtime
  const schemaCheck = DrugSearchResponseSchema.safeParse({
    query: "health-check",
    total: 0,
    results: [],
  });

  res.status(200).json({
    status: "ok",
    sharedSchemasReady: schemaCheck.success,
    timestamp: new Date().toISOString(),
  });
});