# Haddtrack guided selling app

Two pages, built to be **embedded in Webflow pages** on haddtrack.com.au:

- **Solution Finder** (`index.html`): up to 8 quick questions about a fleet, then a recommendation of Navman hardware, TN360 software and Haddtrack services, and a 30-minute demo booking. A panel under the questions links to the Specific Problem page.
- **Specific Problem** (`problem.html`): "What do you need to do?" Each card either opens the Solution Finder with that challenge already ticked, or goes straight to the matching haddtrack.com.au page.

It also holds six **product pages** in `pages/`, each embedded on its own Webflow page the same way:

| App page | Webflow page |
|---|---|
| `pages/fatigue-compliance.html` | /solutions/fatigue-compliance |
| `pages/go-electronic.html` | /solutions/go-electronic |
| `pages/dispatch-customer-etas.html` | /solutions/dispatch-customer-etas |
| `pages/asset-tracking.html` | /solutions/asset-tracking |
| `pages/temperature-monitoring.html` | /solutions/temperature-monitoring |
| `pages/starlink-wifi.html` | /solutions/starlink-wifi |

They have no header or footer of their own (Webflow provides those); their pictures are in `assets/pages/`. To embed one, use `embed-snippet.html` with `PAGE` set to the file, e.g. `PAGE = 'pages/asset-tracking.html'`.

There is no build step and no framework: plain HTML and JavaScript.

| File | What it is |
|---|---|
| `index.html` | Solution Finder. Layout and fixed wording are in its `<template>`. |
| `problem.html` | Specific Problem page. Layout and fixed wording are in its `<template>`. |
| `js/ht-runtime.js` | **Settings** (`HT_CONFIG` at the top) and the small renderer both pages share. |
| `js/finder.js` | Finder questions, options and recommendation rules. |
| `js/problem.js` | Problem cards: title, picture and where each one links. |
| `embed-snippet.html` | The code to paste into a Webflow Embed element. |
| `embed-example.html` | A stand-in host page for testing the embed (resizing, links with `?pain=`, `?page=problem` for the problem page). |
| `assets/` | Haddtrack logo (shown only when a page is opened on its own, not when embedded) and the problem card pictures. |

## Test it on your computer

From this folder run either of these, then open http://localhost:8000 (finder), http://localhost:8000/problem.html (problem page) or http://localhost:8000/embed-example.html (finder inside a stand-in page; add `?page=problem` for the problem page):

```
python -m http.server 8000
npx serve -l 8000
```

Opening `index.html` or `problem.html` by double-clicking also works.

## Put it online (GitHub Pages)

1. On GitHub open **Haddtrack/Guided-Selling → Settings → Pages**.
2. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. After a minute the finder is live at **https://haddtrack.github.io/Guided-Selling/** and the problem page at **https://haddtrack.github.io/Guided-Selling/problem.html**. Every push to `main` updates them.

GitHub Pages on a private repository needs a paid GitHub plan (Team or Enterprise). Alternatives that host the same files: Netlify, Cloudflare Pages, Azure Static Web Apps, or a subdomain such as `finder.haddtrack.com.au` pointed at any of them. If you use a custom domain, change `APP` in the Webflow snippet.

## Embed it in Webflow

1. Create a Webflow page, for example `/solution-finder`, with your normal header and footer.
2. Add an **Embed** element and paste the contents of `embed-snippet.html`.
3. Publish. The finder sits inside the page, grows and shrinks with its content, and scrolls back into view when the visitor moves to the next question.

When embedded, both pages hide their own black header, because the Webflow page provides one. Links to haddtrack.com.au open in the whole browser window.

**The problem page**, two ways:

- **One Webflow page for both (simplest).** Embed only the finder. "Choose my problem" swaps to the problem page inside the same embed, and the problem cards swap back to the finder.
- **Separate Webflow pages.** Make a second page, for example `/specific-problem`, paste the snippet again and set `PAGE = 'problem.html'`. Then in `js/ht-runtime.js` set `finderUrl` and `problemUrl` to the two Webflow addresses so the pages link to each other in the whole window.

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
| `fbt` | FBT survey |
| `driver` | Driver behaviour & incidents |
| `fleet` | Fuel, Fuel Tax Credits & running costs |
| `transport` | Dispatch & customer ETAs |
| `asset` | Lost or idle equipment / tracking trailers |
| `byod` | Use own tablets or phone |
| `dashboard` | Dashboard for our business |
| `satellite` | Tracking outside Mobile Network coverage |
| `locate` | Something else |

Answer IDs for `?current=`: `none`, `old`, `renewal`, `happy`, `navman`.

## Contact details, leads and demo bookings

After the last question the finder asks for **Name (required), Company (optional) and an email or phone number (at least one required)** before it shows the recommendation. Then:

1. **Lead.** As soon as the details are entered, the app sends a `lead` with the contact details, every answer and the recommendation, even if the visitor never books.
2. **Booking.** On the recommendation screen the visitor picks who should join and when, and presses "Book my 30-minute demo". The app sends a `booking` with the same details plus those choices. The visitor isn't asked for their details again ("Change details" lets them edit).

Both are sent as JSON (POST) to `HT_CONFIG.bookingEndpoint` in `js/ht-runtime.js`. **This is empty for now, so nothing is sent anywhere except the browser console.** Point it at a Zapier/Make webhook, a Power Automate HTTP trigger, or your CRM's web-to-lead endpoint, and use `type` to tell leads from bookings.

The Webflow page is also told (`lead` and `booked` messages); the snippet pushes bookings to `dataLayer` as `haddtrack_demo_booked` for Google Tag Manager / GA4.

What is sent:

```json
{
  "type": "lead | booking",
  "contact": { "name": "Sam Driver", "company": "Acme Haulage", "email": "sam@acme.com.au", "phone": "" },
  "booking": { "joiners": ["Finance"], "timing": "This week" },
  "answers": { "current": "none", "pains": ["nhvr"], "industry": "Linehaul", "size": "s1", "assets": ["light"], "rules": [], "impact": "...", "help": "install" },
  "labels": [{ "question": "Current system", "answer": "Nothing yet" }],
  "recommendation": { "bundle": "Compliance package", "hardware": [], "software": [], "services": [] },
  "page": "https://www.haddtrack.com.au/solution-finder",
  "submittedAt": "2026-12-22T00:00:00.000Z"
}
```

`booking` is only included in a booking.

## Before going live

- [ ] Set `bookingEndpoint` in `js/ht-runtime.js`.
- [ ] Set `responseTime` in `js/ht-runtime.js` (the confirmation reads "A Haddtrack specialist will call within [RESPONSE TIME]").
- [ ] Optional: set `parentOrigin` to `https://www.haddtrack.com.au` so the app only talks to your site.
- [ ] Check `goElectronicUrl`, `assetTrackingUrl`, `temperatureMonitoringUrl`, `starlinkWifiUrl`, `fatigueUrl` and `dispatchUrl` in `js/ht-runtime.js` match your Webflow page addresses. They follow the site's /solutions/ pattern and will show "page not found" until those Webflow pages are live.
- [ ] Add a privacy note or link on the contact details step if your privacy policy requires one (the app collects name, company, email and phone before showing the recommendation).

## Changing questions, recommendations or problem cards

Problem cards: the list in `js/problem.js`. A card with no `href` opens the finder with that challenge ticked. Fatigue & NHVR compliance, Go electronic, Dispatch & customer ETAs, Tracking trailers & equipment, Refrigeration & temperature monitoring and Track my vehicles off the Mobile Network link to the Webflow pages set in `js/ht-runtime.js`. When "Tracking outside Mobile Network coverage" is chosen in the finder, the recommendation also links to the Starlink Wi-Fi page.

Finder: the `Component` class in `js/finder.js`:

- `this.P`: each challenge's short description, bundle name and the cost question it triggers.
- `this.S`: the 8 steps in order, with their questions and options. The "Compliance rules" step only shows when heavy vehicles or plant are selected.
- `build()`: which hardware, software and services are recommended for each answer.

Option text shown on screen comes from `this.S`; layout and fixed wording come from the `<template>` in `index.html`.
