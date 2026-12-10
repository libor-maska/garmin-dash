# Garmin Export Dashboard: plán projektu a učení Claude Code

Cíl: postavit Garmin Export Dashboard a naučit se při tom pracovat s AI tak, jak to dnes chtějí firmy, tedy rychle dodávat kvalitní kód, rozumět mu a vědět, kdy AI nepoužít. Certifikáty z Anthropic Academy přijdou až na konci jako potvrzení toho, co už umím.

---

## 1. Pravidla práce

### Role

| Já                                  | Claude                                       |
| ----------------------------------- | -------------------------------------------- |
| Architektura, stack, datový model   | Boilerplate, opakující se kód, UI komponenty |
| Review každého diffu                | Testy, refaktoring, hledání v kódu           |
| Těžká logika označená **[SÁM]**     | Review mého kódu, nápovědy, vysvětlení       |
| Rozhodnutí o bezpečnosti a soukromí | Návrhy a varování                            |

### Smyčka pro každý úkol

1. **Explore:** Claude nejdřív čte a shrnuje, nic nepíše.
2. **Plan:** plan mode (Shift+Tab). Plán si přečtu a opravím.
3. **Implement:** až po schválení plánu.
4. **Verify:** build, testy, typecheck, u UI screenshot. Bez ověření úkol není hotový.
5. **Review:** projdu `git diff`. **Co nechápu, to necommituju.**
6. **Commit:** malý commit s jasnou zprávou, pak `/clear`.
7. **Poučení:** když Claude udělá chybu, která se může opakovat, doplním pravidlo do CLAUDE.md.

### Zásady

- Jeden úkol = jedna konverzace = jeden commit (nebo pár commitů).
- Práce ve větvích, do `main` přes pull request (od fáze 6).
- **Soukromí:** reálný export nikdy nedávám do repa ani Claudovi. Claude dostává jen malé anonymizované fixtures (`fixtures/`), reálná data jsou v `data/` a ta je v `.gitignore`.

---

## 2. Jak pracovat SÁM (jen úkoly [SÁM])

**Většinu kódu (zhruba 85–90 %) píše Claude.** Tahle sekce platí jen pro pár úkolů označených **[SÁM]**: první parser, normalizaci, slučování časových řad a agregaci pro heatmapu. V nich je jádro logiky, kterému musím rozumět do detailu, a jsou to moje příklady na pohovor. V těchto úkolech je Claude mentor, ne autor.

### Postup

1. **Pochopit problém na papíře.** Jaký je vstup, jaký výstup a jaké jsou okrajové případy. Nakreslím si to.
2. **Napsat testy jako první.** Konkrétní vstupy a očekávané výstupy, včetně okrajových případů.
3. **Implementovat.** Dokumentace (MDN, TypeScript docs) je povolená, AI ne.
4. **Ladit debuggerem.** Breakpointy v prohlížeči nebo VS Code, `console.log`, čtení chyb. Ne „Claude, proč to nefunguje“.
5. **Timebox.** Když jsem zaseknutý 30–45 minut, můžu si říct o **nápovědu, ne řešení** (prompt níže).
6. **Review od Clauda** (prompt níže). Opravy dělám já.
7. **Zápis.** 2–3 věty do `docs/decisions.md`: co jsem řešil, proč takhle a co mě překvapilo.

### Jak nastavit Clauda, aby mi nepsal kód

- V Claude Code přepnout `/output-style` na **Learning**. Claude pak nechává části kódu k napsání mně.
- Nebo na začátku konverzace dát mentorský prompt:

> Pracuju na úkolu [X] sám. NEPIŠ ani NEUPRAVUJ žádný kód. Odpovídej otázkami a nápovědami, jako mentor. Nápovědy dávej postupně, od nejobecnější po konkrétnější, a další úroveň jen když o ni požádám.

- Prompt na review:

> Zreviewuj můj kód v [soubor]. Nic neopravuj. Vypiš problémy seřazené podle závažnosti (správnost → okrajové případy → výkon → čitelnost) a u každého vysvětli princip, ne hotové řešení.

---

## 3. Krok za krokem

Lineární postup od nuly po hotový projekt. U každého kroku je fáze (podrobnosti v sekci 4).

### Teď hned (Fáze 0)

1. **Vyžádat export:** garmin.com → Account → Data Management → Export Your Data → Request Data Export. Přijde e-mail s odkazem (může trvat i několik dní).
2. **Rozhodnout framework** (React, nebo Svelte) **a knihovnu na grafy** (ECharts, nebo jiná) a zapsat proč. Zatím do poznámek, v kroku 7 to přenesu do `docs/decisions.md`.
3. **Založit veřejné repo** `garmin-dash` na GitHubu (prázdné, bez README a .gitignore).
4. **Pokračovat v kurzu** _Claude Code in action_ (lekce průběžně, dokud nedorazí export).

### Kostra projektu (Fáze 1), lze začít i bez exportu

5. Lokálně vytvořit projekt:
   ```
   npm create vite@latest garmin-dash -- --template react-ts   (nebo svelte-ts)
   cd garmin-dash
   npm install
   git init
   git remote add origin <url repa>
   ```
   (Každý příkaz zvlášť: Windows PowerShell 5.1 nezná `&&`.)
6. Do `.gitignore` přidat `data/` a `*.zip`. **Ještě před prvním commitem.** Pak první commit a push.
7. Vytvořit složky `docs/`, `fixtures/`, `data/` a soubory `docs/decisions.md` a `docs/log.md`. Zkopírovat tenhle plán do `docs/plan.md` a rozhodnutí z kroku 2 do `docs/decisions.md`.
8. Spustit `claude` v kořeni projektu. První úkol pro Clauda: „Přidej ESLint, Prettier a Vitest, nastav skripty `lint`, `typecheck`, `test`. Nejdřív plán.“ (smyčka ze sekce 1)
9. Spustit `/init`, pak **ručně upravit CLAUDE.md**: architektura (worker → parser → normalizace → model → UI), příkazy, konvence, pravidlo „nikdy nečti `data/`“. CLAUDE.md je ale jen doporučení, proto zákaz **vynutit** v `.claude/settings.json`:
   ```json
   { "permissions": { "deny": ["Read(./data/**)"] } }
   ```
   Ověřit, že Claude `data/` opravdu přečíst nemůže. Commit.
10. **Poslat CLAUDE.md na review mentorovi** (Claude v chatu).

### Data (Fáze 0 + 1), až dorazí export

11. Rozbalit export do `data/`. **[SÁM]** projít složky a zapsat `docs/export-format.md` (soubory, pole, jednotky, formáty času).
12. **[SÁM]** Navrhnout TypeScript typy datového modelu (`src/model/types.ts`).
13. **[SÁM]** Vyrobit anonymizované fixtures: z každého důležitého souboru pár záznamů do `fixtures/`, bez e-mailu, ID a GPS. **Pozor na názvy souborů:** Garmin do nich dává e-mail nebo uživatelské jméno, takže přejmenovat i soubory, ne jen obsah. Zabalit je do `fixtures/sample-export.zip` se stejnou strukturou složek jako originál.
14. **[CC]** Worker: rozbalení ZIPu přes `fflate` a vyhledání souborů podle regexu. Regex nesmí spoléhat na přesný název, protože se liší podle uživatele (hledat podle přípony, např. `summarizedActivities.json$`). Rozbalovat jen soubory, které odpovídají regexu, a FIT zatím přeskočit. Můj export má ~30 MB za dva roky, takže paměť problém není, ale exporty jiných lidí s dlouhou historií a FIT soubory můžou mít stovky MB. Ověřit nad `sample-export.zip`.
15. **[SÁM]** Parser `summarizedActivities` + testy. Pak review od Clauda.

### Parsery (Fáze 2)

16. **[CC]** Nastavit permissions: povolit `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. (V terminálu přes `/permissions`, v desktopové aplikaci přímo v `.claude/settings.json`.)
17. **[CC]** Nastavit hook, ať se po každé úpravě souboru spustí typecheck. Testy v hooku ne, zdržovaly by. Pouštějí se v kroku Verify. (V terminálu přes `/hooks`, v desktopové aplikaci v `.claude/settings.json`.)
18. **[CC]** Parsery UDS, spánek, health status, VO2max a zátěž (každý zvlášť, jeden commit na parser, s testy podle vzoru z kroku 15).
19. **[SÁM]** Normalizace jednotek a časů + testy.
20. **[SÁM]** Slučování ~100denních bloků do souvislé řady + testy.
21. **[CC]** Dlouhá úloha: defenzivní parsování a pokrytí testy u všech parserů. Nechat běžet a průběžně řídit.
22. Dodělat kurz _Claude Code in action_.

### Skills (Fáze 3)

23. Projít kurz _Introduction to agent skills_.
24. **[CC]** Vytvořit skill `new-parser` (`.claude/skills/new-parser/SKILL.md`) podle toho, jak vznikaly parsery v kroku 18.
25. Otestovat ho na novém parseru (např. osobní rekordy nebo vybavení). Když něco vynechá, opravit skill, ne kód.
26. **[CC]** Skill `new-dashboard-section`.

### Dashboard (Fáze 4)

27. Projít kurz _Introduction to subagents_.
28. **[CC]** Přes `/agents` vytvořit subagenta `reviewer` (kontrola proti CLAUDE.md, výkon, bezpečnost).
29. **[CC]** Upload obrazovka: drag & drop, progress, validace.
30. **[CC]** Přehled (součty, rozpad podle sportu).
31. **[SÁM]** Agregace pro heatmapu, pak **[CC]** její UI.
32. **[CC]** Sekce denní metriky, spánek, fitness metriky (přes skill `new-dashboard-section`).
33. Po každé sekci spustit `reviewer`, opravit nálezy a commitnout.

### Ověřování UI (Fáze 5)

34. Projít kurz _Introduction to MCP_.
35. **[CC]** `claude mcp add playwright npx @playwright/mcp@latest`. Pak úkol: „Otevři aplikaci, nahraj fixtures/sample-export.zip, udělej screenshot a zkontroluj všechny sekce.“
36. **[CC]** E2E test v Playwrightu pro stejný scénář.
37. _(volitelně)_ Kurz _MCP: Advanced topics_ a vlastní MCP server nad daty.

### Produkce (Fáze 6)

38. Projít kurz _The AI-native SDLC playbook_.
39. Od teď pracovat ve větvích a do `main` jen přes pull request.
40. **[CC]** GitHub Actions: lint, typecheck, test, build na každý PR.
41. **[CC]** V Claude Code `/install-github-app`, ať Claude reviewuje pull requesty.
42. Napojit repo na Cloudflare Pages (nebo Vercel), aby každý PR měl náhled a `main` se nasazoval automaticky.
43. **[SÁM]** Bezpečnostní kontrola: CSP, žádné trackery, v DevTools → Network ověřit, že se při zpracování nic neodesílá.
44. **[CC]** Onboarding stránka (jak si vyžádat export).

### Dokončení (Fáze 7 + portfolio)

45. README se screenshoty, architekturou a privacy-first přístupem.
46. Článek na osobní web: co psal Claude, co já a proč, co nefungovalo (podklad: `docs/decisions.md` a `docs/log.md`).
47. Přidat projekt na osobní web (odkaz na demo i repo).
48. Projít všechny kurzy znovu a udělat quizy. Certifikáty přidat na LinkedIn a web.
49. Další verze podle chuti (FIT soubory a mapa, IndexedDB, wrapped).

---

## 4. Fáze projektu

Legenda: **[SÁM]** = píšu sám · **[CC]** = s Claude Code · 🎓 = co trénuju z kurzů

### Fáze 0: Příprava bez AI

- [ ] Vyžádat export z Garmin Connect (může trvat i několik dní)
- [ ] **[SÁM]** Ručně projít strukturu exportu a zapsat do `docs/export-format.md`, které soubory a pole jsou důležité, v jakých jednotkách a formátu času jsou
- [ ] **[SÁM]** Vybrat framework (React / Svelte) a knihovnu na grafy a zapsat důvod (v kroku 7 přenést do `docs/decisions.md`)
- [ ] **[SÁM]** Navrhnout datový model (TypeScript typy) na papíře
- [x] Založit veřejné repo na GitHubu

🎓 Kdy LLM nepoužít: porozumění doméně a datům je moje práce.

### Fáze 1: Kostra projektu a CLAUDE.md

- [ ] **[CC]** Vite + TypeScript + framework, ESLint, Prettier, Vitest
- [ ] **[CC]** `/init` a pak **[SÁM]** ruční úprava CLAUDE.md (architektura, příkazy, konvence, zákazy, pravidla pro soukromí)
- [ ] **[CC]** Vynutit zákaz čtení `data/` přes `deny` v `.claude/settings.json`
- [ ] **[SÁM]** Vytvořit anonymizované fixtures ze svého exportu (pár malých JSONů, anonymizovat i názvy souborů)
- [ ] **[CC]** Rozbalení ZIPu přes `fflate` ve Web Workeru a vyhledání souborů podle regexu (nezávisle na uživateli v názvu, rozbalovat jen potřebné soubory)
- [ ] **[SÁM]** Parser `summarizedActivities` (první parser píšu sám, aby byl vzorem pro ostatní)

🎓 _Claude Code 101_: CLAUDE.md, smyčka explore → plan → implement → verify, kontext a `/clear`.

### Fáze 2: Parsery a testy

- [ ] **[CC]** Parsery: UDS (denní souhrny), spánek, health status, VO2max a zátěž
- [ ] **[CC]** Testy ke každému parseru nad fixtures, včetně chybějících polí
- [ ] **[SÁM]** **Normalizace:** jednotky (cm → km, m/s → tempo), časy (epoch ms, GMT vs. lokální)
- [ ] **[SÁM]** **Slučování ~100denních bloků** do souvislé časové řady (duplicity, mezery, překryvy)
- [ ] **[CC]** Nastavit permissions (povolit `npm test`, `npm run build` bez ptaní)
- [ ] **[CC]** Hook: po každé úpravě se spustí typecheck (testy až ve Verify)
- [ ] **[CC]** Dlouhá úloha bez zásahu: „Doplň defenzivní parsování všech parserů a dotáhni pokrytí testy, ověřuj průběžně.“

🎓 _Claude Code in action_: verify, hooks, permissions, řízení dlouhých úloh.

### Fáze 3: Skills pro opakující se práci

- [ ] **[CC]** Skill `new-parser`: postup soubor → typ → parser → normalizace → test → registrace
- [ ] **[CC]** Skill `new-dashboard-section`: postup komponenta → graf → skrytí sekce, když chybí data
- [ ] Ověřit, že nový parser přes skill dodrží konvence bez dalšího vysvětlování

🎓 _Introduction to agent skills_.

### Fáze 4: Dashboard (MVP)

- [ ] **[CC]** Upload: drag & drop, progress bar, validace, že jde o Garmin export
- [ ] **[CC]** Přehled: počty, km, hodiny, kalorie, rozpad podle sportu
- [ ] **[SÁM]** Agregace pro heatmapu (den → intenzita), UI pak **[CC]**
- [ ] **[CC]** Denní metriky, spánek, fitness metriky (grafy)
- [ ] **[CC]** Subagent `reviewer`: kontroluje diff proti CLAUDE.md, výkon (velké exporty) a bezpečnost
- [ ] **[CC]** Subagent na průzkum: „Zjisti, jak ECharts zvládá 5 let denních dat“ (výsledek do `docs/`)

🎓 _Introduction to subagents_.

### Fáze 5: Ověřování UI a MCP

- [ ] **[CC]** Napojit Playwright MCP: Claude si sám otevře aplikaci, nahraje fixture ZIP, udělá screenshot a zkontroluje výsledek
- [ ] **[CC]** E2E test: upload, pak dashboard se všemi sekcemi
- [ ] _(volitelně)_ Vlastní MCP server nad zpracovanými daty („kolik jsem naběhal v říjnu?“) jako cvičení z MCP SDK

🎓 _Introduction to MCP_ (a případně _MCP: Advanced topics_).

### Fáze 6: Produkce a SDLC

- [ ] **[CC]** GitHub Actions: lint, typecheck, testy, build na každý PR
- [ ] **[CC]** Claude review na pull requesty (GitHub Action)
- [ ] **[CC]** Deploy na Cloudflare Pages / Vercel s náhledem pro každý PR
- [ ] **[SÁM]** Bezpečnostní kontrola: CSP hlavičky, žádné odesílání dat, žádné externí trackery. Ověřit v DevTools → Network, že se nic neposílá.
- [ ] **[CC]** Onboarding stránka: jak si vyžádat export a proč to trvá

🎓 _The AI-native SDLC playbook_.

### Fáze 7: Další verze (podle chuti)

- [ ] FIT soubory a mapa tras (Leaflet / MapLibre)
- [ ] Detail aktivity (tep, tempo, převýšení)
- [ ] IndexedDB cache
- [ ] Porovnání období, „wrapped“

---

## 5. Certifikáty

Kurzy procházím **průběžně**, vždy těsně před nebo během fáze, ke které patří (viz 🎓 v sekci 4). Na konci je projdu znovu a udělám quizy.

| Kurz                         | Fáze          | Hotovo |
| ---------------------------- | ------------- | ------ |
| Claude Code 101              | 1             | ✅     |
| Claude Code in action        | 2             | ☐      |
| Introduction to agent skills | 3             | ☐      |
| Introduction to subagents    | 4             | ☐      |
| Introduction to MCP          | 5             | ☐      |
| MCP: Advanced topics         | 5 (volitelně) | ☐      |
| The AI-native SDLC playbook  | 6             | ☐      |

---

## 6. Výstupy do portfolia

- [ ] Živé demo (bez registrace, vyzkouší si ho kdokoli)
- [ ] README: screenshoty, architektura, privacy-first přístup
- [ ] Veřejný `CLAUDE.md` a složka `.claude/` (skills, agenti, hooks) jako důkaz, že s AI umím pracovat
- [ ] Článek na osobní web: „Jak jsem postavil Garmin dashboard s Claude Code“. Co psal Claude, co já a proč, co nefungovalo.
- [ ] `docs/decisions.md` jako podklad k článku i k pohovorům

---

## 7. Deník

Po každém sezení jeden řádek do `docs/log.md`:

```
2026-12-12 | Fáze 1 | Kostra + CLAUDE.md | Claude ignoroval konvenci X → doplněno do CLAUDE.md
```
