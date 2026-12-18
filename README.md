# Dr. Dživdžanovski — stomatolog

Statički sajt stomatološke ordinacije (srpski, latinica), hostovan na **GitHub Pages** na domenu **drdzivdzanovski.com**.

Bez build koraka — čist HTML/CSS/JS. Sve izmene su direktno u fajlovima.

## Struktura

```
index.html                  Početna (hero → kontakt, 8 sekcija iz brifa)
o-doktoru.html              Biografija, stručnost, pristup
usluge.html                 Pregled usluga
usluge/*.html               6 pojedinačnih stranica usluga (opis, tok tretmana, FAQ)
ordinacija.html             Galerija sa lightbox-om
kontakt.html                Forma za upit + click-to-call + mapa
politika-privatnosti.html   Politika privatnosti (ZZPL)
politika-kolacica.html      Politika kolačića (consent management)
uslovi-koriscenja.html      Uslovi korišćenja + medicinski disclaimer
404.html                    Stranica za grešku
assets/css/style.css        Dizajn sistem (brend boje u :root)
assets/js/main.js           Animacije, slajder, lightbox, forma, meni
media/designs/*.webp        Fotografije/pozadine
media/logo/                 Logo (sa tekstom i bez), animirani zub
CNAME                       Custom domen za GitHub Pages
sitemap.xml / robots.txt    SEO
```

## Brend

| Boja | HEX |
|---|---|
| Deep navy | `#162E40` |
| Steel blue | `#6D92A9` |
| Sky blue | `#83AEC8` |
| Ice blue | `#ACD0E5` |

Brend citat: **„Svaki osmeh ima svoju priču.”**
Fontovi: Fraunces (naslovi) + Manrope (tekst) — Google Fonts, latin-ext.

## ✅ Checklist pre puštanja uživo (placeholderi)

Svi privremeni sadržaji su označeni komentarom `<!-- PLACEHOLDER -->` ili klasom `.placeholder-note`. Pretraga: `grep -rn "PLACEHOLDER\|placeholder-note" *.html usluge/`

1. ~~**Telefon**~~ ✅ Postavljeno: +381 64 1931903
2. ~~**Adresa i grad**~~ ✅ Postavljeno: Toplice Milana 7, 26000 Pančevo (i u JSON-LD)
3. ~~**Google mapa**~~ ✅ Postavljena tačna lokacija ordinacije
4. **Radno vreme** — potvrditi (trenutno Pon–Pet 09–17h, Sub po dogovoru) i uskladiti JSON-LD `openingHours`.
5. ~~**Email**~~ ✅ Postavljeno: sdzivdzanovski@drdzivdzanovski.com
6. **Biografija i kvalifikacije** — `o-doktoru.html` + sekcija na početnoj.
7. **Brojke** — „15+ godina / 5000+ pacijenata" su ilustrativne (`data-count` atributi u `index.html`).
8. **Opisi usluga** — potvrditi spisak i tekstove u `usluge/*.html`.
9. **Recenzije** — zameniti ilustrativne recenzije stvarnim, uz saglasnost pacijenata (sekcija „Iskustva pacijenata" u `index.html`).
10. **Forma** — napraviti besplatnu formu na formspree.io i u `kontakt.html` zameniti `FORMSPREE_ID` u `action` atributu. Honeypot zaštita je već ugrađena.
11. ~~**Društvene mreže**~~ ✅ Povezani Instagram i Facebook (futerni na svim stranicama + JSON-LD `sameAs`).
12. **Politika privatnosti** — uskladiti nacrt sa stvarnim podacima i ZZPL.
13. **Portrait doktora** — `media/designs/doctor.webp` je AI ilustracija; zameniti pravom fotografijom istog imena.

## Objavljivanje (GitHub Pages)

1. Push na `main` granu.
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)`.
3. Custom domain: `drdzivdzanovski.com` (već u `CNAME` fajlu).
4. DNS kod registrara:
   - `A` zapisi za apex: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` za `www` → `jzoric85-svg.github.io`
5. Uključiti **Enforce HTTPS** (SSL je automatski).
6. Posle puštanja: dodati sajt u Google Search Console i poslati `sitemap.xml`.

## Lokalni pregled

```bash
python3 -m http.server 8000
# otvoriti http://localhost:8000
```

## Performanse i pristupačnost

- WebP slike, `loading="lazy"`, `width/height` atributi (bez layout shift-a), hero preload.
- `prefers-reduced-motion` — sve animacije se gase.
- Semantic HTML, skip-link, aria atributi, fokus stilovi, touch mete ≥ 44px.
- Responsive: mobilni meni, fluid tipografija (`clamp`), safe-area za iPhone.