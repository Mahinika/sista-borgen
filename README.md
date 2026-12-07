# Sista Borgen 🏰⚔️

Ett incrementellt Android-spel: du försvarar ett medeltidsslott mot en orkhärda.
**Målet: överlev så länge som möjligt.** När muren faller får du borgstenar som
köper permanenta försvarsuppgraderingar till nästa försök.

Spelet är byggt som ett HTML5-spel (Canvas + JS) och körs i en minimal
WebView-inpackning för Android. Samma spelkod kan köras i en webbläsare via en
lokal webbserver.

## Spelregler

### Under striden (guld)
Orkar faller från höger och stormar muren. Din bågskytt skjuter automatiskt,
och du kan **trycka på en ork för att avfyra en extra pil**. På dator kan
mellanslag eller Enter skjuta på närmaste ork. Slagna orkar ger guld som
spenderas i butiken längst ner:

| Uppgradering | Effekt |
|---|---|
| **Pilskada** | +2 skada per pil |
| **Båghastighet** | 8 % snabbare automatiska skott |
| **Dubbelpilar** | +1 pil per salva (upp till 4) |
| **Murverk** | +130 murpoäng & lagning |
| **Guldämbete** | +15 % guld |

Vågor blir allt svårare: snabba orkar dyker upp först, sedan tunga bruttor,
och en **boss** var 110:e sekund efter 150 s.

### Efter nederlaget (borgstenar)
Du får **borgstenar = våg + 2 × antal bosser**. De köper permanenta
uppgraderingar som gäller alla framtida försök:

| Uppgradering | Effekt |
|---|---|
| Tjockare mur | +150 murpoäng |
| Snabb reparation | +0,6 muråterställning/s |
| Erfarna bågskytter | +2 permanent pils skada |
| Tränade händer | 6 % snabbare skott |
| Skatteindrivare | +10 % guld |
| Krigskassa | +30 startguld |
| **Katapult** (lås upp) | sten slår ner var 6:e sekund |
| **Eldmagiker** (lås upp) | eldblixt var 9:e sekund |

Framsteg (borgstenar, bästa tid, nivåer) sparas i `localStorage` när sidan körs
på en stabil webb-origin eller i Android-appen. Om lagring inte kan användas
visar spelet en varning; minnesfallbacken gäller bara tills sidan stängs.

## Projektstruktur

```
sista-borgen/
├── index.html              ← SPELET (markup, stil och spel-loop)
├── game-logic.js           ← testbar ekonomi- och progresslogik
├── tests/                  ← Node-tester för spelregler och lagring
├── android/                ← Android Studio-projekt (WebView-wrapper)
│   └── app/
│       ├── build.gradle    ← kopierar spelkällan till assets vid bygge
│       └── src/main/
│           ├── java/.../MainActivity.java
│           └── res/        ← ikon och resursfiler
├── tools/
│   ├── check_embedded_js.py ← syntaxkontroll av inline-JavaScript
│   └── make_icon.py        ← genererar PNG-reservikoner
├── package.json            ← test- och kontrollkommandon, inga npm-beroenden
├── LICENSE
└── README.md
```

## Kör spelet i webbläsare

Kör via en webbserver i stället för att öppna `index.html` direkt. Det ger en
förutsägbar origin för `localStorage` och undviker att webbläsaren blockerar
lagring för `file://`-sidor.

```bash
python3 -m http.server 8080 --bind 127.0.0.1
# gå till http://localhost:8080
```

## Tester och kontroller

Krav för utvecklingskontroller: Node.js 18+ och Python 3.

```bash
npm test
npm run check
```

`npm run check` syntaxkontrollerar den fristående spelmodulen och JavaScript
som ligger inbäddad i `index.html`. Kontrollerna kräver inga externa npm-paket.

## Bygg Android-APK

### Med Android Studio (enklast)

1. Öppna mappen `android/` i Android Studio.
2. Vänta på Gradle-sync.
3. Välj **Build → Build APK(s)**.
4. APK:en hamnar i `android/app/build/outputs/apk/debug/app-debug.apk`.

### Kommandorad

Projektet innehåller en Gradle-wrapper. Använd den i stället för en global
Gradle-installation:

```bash
cd android
./gradlew :app:assembleDebug
```

Krav: JDK 17 samt Android SDK med platform 34 och build-tools 34.0.0. Android
Studio kan konfigurera SDK-sökvägen automatiskt. Om kommandoraden inte hittar
SDK:n, sätt `ANDROID_HOME` eller skapa `android/local.properties` med exempelvis
`sdk.dir=/sökväg/till/Android/Sdk`.

Installera en debug-APK på en ansluten enhet:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Minsta Android-version: **8.0 (API 26)**.

## Signerad release och Google Play

Releasebygget använder följande miljövariabler för signering:

```bash
export ANDROID_KEYSTORE_PATH=/säker/sökväg/release.keystore
export ANDROID_KEYSTORE_PASSWORD='...'
export ANDROID_KEY_ALIAS='...'
export ANDROID_KEY_PASSWORD='...'

cd android
./gradlew :app:assembleRelease :app:bundleRelease \
  -PversionName=1.2.3 -PversionCode=1002003
```

Lägg aldrig keystore-filer eller lösenord i Git. `versionCode` måste öka för
varje Play-release. CI använder taggar på formen `vMAJOR.MINOR` eller
`vMAJOR.MINOR.PATCH` och räknar automatiskt ut ett versionsnummer från taggen.

GitHub Actions bygger debug-APK:n för pull requests och `main`. För en signerad
release behöver repositoryt följande Actions-secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

När de är konfigurerade kan en tagg som `v1.2.3` pushas. Workflowen bygger då
både en signerad APK och ett App Bundle, laddar upp dem som artefakter och
skapar GitHub Release med APK:n. Utan dessa secrets stoppas releasejobbet
medvetet i stället för att publicera en debug- eller osignerad APK.

## Licens

MIT. Se [`LICENSE`](LICENSE).
