const colors = {
  navy: "#06275f",
  ink: "#112b58",
  blue: "#1267e8",
  paleBlue: "#eaf3ff",
  cyan: "#00b9e8",
  muted: "#586d8d",
  line: "#dce8f7",
  paper: "#f3f8ff",
};

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character],
  );

const serviceLabels = {
  college: "College counselling",
  education_loan: "Education loan assistance",
  hostel_pg: "Hostel and PG assistance",
  room_rental: "Room rental assistance",
  general: "General enquiry",
};

const fieldLabels = {
  preferredCourse: "Preferred course",
  collegePreference: "College preference",
  preferredCollege: "Preferred college",
  preferredState: "Preferred state",
  preferredCity: "Preferred city",
  loanAmount: "Loan amount range",
  studyDestination: "Study destination",
  loanType: "Loan type",
  collateralPreference: "Collateral preference",
  loanTimeline: "Loan timeline",
  courseName: "Course name",
  collegeName: "College or university",
  collegeLocation: "College location",
  admissionStatus: "Admission status",
  courseDuration: "Course duration",
  locality: "Preferred locality",
  accommodationType: "Accommodation type",
  genderPreference: "Gender preference",
  monthlyBudget: "Monthly budget",
  roomSharing: "Room sharing preference",
  foodPreference: "Food preference",
  wifi: "Wi-Fi required",
  ac: "Air conditioning required",
  laundry: "Laundry required",
  attachedBathroom: "Attached bathroom preferred",
  moveInDate: "Preferred move-in date",
  stayDuration: "Duration of stay",
  rentBudget: "Monthly rent budget",
  propertyType: "Property type",
  furnishing: "Furnishing",
  occupants: "Number of occupants",
  amenities: "Preferred amenities",
  parking: "Parking required",
  rentalDuration: "Rental duration",
  topic: "Enquiry topic",
  preferredContactMethod: "Preferred contact method",
};

const hiddenDetailKeys = new Set([
  "fullName",
  "email",
  "contactNumber",
  "whatsappNumber",
  "sameWhatsapp",
  "preferredContactMethod",
  "message",
]);

export const serviceLabel = (serviceType) =>
  serviceLabels[serviceType] || String(serviceType || "General enquiry");

const fieldLabel = (key) =>
  fieldLabels[key] ||
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase());

const displayValue = (value) => {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map(displayValue).join(", ");
  if (value && typeof value === "object") return "";
  return String(value ?? "").trim();
};

export const enquiryDetails = (details = {}) =>
  Object.entries(details)
    .filter(([key]) => !hiddenDetailKeys.has(key))
    .map(([key, value]) => ({ label: fieldLabel(key), value: displayValue(value) }))
    .filter(({ value }) => value !== "" && value.toLowerCase() !== "false");

const productionWebsiteUrl = "https://unijio.in";
const localHosts = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);

export const resolveDashboardUrl = (publicUrl) => {
  const isDevelopment = process.env.NODE_ENV === "development";
  const fallbackUrl = isDevelopment
    ? "http://localhost:5173"
    : productionWebsiteUrl;
  let base;

  try {
    base = new URL(publicUrl || fallbackUrl);
  } catch {
    base = new URL(fallbackUrl);
  }

  if (!["http:", "https:"].includes(base.protocol)) base = new URL(fallbackUrl);
  if (!isDevelopment && localHosts.has(base.hostname))
    base = new URL(productionWebsiteUrl);
  return new URL("/admin", base).toString();
};

const detailRows = (details = []) =>
  details
    .map(
      ({ label, value }) =>
        `<tr><td style="padding:10px 12px;border-bottom:1px solid ${colors.line};color:${colors.muted};font-size:14px;line-height:1.5;vertical-align:top;width:42%;">${escapeHtml(label)}</td><td style="padding:10px 12px;border-bottom:1px solid ${colors.line};color:${colors.ink};font-size:14px;line-height:1.5;vertical-align:top;font-weight:600;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

export const detailTable = (details = []) =>
  details.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">${detailRows(details)}</table>`
    : `<p style="margin:0;color:${colors.muted};font-size:14px;line-height:1.6;">No additional preferences were provided.</p>`;

export const textDetails = (details = []) =>
  details.length
    ? details.map(({ label, value }) => `• ${label}: ${value}`).join("\n")
    : "No additional preferences were provided.";

export const renderEmailLayout = ({
  businessName = "Unijio",
  preheader = "",
  content,
  contactEmail = "",
  contactPhone = "",
}) => {
  const name = escapeHtml(businessName || "Unijio");
  const contacts = [contactEmail, contactPhone]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" &nbsp;·&nbsp; ");
  const footerContact = contacts
    ? `<p style="margin:12px 0 0;color:${colors.muted};font-size:12px;line-height:1.6;">${contacts}</p>`
    : "";

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <meta name="x-apple-disable-message-reformatting">
        <title>${name}</title>
      </head>
      <body style="margin:0;padding:0;background:${colors.paper};font-family:Arial,Helvetica,sans-serif;color:${colors.ink};-webkit-text-size-adjust:100%;">
        <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${colors.paper};">
          <tr>
            <td align="center" style="padding:32px 14px;">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;border:1px solid ${colors.line};border-radius:16px;overflow:hidden;background:#ffffff;">
                <tr>
                  <td style="padding:23px 30px;background:${colors.navy};border-bottom:4px solid ${colors.cyan};">
                    <div style="color:#ffffff;font-size:21px;font-weight:800;letter-spacing:1.2px;line-height:1.2;">${name.toUpperCase()}</div>
                    <div style="margin-top:5px;color:#cfe0f7;font-size:12px;letter-spacing:0.3px;">Dream. Learn. Grow.</div>
                  </td>
                </tr>
                <tr><td style="padding:32px 30px 30px;">${content}</td></tr>
                <tr>
                  <td style="padding:21px 30px;background:#f8fbff;border-top:1px solid ${colors.line};">
                    <p style="margin:0;color:${colors.ink};font-size:13px;font-weight:700;">${name}</p>
                    <p style="margin:5px 0 0;color:${colors.muted};font-size:12px;line-height:1.6;">Here to help you take the next step in your education journey.</p>
                    ${footerContact}
                    <p style="margin:14px 0 0;color:#8190a4;font-size:11px;line-height:1.5;">Dream. Learn. Grow.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>`;
};

export const heading = (eyebrow, title, description = "") => `
  <p style="margin:0 0 9px;color:${colors.blue};font-size:11px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;">${escapeHtml(eyebrow)}</p>
  <h1 style="margin:0;color:${colors.navy};font-size:27px;line-height:1.25;letter-spacing:-0.5px;">${escapeHtml(title)}</h1>
  ${description ? `<p style="margin:12px 0 0;color:${colors.muted};font-size:15px;line-height:1.7;">${escapeHtml(description)}</p>` : ""}`;

export const infoPanel = (label, value) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0;border:1px solid ${colors.line};border-radius:10px;background:${colors.paleBlue};"><tr><td style="padding:15px 17px;"><div style="color:${colors.muted};font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;">${escapeHtml(label)}</div><div style="margin-top:5px;color:${colors.navy};font-size:17px;font-weight:800;line-height:1.4;">${escapeHtml(value)}</div></td></tr></table>`;

export const sectionTitle = (title) =>
  `<h2 style="margin:23px 0 9px;color:${colors.navy};font-size:16px;line-height:1.4;">${escapeHtml(title)}</h2>`;

export const paragraph = (value) =>
  `<p style="margin:13px 0 0;color:${colors.muted};font-size:14px;line-height:1.7;">${escapeHtml(value)}</p>`;

export const actionButton = (label, url) =>
  url
    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 4px;"><tr><td align="center" style="border-radius:8px;background:${colors.blue};"><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 19px;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`
    : "";

export const plainContactDetails = (enquiry) =>
  [
    `Student: ${enquiry.studentName || ""}`,
    `Email: ${enquiry.email || ""}`,
    `Phone: ${enquiry.contactNumber || ""}`,
    `WhatsApp: ${enquiry.whatsappNumber || ""}`,
    enquiry.preferredContactMethod
      ? `Preferred contact method: ${enquiry.preferredContactMethod}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

export const htmlContactDetails = (enquiry) =>
  detailTable(
    [
      { label: "Student", value: enquiry.studentName },
      { label: "Email", value: enquiry.email },
      { label: "Phone", value: enquiry.contactNumber },
      { label: "WhatsApp", value: enquiry.whatsappNumber },
      enquiry.preferredContactMethod
        ? {
            label: "Preferred contact method",
            value: enquiry.preferredContactMethod,
          }
        : null,
    ].filter(({ value }) => value),
  );
