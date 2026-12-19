# Goldenlane website
 

## Installation
To preview changes, run a local version of the website on your computer (which involves setting up Ruby and the GitHub Pages Gem).

### Requirements
- **Git**: If you have problems cloning and contributing to a private GitHub repository,
you might want to check out [how to add SSH key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent),
to connect your computer with your GitHub account.
- **Jekyll**: To build the website, we use [Jekyll](https://jekyllrb.com/), which is based on Ruby. Since the site is deployed via Github Pages (which does not use the latest version of Jekyll), the best thing to do is to follow the instructions for installing the Github pages Gem (which includes a dependency on the right version of Jekyll) rather than installing Jekyll directly: [GitHub - github/pages-gem](https://github.com/github/pages-gem)
- **Bundler**: If you followed the Jekyll installation guide, you already have the `bundler` Ruby gem,
  but it is worth to note that the system uses this gem, which helps to install all the required gems (packages), to build the website.
  See the list of these important packages in the `Gemfile` of the repository.
- **Gemfile** lists the project's dependencies. The Windows-specific `wdm` line is already commented out.

If you followed these steps, you can start your local website by running the code `bundle exec jekyll serve` in the directory of the repository.
To access the website from your browser, go to `http://localhost:4000`

## Repository structure
Some of the important files, folders in the repository:
```
project
│   README.md
│   Gemfile # Ruby gems to load
|   _config.yml # Includes, defaults
│
└───assets # Photos, pdfs
└───_books # Books in a collection structure
└───_layouts # Page descriptors
└───_includes
│   │   head.html # HTML <head> tags, including SEO meta tags
|   |   header.html # Top menu implementation
|   |   footer.html # Footer implementation
```

### Creating new folder in GitHub Browser
Creating a new folder from a browser is not straightforward. Let's say we want to create the folder `banana` under the existing parent folder `pictures` and later we want to upload `BananaTree.jpg` picture in it. The steps as follows:

1. Inside the picture folder create a new file and name it `banana/temporary`. As you create the file, GitHub will recognize that here the part before the `/` is a folder.
2. Add pictures to the newly created folder.
3. Remove `temporary` file.

## Collections

Add new books in `_books/`.

Update series in `_series/`.

Add preview/read-in in `_previews/`.

Follow the metadata structure of existing examples (eg. `permalink` should be: `konyvek/<series-name>/<book-name>/beleolvaso` to match the internal links between pages correctly)

## Random idézet: bővítés és helyi előnézet

A `/random-idezet` oldal a belső oldalak felső menüjéből és mobilmenüjéből
érhető el. A kezdőlap változatlan. Belépéskor minden idézetrekord azonos eséllyel
kerül kiválasztásra; a „Másik idézet” az aktuális rekordot kizárva választ.
Ugyanahhoz a könyvhöz több idézet is tartozhat, és két külön idézete egymás után
is megjelenhet. JavaScript nélkül az első idézet és beleolvasója használható.

### Új idézet hozzáadása

1. Nyisd meg a `_data/quotes.yml` fájlt, és másolj le egy meglévő rekordot.
   Az induló hét rekord teljes kitöltött mintaként is használható:

   ```yaml
   - id: herceg-josnoje-001
     text: "Nekem mindig iszonyú mázlim volt, amikor nem volt szerencsém."
     book_title: "A herceg jósnője"
     book_permalink: /konyvek/josido/a-herceg-josnoje
     preview_permalink: /konyvek/josido/a-herceg-josnoje/beleolvaso
   ```

2. Adj az egész listában egyedi `id` értéket. Ugyanazon könyv következő
   idézete például `herceg-josnoje-002` lehet. A korábbi rekord maradjon meg.
3. A `text` szó szerinti könyvidézet legyen, a `book_title` a könyv címe.
   Csak ellenőrzött, valóban J. Goldenlane-től származó szöveget használj;
   ne találj ki idézetet, és ne vegyél át idegen szerzőtől származó mottót.
4. A `book_permalink` értékét az adott `_books/*.md` fájlból, a
   `preview_permalink` értékét a hozzá tartozó `_previews/*.md` fájlból másold.
   A könyvcím egyszerű szöveg; a könyv útvonala szerkesztői ellenőrzési adat.
   A „Beleolvasok” mindig az adott könyv létező belső beleolvasójára mutasson.
   Ha a könyvnek nincs beleolvasója, a `preview_permalink` a könyv oldala legyen,
   vagyis ugyanaz, mint a `book_permalink`.
   Vásárlási oldal és másik könyv részlete nem megfelelő. A linket ne az
   idézetszövegből képezd.
5. Kizárólag az öt mezőt használd: `id`, `text`, `book_title`, `book_permalink`,
   `preview_permalink`. Az idézetnek nem kell szerepelnie a beleolvasóban.
   A spoilerként vagy cselekményleírásként megjelölt idézeteket hagyd ki.
   A szöveg legfeljebb 1000 Unicode-karakter lehet, a szóközökkel és a megtartott
   bekezdéstörésekkel együtt, a YAML-ból beolvasás után mérve. A pontosan 1000
   karakteres szöveg megengedett; hosszabb szöveget ne rövidíts. Az automatikus
   sortördelést hagyd figyelmen kívül, és ne másolj Moly-metaadatokat a szövegbe.
   Könyvenként azonos szöveg csak egyszer szerepeljen, a meglévő rekordokat is
   figyelembe véve.
6. YAML-ban szóközökkel húzz be, tabulátort ne használj. Dupla idézőjeles
   szövegben a belső idézőjelet `\"`, a visszaperjelet `\\` alakban írd.
   Többsoros idézethez `text: |-` használható, alatta behúzott sorokkal:

   ```yaml
     text: |-
       Nekem mindig iszonyú mázlim volt, amikor nem volt szerencsém.
       Tulajdonképpen ez a történet erről szól.
   ```

   A sortörések a megjelenítésben megmaradnak; az idézet szövege nem HTML-kód.
7. Mentés után ellenőrizd: nincs üres szöveg vagy ismételt ID, a könyvcím és
   mindkét útvonal helyes, a beleolvasó (ha van) a megadott könyvhöz tartozik, a szöveg
   nem üres és legfeljebb 1000 Unicode-karakter hosszú. Futtasd az idézetellenőrzést
   és a helyi buildet, majd böngészőben próbáld ki a
   váltást, a beleolvasó-linket és a mobilmenüt.

### Idézetellenőrzések

A repó gyökeréből futtasd:

```powershell
ruby handoff/tests/validate-quotes.rb
ruby handoff/tests/quote-schema.test.rb
node handoff/tests/random-idezet.test.cjs
bundle exec jekyll build
bundle exec ruby handoff/tests/quotes-rendered.test.rb
```

Az adatellenőrzés a YAML-t, az egyedi azonosítókat, az öt kötelező mezőt,
a nem üres szöveget, az 1000 Unicode-karakteres korlátot és a könyv–beleolvasó
párosítást vizsgálja. A tesztek ellenőrzik a hosszkorlát határait, a hibás
adatok elutasítását, a véletlen választást és a build szöveg–cím–link egyezését.
Az ellenőrzések nem készítenek commitolandó JSON- vagy naplófájlt.

### Helyi futtatás

A munkakönyvtár gyökerében, elérhető Ruby és Bundler mellett:

```powershell
bundle install
bundle exec jekyll build
bundle exec jekyll serve --host 127.0.0.1
```

Nyisd meg a `http://127.0.0.1:4000/random-idezet` címet. A szerver leállítása
a futtató terminálban `Ctrl+C`. Keskeny, például 375 px-es nézetben is ellenőrizd
a két vezérlőt és a felső mobilmenüt. Egy rekordnál a váltógomb letiltott;
üres adatlistánál magyar tájékoztató jelenik meg, beleolvasó-link nélkül.

Az új útvonalak baseurl-ellenőrzéséhez:

```powershell
bundle exec jekyll build --baseurl /teszt
```

Az új menülink, a beleolvasó és az oldal saját scriptje ekkor `/teszt/` előtagot
kap. A régi oldal gyökérhez kötött linkjeinek általános javítása külön feladat.

A funkció fájljai: `_data/quotes.yml`, `pages/random-idezet.html`,
`assets/javascript/random-idezet.js`, `_sass/_random-idezet.scss`;
a menüpont `_includes/header.html`-ben, a Sass-import `assets/main.scss`-ben van.

Az adatfájl szerkesztése és a helyi build nem publikál. Ennél a fejlesztésnél
minden módosítás helyben marad: commit csak külön kifejezett kérésre készülhet
a feature ágon; push, PR és éles deploy nem része a munkának. A GitHub-élesítést
és a végső merge-et külön, a felhasználó intézi.

## A mobilalkalmazás napi idézete

Az alkalmazás az `/idezetnaptar.json` oldalt olvassa. A `_data/quote_calendar.yml` mondja meg, melyik napon melyik idézet jár; minden telefon ugyanazt kapja. A módosítás a `main` ágba olvasztás után él.

- Hosszabbítás: `node handoff/naptar.cjs --meddig 2028-12-31`. A már beosztott napok nem változnak.
- Új idézetek felvétele vagy törlése után: `node handoff/naptar.cjs --ettol 2027-03-01 --meddig 2027-12-31`. A megadott naptól újraosztja a naptárt, az új idézetekkel az elején, a könyveket keverve: két egymást követő napra, ha lehet, nem jut ugyanaz a könyv. Jövőbeli napot adj meg.
- Kézi nap: írd át a sort, és tedd a végére a `# fix` jelölést, például `"2027-12-24": herceg-josnoje-001 # fix`. Az újraosztás ezt nem írja felül.
- Ellenőrzés: `node handoff/naptar.cjs --check` és `node handoff/tests/naptar.test.cjs`.

Az `/idezetek.json` a korábbi alkalmazásváltozat miatt marad meg.
