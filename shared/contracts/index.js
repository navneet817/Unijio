import { z } from "zod";

const indianNationalMobilePattern = /^[6-9][0-9]{9}$/;

export const normalizeWhatsAppNumber = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  let nationalNumber = digits;

  if (digits.startsWith("0091") && digits.length === 14)
    nationalNumber = digits.slice(4);
  else if (digits.startsWith("91") && digits.length === 12)
    nationalNumber = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11)
    nationalNumber = digits.slice(1);

  return indianNationalMobilePattern.test(nationalNumber)
    ? `91${nationalNumber}`
    : "";
};

export const isValidWhatsAppNumber = (value) =>
  !String(value ?? "").trim() || Boolean(normalizeWhatsAppNumber(value));

export const getWhatsAppUrl = (value) => {
  const number = normalizeWhatsAppNumber(value);
  return number ? `https://wa.me/${number}` : "";
};

const indianMobile = z
  .string()
  .trim()
  .regex(
    /^(?:(?:\+|00)91[ -]?)?[6-9][0-9]{9}$/,
    "Enter an Indian mobile number, with optional +91.",
  );
const requiredText = (max) =>
  z
    .string()
    .trim()
    .min(1, "This field is required.")
    .max(max, "This field is too long.");

const enquiryContact = {
  fullName: z.string().trim().min(2).max(100),
  contactNumber: indianMobile,
};
const courseEnquiry = (serviceType) =>
  z.object({
    serviceType: z.literal(serviceType),
    ...enquiryContact,
    preferredCourse: requiredText(100),
  });

export const enquirySchema = z.discriminatedUnion("serviceType", [
  courseEnquiry("college"),
  courseEnquiry("education_loan"),
  courseEnquiry("general"),
  z.object({
    serviceType: z.literal("hostel_pg"),
    ...enquiryContact,
    preferredCity: requiredText(80),
    monthlyBudget: z.enum([
      "Below Rs 5,000",
      "Rs 5,000-10,000",
      "Rs 10,000-20,000",
      "Above Rs 20,000",
    ]),
  }),
  z.object({
    serviceType: z.literal("room_rental"),
    ...enquiryContact,
    preferredCity: requiredText(80),
    rentBudget: z.enum([
      "Below Rs 10,000",
      "Rs 10,000-20,000",
      "Rs 20,000-35,000",
      "Above Rs 35,000",
    ]),
  }),
]);

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});
export const statusSchema = z.object({
  status: z.enum(["new", "pending", "contacted", "resolved"]),
});
export const assignSchema = z.object({ counsellorId: z.string().trim() });
export const noteSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});
export const followUpSchema = z.object({
  followUpAt: z.string().datetime().nullable(),
});
export const staffSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email(),
  role: z.enum(["admin", "counsellor"]).default("counsellor"),
});
