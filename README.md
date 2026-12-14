# SkillSwap – *Voor wat, hoort wat*

SkillSwap is een app waarmee mensen **diensten met elkaar ruilen in plaats van ervoor te betalen**.
Jij doet iemands nagels, die ander repareert jouw fiets. Geen geld, geen punten: gewoon dienst tegen dienst.

Dit is een **klikbaar prototype** (HTML, CSS en JavaScript). Het werkt in elke browser en op je telefoon.
Alle gegevens worden alleen in je eigen browser opgeslagen (localStorage). De gebruikers in de app zijn voorbeeldprofielen.

![Screenshot](assets/screenshot.png)

## Starten

- **Lokaal:** open `index.html` in je browser. Meer is niet nodig.
- **Online via GitHub Pages:** ga in de repository naar *Settings → Pages*, kies bij *Source* de branch `main` en de map `/ (root)`. Na een minuutje staat de app op `https://<gebruikersnaam>.github.io/<repo-naam>/`.
- **Op je telefoon:** open https://lise160.github.io/SkillSwap/ (of scan de QR-code die je op een laptop naast de app ziet) en tik op **"Installeer SkillSwap op je telefoon"**. De app laat dan zien welke knoppen je moet indrukken. Daarna staat SkillSwap met een eigen icoon op je beginscherm, opent hij schermvullend zonder adresbalk en werkt hij ook offline.

## Wat zit erin (gekoppeld aan het ondernemingsplan)

| Functie in de app | Waar komt het vandaan in het plan |
|---|---|
| Profiel met skills die je aanbiedt en hulp die je zoekt | Kernproduct / bedrijfsidee |
| Matching op vaardigheden, behoeften, woonregio en tijd/moeite | "Het matchingsalgoritme" (vier criteria) |
| **Ruilkring**: jij helpt A, A helpt B, B helpt jou | Ruilkringen (ecologische analyse) |
| Tijd & moeite-meter bij een ruilvoorstel ("eerlijke ruil") | Vraag: hoe staan geruilde diensten eerlijk tegenover elkaar? |
| "Loopafstand" (tot 3 km) en "Fietsafstand" (tot 8 km), sorteren op Dichtbij | Ecologisch: kleine zoekradius = milieuwinst |
| Filters: dienst, minimale score, afstand, gecheckt, opleiding | Fysiek product (filteren) |
| Skills laten checken (vinkje, met uitleg wat er gecheckt is) + beoordelingen na elke ruil |
| Ontdek-pagina: iedereen bekijken, zoeken op naam, wijk of dienst | Rondkijken zonder dat het een match hoeft te zijn |
| 42 diensten in 8 groepen, 12 voorbeeldgebruikers | Breed aanbod voor de doelgroep |
| Chat waarin voorbeeldgebruikers onderhandelen bij een scheve ruil of een andere dag voorstellen | Eerlijke ruil (tijd en moeite) | Vertrouwen (sociaal-cultureel), uitgebreid product |
| Melden van een profiel, klantenservice | Digital Services Act, herhalingsaankopen via vertrouwen |
| Belasting-waarschuwing bij aanmelden + link naar Belastingdienst | Politiek-juridisch |
| Jaarlimiet van 25 ruilen met waarschuwing | Politiek-juridisch (niet ongemerkt ondernemer worden) |
| Abonnement € 3,99 per maand of € 39,99 per jaar | Prijs |
| Boost je aanbod: € 10 → € 8 → € 5 hoe vaker je boost | Prijs (advertentiemodel met kortingen) |
| Vriend uitnodigen = voorrang in zoekresultaten | Promotie (direct marketing) |
| "Jouw impact": ruilen, uren, buren, geld bespaard + delen | Promotie (social media), boodschap "je bespaart geld" |
| Start in Arnhem | Vestigingsplaats en promotiedoel "dichtheid" |

## Mappenstructuur

```
index.html            de pagina
css/style.css         de vormgeving
js/data.js            categorieën, wijken en voorbeeldgebruikers
js/icons.js           iconen, logo en geïllustreerde avatars
js/app.js             schermen, matching en alle logica
assets/               app-icoon en screenshot
manifest.webmanifest  app-naam, icoon en kleuren voor installatie op je telefoon
sw.js                 service worker: maakt de app installeerbaar en offline bruikbaar
```

## Vormgeving

Gebaseerd op de inspiratieontwerpen: zachte pastelkleuren, grote afgeronde kaarten, pill-vormige knoppen en chips,
een zwevende navigatiebalk, grote koppen met cursieve accenten, een score-ring met gekleurde segmenten
en afgeronde staafdiagrammen. Kleuren komen uit het SkillSwap-logo (donkergroen en saliegroen).

## Volgende stappen

- Echte accounts en database (bijvoorbeeld Supabase of Firebase) zodat gebruikers elkaar echt kunnen vinden.
- Echte betalingen voor abonnement en boosts (bijvoorbeeld Mollie).
- Een native app voor de App Store en Google Play (bijvoorbeeld met React Native of Flutter).

---
Bedacht door Hilde Gubbens, Lise Rietjens, Saya Kleinlooh en Moira Berendse.
