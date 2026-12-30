// Helpers de mesure de conversion côté client.
//
// GA4 (gtag) et le Pixel Meta (fbq) ne sont chargés qu'APRÈS consentement
// explicite (cf. GoogleAnalytics.tsx). Avant consentement, window.gtag / window.fbq
// n'existent pas → ces helpers sont des no-op silencieux, conformes CNIL.

/**
 * Déclenche un événement de conversion « Lead » sur les plateformes de mesure
 * déjà chargées : GA4 (generate_lead) + Meta Pixel (Lead).
 * À appeler après une soumission de formulaire réussie.
 */
export function trackLead(params?: { service?: string }): void {
  if (typeof window === "undefined") return;
  const service = params?.service || undefined;
  try {
    window.gtag?.("event", "generate_lead", {
      event_category: "contact",
      service,
    });
  } catch {
    /* mesure indisponible — ignoré */
  }
  try {
    window.fbq?.("track", "Lead", service ? { content_name: service } : undefined);
  } catch {
    /* mesure indisponible — ignoré */
  }
}
