# C1 Mastery

Dein persönlicher Lernraum zur Vorbereitung auf die Goethe-C1-Prüfung – mit deutschsprachigen Lesetexten, arabischen Übersetzungshilfen und interaktiven Lernfunktionen.

## Lernkonzept

- 24 thematische Bereiche mit jeweils drei generierten C1-Artikeln sowie einem eigenen Bereich für Digitalisierung
- C1-Wortschatz mit arabischer Bedeutung, Beispielsätzen und ergänzenden grammatischen Angaben
- Arabische Satzübersetzungen zu den Lesetexten, abschnittsweise zugeordnet
- Redemittel, komplexe Satzstrukturen und interaktive Verständnisfragen
- Persönlicher Lernfortschritt, Quizversuche und zuletzt geöffnete Artikel
- Gespeicherte Wörter und wiederkehrende Sprachübungen

## Aktueller technischer Stand

Die Anwendung ist eine React-/TypeScript-/Vite-Webseite. Der Lernfortschritt, Quizdaten, gespeicherte Wörter, Sprachübungen und die gewählte Darstellung werden lokal im Browser gespeichert. Es gibt derzeit keine Benutzerkonten oder serverseitige Synchronisierung; Browserdaten sind daher nicht automatisch auf anderen Geräten verfügbar.

Die Inhalte liegen überwiegend in `src/articles/` und `src/data/`. Die generierten Themenartikel und ihre Übersetzungszuordnungen befinden sich in `src/articles/generated.ts`. Die interaktive Wort- und Satzansicht ist in `src/components/InteractiveSentence.tsx` implementiert; die Hauptnavigation, Ansichten und lokale Fortschrittsverwaltung liegen in `src/App.tsx`.

## Qualitätssicherung

Die Inhalte und Funktionen werden schrittweise geprüft. Insbesondere werden die inhaltliche Übereinstimmung der deutschen Sätze mit den arabischen Übersetzungen, die Zuordnung der Übersetzungen zu den richtigen Sätzen, die Zuverlässigkeit grammatischer Angaben und die Aussagekraft der Verständnisfragen fortlaufend kontrolliert. Nicht verifizierte sprachliche Angaben sollen nicht durch Vermutungen ersetzt werden.

## Lokal starten

```bash
npm install
npm run dev
```

Production-Build:

```bash
npm run build
```

Stack: React 18, TypeScript und Vite. Die Speicherung erfolgt lokal im Browser; Backend, Benutzerkonten und geräteübergreifende Synchronisierung sind noch nicht integriert.
