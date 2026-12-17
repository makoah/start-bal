# Startbal!

Gangtennis uit het studentenhuis, in de stijl van de 16-bit tennisgames uit de jaren negentig. Witte Startbal-rackets, een oranje balletje en een net van dwars staande matrassen.

## Spelen

Je speelt in de browser, op een computer of telefoon.

| Toets | In het spel | In het menu |
|---|---|---|
| Pijltjes | lopen en richten | bewegen |
| Z of K | klap, en de bal opgooien | kiezen |
| X of L | lob | terug |
| C of B | bandje via de zijmuur | |
| Enter | pauze | kiezen |
| M | geluid aan of uit | geluid aan of uit |

Met z'n tweeën op één toetsenbord:

| | Lopen | Klap | Lob | Bandje |
|---|---|---|---|---|
| Speler 1 | W A S D | F | G | H |
| Speler 2 | pijltjes | , | . | / |

## Regels

- De zijmuren spelen mee, de achtermuur is uit.
- De bal mag één keer stuiten.
- De opslag heet startbal: schuin, tussen net en servicelijn, met twee kansen.
- De telling is die van tennis.

## Bouwen

Je hebt alleen Node 18 of nieuwer nodig; er zijn geen dependencies.

```sh
npm run build
```

Het resultaat is één bestand, `dist/index.html`, dat je direct in een browser kunt openen.

## Code

| Bestand | Inhoud |
|---|---|
| `src/1-core.js` | tekst, invoer, geluid en muziek |
| `src/2-art.js` | spelers, rackets, gangen en het matrassennet |
| `src/3-game.js` | balbaan, tegenstanders, telling en huisgenoten |
| `src/4-ui.js` | menu's, toernooi, toetsenbalk en schaling |
| `src/page.html` | de pagina eromheen |

Spelers pas je aan in de lijst `CH_` in `src/2-art.js`, de teksten van de huisgenoten in `ZEG` in `src/3-game.js`.

## Vercel

`vercel.json` bevat de instellingen. Is de repository aan een Vercel-project gekoppeld, dan zet elke push naar `main` de nieuwe versie online.

## Lettertypen

Press Start 2P en Silkscreen, beide onder de SIL Open Font License. De licenties staan in `fonts/`.
