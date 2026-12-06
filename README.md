# NAIGRASE : Naître, Grandir et Servir Ensemble

Site vitrine one-page + interface d'administration + réservations avec ticket QR code.

**Stack :** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Vercel · `qrcode`

## Démarrage rapide

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase
npm run dev                  # http://localhost:3000
```

> Sans variables Supabase, la vitrine s'affiche avec des **données de démonstration** (et la réservation génère un ticket de démo). L'admin nécessite Supabase.

## Mise en place de Supabase

1. Créer un projet sur https://supabase.com.
2. **SQL Editor** : coller et exécuter `supabase/migrations/0001_init.sql` (tables, RLS, fonctions, bucket `media`, textes par défaut). Le script peut être relancé sans risque.
3. **Authentication > Users > Add user** : créer le compte admin (email + mot de passe).
4. Donner les droits admin à ce compte (SQL Editor) :
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@exemple.com';
   ```
5. **Project Settings > API** : copier l'URL et la clé `anon` / `publishable` dans `.env.local`.

## Déploiement Vercel

Importer le dépôt dans Vercel, ajouter les variables de `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`), puis déployer.
Variables facultatives : `NEXT_PUBLIC_TIMEZONE` (défaut `Africa/Kinshasa`, heure de Kinshasa), `NEXT_PUBLIC_LOGO_URL`.

## Logo

Le logo officiel est dans `public/logo.png` (fond transparent). Pour le changer, remplacez ce fichier ou définissez `NEXT_PUBLIC_LOGO_URL`. Il est toujours affiché en entier (`object-contain`).

## Structure des dossiers

```
supabase/migrations/0001_init.sql   Schéma SQL complet (tables, RLS, fonctions, storage)
src/
  proxy.ts                          Protection de /admin (ex-middleware, Next 16)
  app/
    page.tsx                        Vitrine one-page
    ticket/[id]/page.tsx            Page ticket (lien partagé sur WhatsApp)
    admin/login/                    Connexion
    admin/(panel)/                  Espace protégé
      page.tsx                      Tableau de bord (stats)
      evenements/                   Liste, création, édition
      reservations/                 Liste par événement, valider / annuler, export CSV
      scanner/                      Scan QR code (caméra) + saisie manuelle
      fondateurs/                   CRUD fondateurs
      contenu/                      Textes C'EST QUOI / VISION / MISSION + contacts
    api/admin/reservations/route.ts Export CSV
  components/
    ui/                             Button, Card, Badge, Field, Toggle, Modal, Logo, Icons…
    site/                           Navbar, Hero, sections, EventCard, ReservationModal, TicketCard, QrCode…
    admin/                          AdminNav, StatCard, EventForm, ReservationsTable, QrScanner, ImageUpload…
  lib/
    supabase/                       Clients navigateur / serveur / proxy
    actions/                        Server Actions (public : réservation · admin : CRUD)
    data.ts, admin-data.ts          Lectures
    types.ts, utils.ts, demo.ts
```

## Règles métier

- **Vitrine** : seuls les événements `Publié` s'affichent (via `get_published_events()`).
- **Réservation ON** → bouton *Réserver ma place* ; **OFF** → *Voir les détails* uniquement.
- La réservation est refusée si : événement non publié, réservation OFF, fermée manuellement, **date passée** (fermeture automatique), ou plus assez de places. Le contrôle se fait **dans Postgres** (`create_reservation`, avec verrou) pour éviter la survente.
- Les réservations ne sont **jamais lisibles publiquement** (RLS). Un ticket se relit uniquement via son UUID (`get_ticket`).
- Le **QR code encode l'ID de la réservation**. Au scan, l'admin passe le statut de *En attente / Validée* à *Utilisée*. Un ticket déjà utilisé ou annulé est signalé.
- Statuts : `pending` (En attente), `validated` (Validée), `used` (Utilisée), `cancelled` (Annulée). Les places annulées sont libérées.

## Prévu pour plus tard : types de billets (VIP, Standard…)

La table `ticket_types` existe déjà (`name`, `price`, `currency` = `CDF` ou `USD`, `max_places`, `benefits[]`, `is_default`), liée à `events`, et `reservations.ticket_type_id` y est liée.
Aujourd'hui, un trigger crée automatiquement un type **Standard gratuit** par événement et chaque réservation y est rattachée : le système actuel fonctionne sans rien changer.
Pour activer plusieurs billets : ajouter un écran admin de gestion des `ticket_types`, un sélecteur de billet dans `ReservationModal`, et un paramètre `p_ticket_type_id` à `create_reservation` (avec contrôle de `ticket_types.max_places`).
