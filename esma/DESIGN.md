---
name: ESMA, site de grande école
description: Category-standard business-school home page, royal blue from the logo's laurel, amber actions, the school's own photographs.
colors:
  bleu: "#0d4690"
  bleu-fonce: "#0a3570"
  ciel: "#dcebf8"
  ciel-pale: "#eef5fb"
  ambre: "#f7ac14"
  encre: "#0c1d33"
  encre-2: "#44566c"
  trait: "#c9d8e6"
  sur-bleu: "#d3e3f5"
  erreur: "#b3261e"
typography:
  display: { fontFamily: "Anek Latin", fontSize: "clamp(2.5rem, 4.5vw, 4.5rem)", fontWeight: 650, fontStretch: "114%", lineHeight: 1 }
  headline: { fontFamily: "Anek Latin", fontSize: "clamp(2.25rem, 4.3vw, 3.75rem)", fontWeight: 650, fontStretch: "112%", lineHeight: 1.04 }
  body: { fontFamily: "Anek Latin", fontSize: "1.125rem", fontWeight: 400, lineHeight: 1.5 }
rounded: { all: "0" }
---

# ESMA

- **One family.** Anek Latin (variable width): wide and semi-bold for headings, normal width for text. Its line box sits high, so controls add 2 to 4 px of top padding to centre labels.
- **Colour roles.** Blue owns whole regions (hero, funding) and selected states. Amber is only for the main action, the funding amount and the active marker. Sky tints carry the programme sheet, the school section and the form.
- **WordPress-theme structure** (user's request, 2026-12-29). Contact bar, header with dropdown, short amber rule under section headings, footer of four widget columns with the logo on a white plate, copyright bar, back-to-top button. Square corners everywhere, no exception.
- **Photographs.** Only the school's four pictures, each used once, with no caption. No stock. Files are 960 to 1184 px wide at source: ask for originals before enlarging.
- **Motion** (GSAP, all off under reduced motion). Hero: photo uncovers, title rises line by line. School: pinned scene, the building opens between the two halves of the heading. Funding amount counts once. Motto lights up word by word. UI feedback stays under 400 ms.
- **Programme explorer.** Level tabs, programme list, sheet. The choice is carried into the pre-registration form.
- **Review marks.** Facts to confirm carry `data-tbc="<source>"`, hidden by default, shown from the strip under the footer.
