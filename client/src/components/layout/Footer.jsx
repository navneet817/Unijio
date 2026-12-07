import {
  ArrowUpRight,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { getWhatsAppUrl } from "@unijio/contracts";
import { Link } from "react-router-dom";
import { services } from "../../data/services.js";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6";
const heading = "mb-2 text-sm font-bold text-white md:mb-3";
const navLink = `block py-3 text-sm text-[#aebdce] hover:text-white md:py-1.5 ${focus}`;
/* Bordered tap row on phones, plain text link on md and up */
const contactRow = `flex min-h-[48px] items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-3.5 py-3 text-sm font-medium text-white hover:border-white/40 md:min-h-0 md:border-0 md:bg-transparent md:px-0 md:py-1.5 md:font-normal md:text-[#aebdce] md:hover:text-white ${focus}`;
const contactIcon = "shrink-0 text-[#cbdcff]";
const socialIcons = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  x: FaXTwitter,
  youtube: FaYoutube,
};

export default function Footer() {
  const settings = usePublicSettings();
  const whatsappLink = getWhatsAppUrl(settings.whatsappNumber);
  const phoneNumber = String(settings.businessPhone || "").replace(/[^\d+]/g, "");
  const socials = Object.entries(settings.socialLinks || {});
  const name = settings.businessName || "Unijio";

  return (
    <footer className="bg-[#10233d] text-[#d9e2ed]">
      <div
        className={`${wrap} grid grid-cols-2 gap-x-6 gap-y-7 py-8 sm:py-10 md:grid-cols-[1.3fr_1.4fr_1fr_1fr] md:gap-x-9 md:py-12`}
      >
        {/* Brand */}
        <div className="order-1 col-span-2 md:order-none md:col-span-1">
          <Link to="/" className={`inline-flex items-center gap-3 ${focus}`}>
            <span className="grid size-10 place-items-center rounded-lg bg-white text-[#10233d]">
              <GraduationCap size={21} />
            </span>
            <span className="text-xl font-bold leading-none lowercase text-white">
              unijio
              <small className="mt-1 block text-xs font-normal normal-case text-[#aebdce]">
                Dream. Learn. Grow.
              </small>
            </span>
          </Link>
          <p className="mt-4 hidden max-w-[230px] text-[11px] leading-relaxed text-[#aebdce] md:block">
            Education planning and student accommodation support.
          </p>
        </div>

        {/* Contact: second on phones, second column on desktop */}
        <div className="order-2 col-span-2 md:order-none md:col-span-1">
          <h2 className={heading}>Contact</h2>
          <p className="mb-2 text-sm font-semibold text-white md:mb-1">{name}</p>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1 md:gap-0">
            {settings.businessPhone && (
              <a href={`tel:${phoneNumber}`} className={contactRow}>
                <Phone size={16} className={contactIcon} />
                <span className="min-w-0 break-words">{settings.businessPhone}</span>
              </a>
            )}
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className={contactRow}
              >
                <MessageCircle size={16} className={contactIcon} />
                WhatsApp
              </a>
            )}
            {settings.businessEmail && (
              <a
                href={`mailto:${settings.businessEmail}`}
                className={`${contactRow} sm:col-span-2 md:col-span-1`}
              >
                <Mail size={16} className={contactIcon} />
                <span className="min-w-0 break-all">{settings.businessEmail}</span>
              </a>
            )}
          </div>

          {settings.address && (
            <p className="mt-3 flex items-start gap-3 text-sm text-[#aebdce] md:mt-2">
              <MapPin size={16} className={`mt-0.5 ${contactIcon}`} />
              <span>{settings.address}</span>
            </p>
          )}

          {socials.length > 0 && (
  <nav
    className="mt-4 flex flex-wrap gap-3"
    aria-label="Social media"
  >
    {socials.map(([key, href]) => {
      const Icon = socialIcons[key.toLowerCase()];

      if (!Icon) return null;

      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={key}
          title={key}
          className={`grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-[#cbdcff] transition-all hover:border-white/40 hover:bg-white/10 hover:text-white ${focus}`}
        >
          <Icon size={17} />
        </a>
      );
    })}
  </nav>
)}
        </div>

        {/* Explore */}
        <div className="order-3 md:order-none">
          <h2 className={heading}>Explore</h2>
          <nav className="grid" aria-label="Explore">
            <Link to="/about" className={navLink}>About Unijio</Link>
            <Link to="/colleges" className={navLink}>Colleges</Link>
            <Link to="/faqs" className={navLink}>FAQs</Link>
            <Link to="/contact" className={navLink}>Contact</Link>
          </nav>
        </div>

        {/* Support services */}
        <div className="order-4 md:order-none">
          <h2 className={heading}>Services</h2>
          <nav className="grid" aria-label="Support services">
            {services.map((service) => (
              <Link key={service.id} to={service.to} className={navLink}>
                {service.title}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Legal bar */}
      <div className="border-t border-white/10">
        <div
          className={`${wrap} flex flex-col gap-2 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-xs text-[#aebdce] sm:flex-row sm:items-center sm:justify-between`}
        >
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link to="/privacy" className={`py-1.5 hover:text-white ${focus}`}>
              Privacy
            </Link>
            <Link to="/terms" className={`py-1.5 hover:text-white ${focus}`}>
              Terms
            </Link>
            <Link
              to="/admin"
              className={`inline-flex items-center gap-1 py-1.5 hover:text-white ${focus}`}
            >
              Staff sign in <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
