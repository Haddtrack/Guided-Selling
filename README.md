# Haddtrack guided selling app: Solution Finder

The Solution Finder asks up to 8 quick questions about a fleet and recommends Navman hardware, TN360 software and Haddtrack services, then offers a 30-minute demo booking. It is built to be **embedded in a Webflow page** on haddtrack.com.au. The website pages themselves (the two tiles, the "Specific problem" page, Asset Tracking, Temperature Monitoring) are built in Webflow and simply link here.

There is no build step and no framework: plain HTML and JavaScript.

| File | What it is |
|---|---|
| `index.html` | The app. Layout and wording of every screen are in its `<template>`. |
| `finder.js` | Settings (`HT_CONFIG` at the top), questions, options and recommendation rules (`Component` class), and a small renderer. |
| `embed-snippet.html` | The code to paste into a Webflow Embed element. |
| `embed-example.html` | A stand-in host page for testing the embed (resizing, links with `?pain=`). |
| `assets/` | Haddtrack logo (shown only when the app is opened on its own, not when embedded). |

## Test it on your computer

From this folder run either of these, then open http://localhost:8000 (the app) or http://localhost:8000/embed-example.html (the app inside a stand-in page):

```
python -m http.server 8000
npx serve -l 8000
```

Opening `index.html` by double-clicking also works for the app itself.

## Put it online (GitHub Pages)

1. On GitHub open **Haddtrack/Guided-Selling → Settings → Pages**.
2. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. After a minute the app is live at **https://haddtrack.github.io/Guided-Selling/**. Every push to `main` updates it.

GitHub Pages on a private repository needs a paid GitHub plan (Team or Enterprise). Alternatives that host the same files: Netlify, Cloudflare Pages, Azure Static Web Apps, or a subdomain such as `finder.haddtrack.com.au` pointed at any of them. If you use a custom domain, change `APP` in the Webflow snippet.

## Embed it in Webflow

1. Create a Webflow page, for example `/solution-finder`, with your normal header and footer.
2. Add an **Embed** element and paste the contents of `embed-snippet.html`.
3. Publish. The finder sits inside the page, grows and shrinks with its content, and scrolls back into view when the visitor moves to the next question.

When embedded, the app hides its own black header, because the Webflow page provides one.

### Linking from Webflow tiles and problem cards

Add these to the end of the finder page's address. The page passes them on to the app.

| Link | What happens |
|---|---|
| `/solution-finder` | Clean start at question 1 |
| `/solution-finder?pain=nhvr` | Starts at question 1 with that challenge already ticked as the top challenge |
| `/solution-finder?current=navman` | Answers question 1 and jumps to "Biggest challenges" |

Challenge IDs for `?pain=`:

| ID | Challenge |
|---|---|
| `cameras` | Cameras |
| `nhvr` | Fatigue & NHVR compliance |
| `digital` | Go electronic (EWD, inspections, maintenance, high mass) |
| `fbt` | Need to do an FBT survey |
| `driver` | Driver behaviour & incidents |
| `fleet` | Fuel, Fuel Tax Credits & running costs |
| `transport` | Dispatch & customer ETAs |
| `asset` | Lost or idle equipment / tracking trailers |
| `byod` | Use own tablets or phone |
| `dashboard` | Dashboard for our business |
| `satellite` | Tracking outside Mobile Network coverage |
| `locate` | Something else |

Answer IDs for `?current=`: `none`, `old`, `renewal`, `happy`, `navman`.

## Demo bookings

The booking form checks for a name plus an email or phone number, then:

- sends everything as JSON to `HT_CONFIG.bookingEndpoint` in `finder.js` (POST). **This is empty for now, so bookings go nowhere except the browser console.** Point it at a Zapier/Make webhook, a Power Automate HTTP trigger, or your CRM's web-to-lead endpoint.
- tells the Webflow page with a `booked` message, which the snippet pushes to `dataLayer` as `haddtrack_demo_booked` for Google Tag Manager / GA4.

What is sent:

```json
{
  "contact": { "name": "", "company": "", "email": "", "phone": "", "joiners": ["Finance"], "timing": "This week" },
  "answers": { "current": "none", "pains": ["nhvr", "driver"], "industry": "Linehaul", "size": "...", "assets": ["light"], "rules": [], "impact": "...", "help": "install" },
  "labels": [{ "question": "Current system", "answer": "Nothing yet" }],
  "recommendation": { "bundle": "Compliance package", "hardware": [], "software": [], "services": [] },
  "page": "https://www.haddtrack.com.au/solution-finder",
  "submittedAt": "2026-12-22T00:00:00.000Z"
}
```

## Before going live

- [ ] Set `bookingEndpoint` in `finder.js`.
- [ ] Set `responseTime` in `finder.js` (the confirmation reads "A Haddtrack specialist will call within [RESPONSE TIME]").
- [ ] Optional: set `parentOrigin` in `finder.js` to `https://www.haddtrack.com.au` so the app only talks to your site.
- [ ] Add a privacy note or link near the booking form if your privacy policy requires one.

## Changing questions or recommendations

All in the `Component` class in `finder.js`:

- `this.P`: each challenge's short description, bundle name and the cost question it triggers.
- `this.S`: the 8 steps in order, with their questions and options. The "Compliance rules" step only shows when heavy vehicles or plant are selected.
- `build()`: which hardware, software and services are recommended for each answer.

Option text shown on screen comes from `this.S`; layout and fixed wording come from the `<template>` in `index.html`.
