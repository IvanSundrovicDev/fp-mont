# FP MONT — website

Static website for **FP-MONT j.d.o.o.** (roofing & architectural sheet metal, Donji Miholjac, Croatia).

The site includes a Croatian **Privacy Notice** at `privacy.html`, prepared with reference to the GDPR, the Croatian GDPR implementation act (NN 42/18), the Electronic Communications Act (NN 76/22, 14/24, 45/26), and the Accounting Act. It is a working draft for the business and should be reviewed by a Croatian lawyer or DPO before launch.

## Preview locally

No build step or dependencies are needed.

```bash
cd fp-mont
python3 -m http.server 4173
```

Then open <http://127.0.0.1:4173/>.

## What is included

- **Languages:** Croatian is the default. English and German are complete translations.
  - Switch via the HR / EN / DE control in the header, mobile menu or footer.
  - The choice is stored in `localStorage` and reflected in the URL (`?lang=de`).
  - All copy lives in `assets/js/i18n.js`.
- **Sections:** hero, about, services, project gallery with filters and lightbox, review, process, CTA band, contact form, map, footer.
- **Motion:** scroll reveals, hover states, sticky header, scroll progress, marquee, lightbox transitions and reduced-motion support.
- **Logo:** the decorative corner accent line was removed and the logo background is transparent. The full wordmark is `assets/img/logo.webp`; the tighter header emblem is `assets/img/logo-icon.webp`.
- **Photos:** the user-supplied site photos were rotated, resized and converted to WebP. The gallery uses 900 px versions for the grid and 1600 px versions for the lightbox.
- **Interactive map:** Leaflet with the Esri *World Dark Gray Base* tile layer, styled to match the brand. A static map image remains as a fallback while tiles load.
- **Phone:** `091 907 0195` is linked on the contact section, mobile menu, footer and map popup, with `tel:+385919070195`.
- **Accessibility / SEO:** semantic landmarks, keyboard-operable gallery, translated alt text and ARIA labels, reduced-motion handling, local `RoofingContractor` JSON-LD, service-area section, canonical/Open Graph URLs and `sitemap.xml`.
  - Lighthouse (Chrome, desktop): **Accessibility 100 / SEO 100**. The third-party Esri map tiles are standard 256 px raster images, so high-DPI screens may show a Lighthouse note about tile resolution.

## Contact details

- Phone: `091 907 0195` (`tel:+385919070195`)
- E-mail: `fpmont2026@gmail.com` (registered company e-mail)
- Address: Đanovačka 11, 31540 Donji Miholjac, Croatia
- OIB: 43703402302 · MBS 030321193

The enquiry form uses **Netlify Forms** (form name: `inquiry`) with Netlify’s **reCAPTCHA 2** integration. Submissions appear in the Netlify dashboard; the form falls back to `/hvala.html` when JavaScript is disabled. Netlify validates the CAPTCHA server-side, and the privacy notice explains the Google reCAPTCHA processing. Netlify stores submissions until deleted; the privacy notice says they are deleted after 12 months or once they become part of contractual/accounting records.

## Netlify deployment

The repository is ready to deploy. `netlify.toml` sets the publish directory to `.` — there is no build step or Node dependency.

1. Push the folder to a Git repository (GitHub/GitLab/Bitbucket) and import it in Netlify, or drag the folder into Netlify Drop.
2. Open **Forms** in the Netlify dashboard. If Netlify shows **Enable form detection**, select it, then trigger a new deploy (**Deploys → Trigger deploy → Deploy site**). Form detection only applies to deploys made after it is enabled; the existing deploy is not scanned retroactively.
3. Confirm that the **inquiry** form now appears under **Forms**. If it does not, the form was not detected and submissions will return `404` — check the deploy log and the form markup.
4. Add a **Form notification** to `fpmont2026@gmail.com`, so new enquiries arrive by e-mail as well as in the Netlify dashboard.
5. The production domain is `https://fp-mont.hr/`; `www.fp-mont.hr` redirects to the apex domain and `fp-mont.netlify.app` 301-redirects to the custom domain. Netlify provisions HTTPS automatically.
6. Test the form from a Netlify **Deploy Preview** or the live site. Local `python3 -m http.server` cannot process Netlify Forms, so a local submission will show the error state.
7. Delete old form submissions from the Netlify dashboard after they have been handled and at least within 12 months, as stated in the privacy notice.
8. The production domain is `https://fp-mont.hr/`; the `fp-mont.netlify.app` address 301-redirects to it. `index.html` includes absolute canonical/Open Graph URLs and `sitemap.xml`; update these if the domain ever changes.
9. If you add analytics, another map provider, or external scripts, update the CSP in `netlify.toml` accordingly. The CSP currently allows self-hosted scripts/Leaflet, Esri map images, Google reCAPTCHA, and Netlify form posts.

The free Netlify plan has monthly form-submission limits; check the current Netlify pricing for your expected volume.

## Local SEO checklist

The site is optimised for searches such as “krovopokrivački radovi Donji Miholjac”, “limarija Osijek”, “sanacija krova Valpovo” and “krovni prozori Našice”:

- `index.html` contains a local `RoofingContractor` JSON-LD graph with the address, phone, geo coordinates, service areas, all six main services plus façade/painting/finishing, and the Trebam.hr and Instagram profiles.
- A visible **Područje rada** section covers Donji Miholjac, Osijek, Valpovo and Našice, plus nearby places (Belišće, Slatina, Bizovac, Koška, Feričanci).
- `sitemap.xml` is referenced from `robots.txt`. Submit `https://fp-mont.hr/sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools** after verifying the `fp-mont.hr` property.
- If the domain changes, update the canonical URL, `og:url`, `og:image`, JSON-LD URLs, `sitemap.xml` and the `Sitemap:` line in `robots.txt`.
- For local-pack visibility, create/claim a **Google Business Profile** for “FP-MONT j.d.o.o.” with the category **Roofing contractor**, the same NAP (name, address, phone), service areas Donji Miholjac, Osijek, Valpovo and Našice, all six services, opening hours and real project photos. Ask satisfied clients for Google reviews.
- Keep the company name, address and phone identical on the website, Google Business Profile, Trebam.hr, Instagram and any other directory.
- The Google site name comes from `WebSite.name` (`FP-MONT`) and `og:site_name`; the logo/favicon set is `/favicon.ico` plus 48–512 px PNGs. After changing these, use **Search Console → URL Inspection → Request indexing** for the homepage. Google can take days or weeks to refresh the site name and favicon in search results.

## Files

```text
index.html
privacy.html       # Croatian privacy notice
hvala.html         # form success page (Netlify Forms fallback)
404.html           # custom Netlify 404 page
netlify.toml       # publish dir, redirects, security headers and CSP
robots.txt
sitemap.xml
site.webmanifest
assets/
  css/style.css
  js/boot.js        # adds the .js class before CSS loads
  js/i18n.js        # HR / EN / DE copy
  js/main.js        # menu, language switch, reveal, gallery, lightbox, Netlify form, Leaflet map
  vendor/leaflet/   # Leaflet 1.9.4 (BSD-2-Clause)
  fonts/            # self-hosted Montserrat + Manrope (Latin + Latin Extended)
  img/
    logo.webp       # cleaned full logo (footer)
    logo-icon.webp  # header emblem
    logo-mark.png   # 512 px app icon
    hero.webp       # hero image
    map.webp        # static map fallback
    og.jpg          # social sharing image
    gallery/        # optimized project photos
```

## Editing tips

- **Text:** update the same key in `assets/js/i18n.js` for `hr`, `en` and `de`. The Croatian copy is also present in `index.html` as the no-JS fallback, so keep both in sync.
- **Gallery:** each `<button class="gallery-item">` has a category (`roofs`, `sheet`, `insulation`, `structure`), a caption key and the paths to its 900 / 1600 px image.
- **Colors:** CSS custom properties at the top of `assets/css/style.css` (`--gold`, `--ink`, `--ivory`, …).
- **Contact details:** update the phone/e-mail in `index.html`, `privacy.html`, `hvala.html`, `404.html`, the JSON-LD block and the Leaflet popup in `assets/js/main.js`.
- **CSP hash:** if you edit the JSON-LD block in `index.html`, recalculate its SHA-256 hash and replace it in `netlify.toml`; otherwise the CSP may block the structured-data script.
- **Netlify Forms:** keep `data-netlify="true"`, `data-netlify-recaptcha="true"`, `name="inquiry"`, the hidden `form-name` input, the `company` honeypot field and the empty `data-netlify-recaptcha` placeholder in `index.html`.
- **reCAPTCHA:** Netlify injects the reCAPTCHA widget at deploy time; no Google keys are needed. If you switch to custom reCAPTCHA keys, set `SITE_RECAPTCHA_KEY` and `SITE_RECAPTCHA_SECRET` in Netlify, keep the form’s `data-netlify-recaptcha="true"` attribute, and make sure the POST body includes `g-recaptcha-response` (the current JavaScript does this).

## Other static hosts

The site also works on any static host, but the contact form requires Netlify Forms. For another host, connect the submit handler in `assets/js/main.js` to that host’s form backend.
