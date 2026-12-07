import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { getWhatsAppUrl } from "@unijio/contracts";
import PageHero from "../../components/common/PageHero.jsx";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";
import { faqs } from "../../data/faqs.js";

export default function ContactPage() {
  const settings = usePublicSettings();
  const { openEnquiry } = useEnquiryModal();
  const whatsappLink = getWhatsAppUrl(settings.whatsappNumber);
  const hasContact =
    settings.businessEmail ||
    settings.businessPhone ||
    settings.address ||
    whatsappLink;

  return (
    <>
      <PageHero
        eyebrow="Contact Unijio"
        title="Contact the Unijio team."
        text="For help with courses, admissions, education funding or accommodation, send an enquiry."
      />
      <section className="section section--contact-details">
        <div className="container contact-layout">
          <div className="contact-info-panel">
            <p className="eyebrow">Contact information</p>
            <h2>Speak with our team.</h2>
            <p>
              Use the details below or submit an enquiry with your contact
              preferences.
            </p>
            <div className="contact-card contact-card--details">
              <strong>{settings.businessName || "Unijio"}</strong>
              {settings.businessEmail && (
                <a href={"mailto:" + settings.businessEmail}>
                  <Mail size={16} />
                  {settings.businessEmail}
                </a>
              )}
              {settings.businessPhone && (
                <a href={"tel:" + settings.businessPhone}>
                  <Phone size={16} />
                  {settings.businessPhone}
                </a>
              )}
              {settings.address && (
                <p>
                  <MapPin size={16} />
                  {settings.address}
                </p>
              )}
              {whatsappLink && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="button button--outline"
                >
                  <MessageCircle size={16} /> Message on WhatsApp
                  <ArrowUpRight size={14} />
                </a>
              )}
              {!hasContact && (
                <p className="contact-card__note">
                  Direct contact details are not currently published. Send an
                  enquiry to request a follow-up.
                </p>
              )}
            </div>
          </div>
          <div className="contact-card contact-card--message">
            <div className="contact-card__message-heading">
              <Send size={23} />
              <div>
                <strong>How can we help?</strong>
                <p>Share your name, contact number, and preferred course.</p>
              </div>
            </div>
            <button
              type="button"
              className="button button--primary"
              onClick={() => openEnquiry({ serviceType: "general" })}
            >
              Send an enquiry <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </section>
      <section className="section section--faq-preview">
        <div className="container faq-preview">
          <div>
            <p className="eyebrow">FAQs</p>
            <h2>Common questions.</h2>
            <p>
              Quick answers about college guidance, funding, accommodation and
              the enquiry process.
            </p>
          </div>
          <div className="faq-preview__items">
            {faqs.map(([category, question, answer]) => (
              <details key={question}>
                <summary>
                  <span>
                    <small>{category}</small>
                    {question}
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
