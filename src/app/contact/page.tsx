"use client";

import { useState, type FormEvent } from "react";
import { Phone, Mail, MapPin, Send, Loader2 } from "lucide-react";
import { useFormToken } from "@/lib/use-form-token";
import { trackLead } from "@/lib/tracking";

const SERVICES = [
  "Création site web",
  "Plateforme événementielle / billetterie",
  "SEO technique",
  "Automatisation & API",
  "WhatsApp Business",
  "Marketing digital",
  "Tracking & Conformité RGPD",
  "Sécurité web",
  "Audit gratuit",
  "Autre",
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const ensureToken = useFormToken();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = e.currentTarget;
    const formToken = await ensureToken();
    const data = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      service: (form.elements.namedItem("service") as HTMLSelectElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
      // Honeypot anti-bot : doit rester vide (invisible pour l'humain).
      company: (form.elements.namedItem("company") as HTMLInputElement)?.value ?? "",
      formToken,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Erreur serveur");
      setSent(true);
      // Conversion : remonte le Lead dans GA4 + Meta Pixel (si consentement).
      trackLead({ service: data.service });
    } catch {
      setError("Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="bg-gradient-to-b from-white to-surface px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[3px] text-primary">
            Contact
          </p>
          <h1 className="mt-4 max-w-2xl font-sans text-4xl font-extrabold leading-tight text-dark sm:text-5xl">
            Parlons de votre projet.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Audit gratuit sous 48h. Sans engagement.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_400px]">
          {/* Form */}
          <div>
            {sent ? (
              <div className="rounded-2xl border border-green/20 bg-green/5 p-12 text-center">
                <span className="text-6xl">&#10003;</span>
                <h2 className="mt-4 font-sans text-2xl font-extrabold text-dark">
                  Message envoyé !
                </h2>
                <p className="mt-2 text-muted">
                  On vous répond sous 48h. Merci pour votre confiance.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Honeypot anti-bot : masqué et exclu de la navigation clavier. */}
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute left-[-9999px] h-0 w-0 opacity-0"
                />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-dark">
                      Nom complet
                    </label>
                    <input
                      required
                      name="name"
                      type="text"
                      className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                      placeholder="Votre nom"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-dark">
                      Email
                    </label>
                    <input
                      required
                      name="email"
                      type="email"
                      className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                      placeholder="votre@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Téléphone (optionnel)
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                    placeholder="+33 7 ..."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Service souhaité
                  </label>
                  <select name="service" className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-dark outline-none transition-colors focus:border-primary">
                    <option value="">Sélectionnez un service</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark">
                    Décrivez votre projet
                  </label>
                  <textarea
                    required
                    name="message"
                    rows={5}
                    className="w-full resize-none rounded-xl border border-border bg-white px-4 py-3 text-sm text-dark outline-none transition-colors focus:border-primary"
                    placeholder="Parlez-nous de votre projet, vos objectifs, votre budget approximatif..."
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-secondary px-10 py-4 text-base font-bold text-white transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  {loading ? "Envoi..." : "Envoyer"}
                </button>
              </form>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-white p-8">
              <h3 className="font-sans text-lg font-bold text-dark">Coordonnées</h3>
              <div className="mt-6 space-y-4">
                <a
                  href="mailto:hello@my-dtm.fr"
                  className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-primary"
                >
                  <Mail size={18} className="text-primary" />
                  hello@my-dtm.fr
                </a>
                <a
                  href="tel:+33782801852"
                  className="flex items-center gap-3 text-sm text-muted transition-colors hover:text-primary"
                >
                  <Phone size={18} className="text-primary" />
                  +33 7 82 80 18 52
                </a>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <MapPin size={18} className="text-primary" />
                  Paris, France
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-8">
              <h3 className="font-sans text-lg font-bold text-dark">Réponse rapide</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Pour une reponse immediate, contactez-nous directement sur WhatsApp.
              </p>
              <a
                href="https://wa.me/33782801852?text=(My%20DTM)%20Bonjour%2C%20je%20souhaite%20un%20audit%20gratuit%20pour%20mon%20projet%20digital."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                WhatsApp
              </a>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-primary to-secondary p-8 text-white">
              <h3 className="font-sans text-lg font-bold">Audit gratuit</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                On analyse votre site, votre SEO et vos outils actuels. Rapport complet sous 48h, sans engagement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
