<template>
  <main class="maud-wrapper booking-page">
    <header class="maud-section-header">
      <h1 class="maud-title-xl">Réserver une séance</h1>
      <p class="maud-subtitle">
        Choisissez le créneau qui vous convient dans le calendrier ci-dessous.
      </p>
    </header>

    <div class="maud-narrow">
      <p class="maud-intro">
        Vous recevrez une confirmation par e-mail dès la réservation.
        Les conditions d'annulation et de paiement sont précisées dans les
        <RouterLink to="/cgv">CGV</RouterLink>.
      </p>

      <div v-if="!calLink" class="maud-card-blue booking-notice">
        <p>
          La réservation en ligne n'est pas encore disponible.
          Vous pouvez me joindre au
          <a href="tel:+33650641887">06 50 64 18 87</a>
          pour convenir d'un rendez-vous.
        </p>
      </div>

      <template v-else>
        <div class="maud-card booking-card">
          <div
            ref="calContainer"
            class="cal-embed"
            role="region"
            aria-label="Calendrier de réservation"
          />
        </div>

        <p class="maud-caption booking-fallback">
          Le calendrier ne s'affiche pas ?
          <a :href="calUrl" target="_blank" rel="noopener noreferrer">
            Ouvrir la réservation dans un nouvel onglet
          </a>.
        </p>
      </template>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { mountCalInline } from '../composables/useCalInline.js'
import { useSeo } from '../composables/useSeo.js'

// Lien Cal.com : "identifiant/slug-du-lien" (ex. "maud-robin/seance-1h").
// Défini dans .env.production (VITE_CAL_LINK). Voir docs/reservation-cal-stripe.md.
// Accepte aussi une URL complète collée par erreur.
const calLink = (import.meta.env.VITE_CAL_LINK || '')
  .trim()
  .replace(/^https?:\/\/(www\.)?cal\.com\//, '')
  .replace(/^\/+|\/+$/g, '')

const calUrl = `https://cal.com/${calLink}`
const calContainer = ref(null)

useSeo({
  title: 'Réserver une séance',
  description: 'Réservez en ligne une séance d\'accompagnement ou d\'équicoaching avec Maud Robin en Bretagne.',
  path: '/reservation',
})

onMounted(() => {
  if (calLink && calContainer.value) {
    mountCalInline(calContainer.value, calLink)
  }
})
</script>

<style scoped>
.booking-page {
  min-height: 100vh;
}

.booking-card {
  padding: 12px;
}

.cal-embed {
  width: 100%;
  min-height: 600px;
}

.booking-notice {
  padding: 20px 24px;
}

.booking-notice p {
  margin: 0;
}

.booking-fallback {
  text-align: center;
  margin-top: 16px;
}

.booking-fallback a,
.booking-notice a {
  color: #183a63;
}
</style>
