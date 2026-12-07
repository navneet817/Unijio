import { Mail, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { getWhatsAppUrl } from "@unijio/contracts";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";

export default function FloatingContactActions() {
  const settings = usePublicSettings();
  const whatsappUrl = getWhatsAppUrl(settings.whatsappNumber);
  const phoneNumber = String(settings.businessPhone || "").replace(/[^\d+]/g, "");
  const email = String(settings.businessEmail || "").trim();
  const actions = [
    {
      label: "WhatsApp",
      href: whatsappUrl,
      icon: FaWhatsapp,
      className: "floating-contact-actions__link--whatsapp",
      newTab: true,
    },
    {
      label: "Call",
      href: phoneNumber ? `tel:${phoneNumber}` : "",
      icon: Phone,
      className: "floating-contact-actions__link--call",
    },
    {
      label: "Email",
      href: email ? `mailto:${email}` : "",
      icon: Mail,
      className: "floating-contact-actions__link--email",
    },
  ].filter((action) => action.href);

  if (!actions.length) return null;

  return (
    <nav className="floating-contact-actions" aria-label="Contact Unijio">
      {actions.map(({ label, href, icon: Icon, className, newTab }) => (
        <a
          key={label}
          href={href}
          className={`floating-contact-actions__link ${className}`}
          aria-label={label === "Call" ? "Call Unijio" : `${label} Unijio`}
          title={label}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
        >
          <Icon size={25} strokeWidth={2} aria-hidden="true" />
          <span className="floating-contact-actions__tooltip" aria-hidden="true">
            {label}
          </span>
        </a>
      ))}
    </nav>
  );
}
