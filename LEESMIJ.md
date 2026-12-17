# Envero: de site publiceren

Deze map is de complete website. Er is geen buildstap; GitHub Pages zet de bestanden zoals ze zijn online.

## Eerste keer

1. Zet alle bestanden uit deze map in de hoofdmap van de repository op GitHub. Ook de bestanden die met een punt beginnen, zoals `.nojekyll`.
2. Ga in de repository naar Settings en dan Pages.
3. Kies bij Source voor "Deploy from a branch", met als tak `main` en als map `/ (root)`. Bewaar.
4. Na een paar minuten staat de site op https://www.enverogroup.nl/.
5. Het bestand `CNAME` bevat het domein. Stel bij de beheerder van het domein de DNS-verwijzing naar GitHub Pages in en vink in Settings, Pages "Enforce HTTPS" aan zodra dat kan.

## Daarna

Exporteer opnieuw uit de paginabouwer en vervang de bestanden in de repository. Het adres van de opmaak en het script krijgt bij elke export een nieuw kenmerk, zodat bezoekers niet de oude versie uit hun cache krijgen.

## Verder werken

In het afzonderlijk bewaarde projectbestand JSON staat de bron: alle pagina's, vaste onderdelen, presets, instellingen en foto's. Open de paginabouwer, kies Opslaan en dan "Project importeren", en kies dit bestand.

Let op: een repository voor GitHub Pages is op de gratis abonnementen openbaar. Dan is ook `_bouwer/project.json` openbaar, met alle pagina's die erin staan, ook pagina's die nog niet af zijn.

## Instellingen van deze export

- Basispad: `/`
- Adres van de site: https://www.enverogroup.nl/
- Zoekmachines: toegestaan
- Formulieren: geen verzendadres; formulierblokken tonen contactgegevens

Locatiekaart: geografische kust- en grensgegevens uit GSHHG / Basemap (intermediate resolution). Markers tonen vestigingsplaatsen; route-links gebruiken de opgegeven straatadressen.

Contactformulier: zonder formulierdienst opent de knop een e-mailconcept. De bezoeker verstuurt zelf.
