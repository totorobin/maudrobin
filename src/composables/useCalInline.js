// Intégration de l'embed inline Cal.com dans une page Vue (sans framework Cal.com).
//
// Le loader reprend la logique du snippet officiel Cal.com : les appels
// window.Cal(...) sont mis en file d'attente, puis exécutés une fois
// embed.js chargé. Le script n'est chargé qu'une seule fois.

const CAL_ORIGIN = 'https://app.cal.com'
const CAL_EMBED_SRC = `${CAL_ORIGIN}/embed/embed.js`
const BRAND_COLOR = '#183a63' // bleu du site (--maud-blue)

let initialized = false

function installLoader() {
  if (window.Cal) return

  window.Cal = function () {
    const cal = window.Cal
    cal.q = cal.q || []

    if (!cal.loaded) {
      const script = document.createElement('script')
      script.src = CAL_EMBED_SRC
      script.async = true
      document.head.appendChild(script)
      cal.loaded = true
    }

    cal.q.push(arguments)
  }
}

/**
 * Affiche le calendrier Cal.com dans `element`.
 * @param {HTMLElement} element - conteneur où l'embed est inséré
 * @param {string} calLink - "identifiant/slug-du-lien", ex. "maud-robin/seance-1h"
 */
export function mountCalInline(element, calLink) {
  installLoader()

  if (!initialized) {
    window.Cal('init', { origin: CAL_ORIGIN })
    initialized = true
  }

  window.Cal('inline', { elementOrSelector: element, calLink })
  window.Cal('ui', {
    styles: { branding: { brandColor: BRAND_COLOR } },
    hideEventTypeDetails: false,
    layout: 'month_view',
  })
}
