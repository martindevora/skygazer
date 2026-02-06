# Skygazer v2 Enhancement & Monetization Plan

## Vision
Evolve Skygazer from a free, static tool into a **self-sustaining, monetizable web service** that delivers exceptional user value while generating passive income.

## Core Enhancements

### 1. Performance & UX
- ✅ Migrate to modern React/Vue frontend for dynamic interactivity
- ✅ Implement responsive, accessible design (WCAG 2.1)
- ✅ Add dark/light mode toggle
- ✅ Optimize initial load (tree-shaken bundles, lazy-load astronomy engine)

### 2. Real-Time Features
- ✅ ISS & Satellite Tracking (via Celestrak TLEs)
- ✅ Real-time sky map with minute-by-minute celestial motion
- ✅ "Sky Events" feed: lunar eclipses, meteor showers, planetary conjunctions
- ✅ Weather integration (clear sky alerts via OpenWeather)

### 3. Personalization
- ✅ User profiles (optional)
- ✅ Saved observing locations
- ✅ Observation logs (users record what they see)
- ✅ Custom alerts (e.g. "Notify me when Mars rises")

### 4. Mobile Experience
- ✅ Mobile app shell (PWA) with AR sky view (gyro + compass)
- ✅ Offline functionality
- ✅ Push notifications for events (progressive enhancement)

## Monetization Strategy

### 1. Freemium Model (Primary)
- **Free Tier:** All basic visibility data, static sky map
- **Pro Tier (€3/month or €30/year):**
  - AR sky view in mobile app
  - Push notifications
  - Offline maps
  - Ad-free
  - Observation journal
  - Advanced weather integration
  - Priority support

### 2. Affiliate Revenue
- Recommend telescopes, binoculars, astrophotography gear
- Partner with astronomy retailers (e.g. Optique Unterlinden, B&H)
- Earn 5-10% commission per sale

### 3. Donations & Sponsorships
- GitHub Sponsors tier: €5/€10/€25 monthly
- "Adopt a Star" campaign (symbolic)
- Sponsor a feature (e.g. "ISS tracking powered by...")

### 4. Data Insights (Ethical)
- Aggregate anonymous observing patterns
- Sell insights to astronomy educators, planetariums

## Technical Roadmap

### Phase 1: Foundation (Weeks 1-2)
- [ ] Set up CI/CD (GitHub Actions)
- [ ] Migrate to React + Vite
- [ ] Deploy staging (Vercel)
- [ ] Instrument analytics (Plausible)

### Phase 2: Pro Features (Weeks 3-6)
- [ ] Implement Web Push API
- [ ] Build offline cache (Workbox)
- [ ] Develop AR sky view POC
- [ ] Integrate OpenWeather API

### Phase 3: Monetization Layer (Weeks 7-8)
- [ ] Integrate Stripe/BTC for subscriptions
- [ ] Set up affiliate tracking
- [ ] Launch GitHub Sponsors
- [ ] Create sponsor package

### Phase 4: Scale & Market (Weeks 9+)
- [ ] Translate to 5 languages
- [ ] Engage astronomy communities (Reddit, Cloudy Nights)
- [ ] Launch on Product Hunt
- [ ] Submit to astronomy event calendars

## Hosting & Costs
- Frontend: Vercel (free tier → €20/month)
- Backend: Fly.io (€10/month)
- APIs: OpenWeather Pro (€15/month)
- **Total:** ~€45/month

Projected to break even at ~350 Pro users.

## KPIs
- DAU/MAU
- Pro conversion rate
- Affiliation CTR
- User retention
- GitHub stars/forks

Last updated: 2026-02-06