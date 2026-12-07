# Sista Borgen 🏰⚔️

Ett incrementellt Android-spel: du försvarar ett medeltidsslott mot en orkhärda.
**Målet: överlev så länge som möjligt.** När muren faller får du borgstenar som
köper permanenta försvarsuppgraderingar till nästa försök.

Spelet är byggt som ett HTML5-spel (Canvas + JS) och körs i en minimal
WebView-inpaketning för Android – samma kod fungerar också i valfri webbläsare.

## Spelregler

### Under striden (guld)
Orkar faller från höger och stormar muren. Din bågskytt skjuter automatiskt,
och du kan **trycka på en ork för att avfyra en extra pil**. Slagna orkar ger
guld som spendas i butiken längst ner:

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

Framsteg (borgstenar, bästa tid, nivåer) sparas i `localStorage`.

## Projektstruktur

```
sista-borgen/
├── index.html              ← SPELET (enda källkoden)
├── android/                ← Android Studio-projekt (WebView-wrapper)
│   └── app/
│       ├── build.gradle    ← kopierar index.html → assets vid varje bygge
│       └── src/main/
│           ├── java/.../MainActivity.java
│           └── res/        ← ikon (adaptiv) + resursfiler
├── tools/make_icon.py      ← genererar PNG-reservikoner
└── README.md
```

## Kör spelet i webbläsare

Öppna `index.html` direkt i webbläsaren, eller kör:

```bash
python3 -m http.server 8080
# gå till http://localhost:8080
```

## Bygg Android-APK

### Med Android Studio (enklast)
1. Öppna mappen `android/` i Android Studio
2. Vänta på Gradle-sync
3. **Build → Build APK(s)**
4. APK:en hamnar i `android/app/build/outputs/apk/debug/app-debug.apk`

### Kommandorad

```bash
cd android
echo "sdk.dir=$ANDROID_HOME" > local.properties   # peka på din Android SDK
gradle assembleDebug
```

Krav: JDK 17, Android SDK (platform 34), Gradle 8.x.

### Installera på en enhet

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Minsta Android-version: **8.0 (API 26)**.

## Publicera på Google Play

1. Skapa en **release**-konfiguration i `android/app/build.gradle` med din
   signeringnyckel (se Android-dokumentationen om `signingConfigs`)
2. Bygg `gradle assembleRelease`
3. Följ Googles instruktioner för uppladdning till Play Console

## Licens

MIT – gör vad du vill.
