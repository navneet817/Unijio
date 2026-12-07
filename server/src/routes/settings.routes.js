import { Router } from "express";
import { z } from "zod";
import { isValidWhatsAppNumber } from "@unijio/contracts";
import { WebsiteSettings } from "../models.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { nextError } from "../utils/errors.js";
const router = Router();

router.get("/api/settings", async (_req, res) => {
  const settings = await WebsiteSettings.findOne().select(
    "businessName businessEmail businessPhone whatsappNumber address socialLinks",
  );
  res.json(settings || { businessName: "Unijio" });
});

router.patch(
  "/api/settings",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    try {
      const input = z
        .object({
          businessName: z.string().max(120).optional(),
          businessEmail: z.string().email().optional().or(z.literal("")),
          businessPhone: z.string().max(30).optional(),
          whatsappNumber: z
            .string()
            .trim()
            .max(30)
            .optional()
            .refine(isValidWhatsAppNumber, {
              message: "Enter a valid 10-digit Indian WhatsApp number, optionally with +91.",
            }),
          address: z.string().max(500).optional(),
          socialLinks: z.record(z.string().url()).optional(),
        })
        .parse(req.body);
      const settings = await WebsiteSettings.findOneAndUpdate(
        {},
        { $set: input },
        { upsert: true, new: true, runValidators: true },
      );
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ message: "Invalid profile." });
      nextError(res, error);
    }
  },
);

export default router;
