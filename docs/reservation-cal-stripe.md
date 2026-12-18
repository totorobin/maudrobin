# Réservation en ligne avec Cal.com et Stripe

Ce guide explique comment mettre en place la prise de rendez-vous sur le site (`/reservation`) avec un compte Cal.com gratuit et un compte Stripe pour les paiements.

Le site n'effectue ni le calcul des disponibilités ni le paiement. Tout est géré par Cal.com (calendrier, formulaire, e-mails) et Stripe (encaissement). La page Vue ne fait qu'afficher le calendrier Cal.com.

```
Visiteur → maudrobin.fr/reservation (page Vue)
         → calendrier Cal.com intégré (choix du créneau + formulaire)
         → paiement Stripe (si le lien est payant)
         → confirmation par e-mail + rendez-vous dans ton agenda
```

> Cal.com est disponible en plusieurs langues, dont le français. La page de réservation s'affiche dans la langue du navigateur du visiteur. Les noms de menus ci-dessous viennent de la documentation Cal.com, rédigée en anglais : ils peuvent différer de ton interface selon la langue de ton compte.

---

## Checklist rapide

- [ ] Compte Stripe créé et vérifié, compte bancaire renseigné
- [ ] Compte Cal.com créé (plan gratuit « Individuals »)
- [ ] Application Stripe installée et connectée dans Cal.com
- [ ] Disponibilités définies et agenda connecté
- [ ] Lien de réservation créé, paiement configuré
- [ ] Variable `VITE_CAL_LINK` renseignée, site reconstruit et déployé
- [ ] Tests effectués (réservation réelle à petit montant, remboursée)
- [ ] CGV et politique de confidentialité mises à jour

---

## Étape 1 : créer le compte Stripe

1. Créer un compte sur <https://dashboard.stripe.com/register>.
2. Renseigner les informations de l'activité dans les paramètres de l'entreprise : statut juridique, SIRET, adresse.
3. Ajouter le compte bancaire (IBAN) qui recevra les virements.
4. Vérifier l'identité du titulaire. Stripe demande généralement une pièce d'identité. Tant que la vérification n'est pas terminée, les paiements peuvent être limités ou retardés : contrôle l'état du compte dans le tableau de bord Stripe.
5. Frais : pas d'abonnement, mais des frais par transaction. Pour les cartes européennes, ils sont de l'ordre de 1,5 % + 0,25 € (à vérifier sur la grille Stripe France).

---

## Étape 2 : créer le compte Cal.com

1. Créer un compte sur <https://cal.com>. Le plan gratuit « Individuals » couvre un seul utilisateur, les réservations illimitées et les paiements Stripe.
2. Choisir l'identifiant (*username*). Il apparaît dans l'adresse `cal.com/<identifiant>` et sera la première partie de `VITE_CAL_LINK`.
3. Régler le fuseau horaire sur **Europe/Paris** dans les paramètres généraux.
4. Définir les **disponibilités** (*Availability*) : par exemple du lundi au vendredi, 9h-12h et 14h-18h.
5. Connecter ton agenda (Google Calendar, par exemple) depuis <https://cal.com/apps>. Cela évite les doubles réservations et ajoute les rendez-vous à ton agenda.
6. Vérifier que les e-mails de confirmation sont activés, pour toi et pour le client.

---

## Étape 3 : connecter Stripe à Cal.com

1. Ouvrir <https://cal.com/apps>, rechercher **Stripe** et l'installer.
2. Suivre l'assistant pour connecter le compte Stripe créé à l'étape 1.
3. Le compte Stripe connecté doit être celui qui reçoit l'argent, donc celui relié à ton compte bancaire.

---

## Étape 4 : créer le lien de réservation

Cal.com appelle chaque offre un **Link** (type d'événement).

1. Dans Cal.com, ouvrir **Links**, puis créer un nouveau lien.
2. Renseigner :
   - le **nom** de l'offre, par exemple « Séance d'équicoaching (1 h) » ;
   - la **durée**, par exemple 60 minutes ;
   - le **lieu** (visio, au centre, à domicile…).
3. Dans le formulaire, garder les questions utiles seulement (nom, e-mail, téléphone, message facultatif). Limiter les données demandées facilite la conformité RGPD.
4. Enregistrer. Le **slug** est la partie finale de l'adresse du lien.

Le lien complet est donc `identifiant/slug`. Exemple : `maud-robin/seance-1h`. C'est la valeur de `VITE_CAL_LINK`.

> Chaque offre est un lien distinct. La page du site n'affiche qu'un calendrier, celui défini par `VITE_CAL_LINK`. Voir la section « Plusieurs offres ».

---

## Étape 5 : activer le paiement sur le lien

Sur le lien, ouvrir l'onglet **Payments & Seats** :

1. Activer **Paid booking**.
2. Sous **Select a payment app**, choisir **Stripe**. Si Stripe n'apparaît pas, le sélectionner sous **Connect payment apps** et terminer la configuration.
3. Saisir le **Price** (prix) et la **Currency** (EUR).
4. Sous **Payment option**, choisir :
   - **Collect payment on booking** : le client paie au moment de la réservation. C'est l'option à retenir pour un paiement total ou un acompte.
   - **Charge no-show fee** : la carte est enregistrée et débitée seulement en cas d'absence ou d'annulation tardive. Ce n'est **pas** un acompte, mais une garantie.
   - **At location** : paiement sur place, sans paiement en ligne.
5. Régler **Refund policy** (*Always*, *Never* ou *If cancelled*) et le délai en jours. Aligne ces réglages sur tes CGV.
6. Facultatif : activer **Auto charge no-show fee for last minute cancellations** et définir le délai.
7. Cliquer sur **Save**.

---

## Étape 6 : l'acompte, quel modèle ?

Cal.com (plan gratuit) propose un **prix fixe par lien**. Il n'y a pas d'acompte partiel avec suivi automatique du solde. Trois choix possibles :

| Option | Comment la configurer | Avantages | Limites |
|---|---|---|---|
| **A. Paiement total** | Prix complet, *Collect payment on booking* | Simple, rien à suivre | Le client paie tout à l'avance |
| **B. Acompte par lien dédié** | Second lien « Séance – acompte » à 30 % du prix. La description indique que le solde se règle le jour de la séance. VITE_CAL_LINK pointe alors sur ce lien | Le client verse une partie seulement | Le solde n'est pas suivi dans Cal.com ; à régler manuellement |
| **C. Garantie d'annulation** | *Charge no-show fee* | Rien n'est payé à l'avance, les absences sont couvertes | Ce n'est pas un acompte |

Pour un vrai acompte avec suivi du solde et relances automatiques, il faut développer une solution sur mesure (API Stripe, webhooks, serveur). Ce n'est pas couvert par ce guide.

---

## Étape 7 : brancher le site

1. Renseigner la variable dans les fichiers d'environnement. Le lien Cal.com est public, il peut donc être versionné sans risque. **Ne jamais mettre de clé secrète Stripe dans une variable `VITE_`** : elles sont publiées dans le JavaScript du site.

   ```env
   VITE_CAL_LINK=identifiant/slug-du-lien
   ```

   - `.env.production` : utilisé par `npm run build`.
   - `.env.development` : utilisé par `npm run dev`. Ce fichier n'existe pas encore : le créer avec la même ligne.

   Le modèle est dans `.env.example`.

2. Tester en local :

   ```bash
   npm run dev
   ```

   Puis ouvrir <http://localhost:5173/reservation>.

3. Construire et déployer :

   ```bash
   npm run build
   ```

   Les variables `VITE_` sont intégrées au moment du build. Après toute modification de `VITE_CAL_LINK`, il faut **reconstruire et redéployer**.

Si `VITE_CAL_LINK` est vide, la page affiche un message de repli avec ton numéro de téléphone au lieu du calendrier.

---

## Étape 8 : tester avant d'ouvrir la réservation

- [ ] Le calendrier s'affiche sur `/reservation`, sur ordinateur et sur mobile.
- [ ] Avec un navigateur réglé en français, la page de réservation s'affiche en français.
- [ ] Le lien « Réserver » apparaît dans le menu, sur ordinateur et dans le menu mobile.
- [ ] Le bouton « Ouvrir la réservation dans un nouvel onglet » fonctionne.
- [ ] Une réservation réelle à petit montant (par exemple 1 €) va jusqu'au bout : e-mail de confirmation, paiement, rendez-vous dans ton agenda.
- [ ] Le montant test est remboursé depuis le tableau de bord Stripe.
- [ ] Le virement Stripe est bien prévu vers ton compte bancaire.

Cal.com ne documente pas de mode test pour Stripe dans les sources consultées. Pour tester, utilise donc une réservation réelle à petit montant, puis rembourse-la.

---

## Étape 9 : textes légaux à mettre à jour

- **CGV** (`/cgv`) : paiement en ligne, paiement total ou acompte selon ton choix, politique d'annulation et de remboursement, délais.
- **Politique de confidentialité** (`/politique-de-confidentialite`) : mentionner Cal.com (réservations, données de contact) et Stripe (paiements). Préciser la finalité, la durée de conservation et les droits RGPD. Vérifier aussi où Cal.com héberge les données, car c'est une entreprise américaine.

---

## Plusieurs offres

Chaque offre est un lien Cal.com distinct, donc un calendrier distinct. La page `/reservation` n'affiche qu'un seul calendrier. Pour plusieurs offres, il faut soit une page ou un bouton par offre, avec un `calLink` différent pour chacun (le composant `BookingView.vue` peut être dupliqué), soit une page qui lit plusieurs liens.

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Message « pas encore disponible » | `VITE_CAL_LINK` vide, ou site non reconstruit | Renseigner la variable, puis `npm run build` et redéployer |
| Calendrier vide, aucun créneau | Pas de disponibilités, ou agenda connecté bloquant | Vérifier les disponibilités et l'agenda dans Cal.com |
| Cadre vide ou erreur dans la console | Lien mal écrit, script bloqué (bloqueur de publicités, politique de sécurité du site) | Ouvrir le lien direct `cal.com/identifiant/slug`. Tester sans bloqueur. Ouvrir la console du navigateur (F12) |
| Aucune demande de paiement | *Paid booking* désactivé, ou Stripe non connecté | Revoir l'onglet *Payments & Seats* et la connexion Stripe |
| Modification non visible | Build ou serveur de dev non relancé | Relancer `npm run dev` ou `npm run build` |

---

## Points à vérifier (non confirmés par la documentation consultée)

- Comportement de Cal.com quand le compte Stripe n'est pas encore vérifié.
- Présence d'un mode test Stripe dans Cal.com.
- Acompte partiel natif : non documenté, un prix fixe par lien.
- Snippet d'embed : le composant suit la logique du loader Cal.com, mais la documentation officielle n'a pas pu être lue en entier. Le lien d'embed est `identifiant/slug`. Les options `origin` (`https://app.cal.com`) et `layout: 'month_view'` sont à confirmer. Si le calendrier ne s'affiche pas, copier le snippet « inline embed » depuis Cal.com et le comparer à `src/composables/useCalInline.js`.
- Langue des e-mails de confirmation et du tableau de bord Cal.com : non vérifiée.
- Cal Pay, l'alternative à Stripe proposée par Cal.com, n'est pas détaillée ici.

---

## Fichiers du projet concernés

| Fichier | Rôle |
|---|---|
| `src/views/BookingView.vue` | Page `/reservation` |
| `src/composables/useCalInline.js` | Chargement et affichage de l'embed Cal.com |
| `src/router/index.js` | Route `/reservation` |
| `src/components/AppHeader.vue` | Lien « Réserver » dans le menu |
| `.env.example` | Modèle de la variable `VITE_CAL_LINK` |
