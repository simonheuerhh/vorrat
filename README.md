# Vorratskammer

Web-App für den Lebensmittelbestand im Haushalt, gebaut für das iPhone und als App auf dem Home-Bildschirm nutzbar.

- Einkauf in einem Rutsch eintragen: `4 Äpfel, Milch, 500g Hack, 2 Pck Nudeln`
- Lagerort und Haltbarkeit werden automatisch vorgeschlagen (Kühlschrank, Gefrierfach, Regal, Schrank)
- Verbrauchen per Tipp (`−1` / `weg`), Lagerort nachträglich ändern
- Gemeinsamer Bestand für zwei Personen über Supabase, Live-Abgleich

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Oberfläche und Gestaltung |
| `app.js` | Logik (Eingabe, Haltbarkeit, Speichern) |
| `products.js` | Produktliste mit Haltbarkeit je Lagerort – hier Produkte ergänzen |
| `config.js` | Supabase-Zugang (leer = Demo-Modus, nur lokal) |
| `supabase-setup.sql` | Tabellen und Zugriffsregeln für Supabase |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installierbar und offline lesbar |

## Einrichtung

1. **Supabase**: Projekt anlegen → *SQL Editor* → Inhalt von `supabase-setup.sql` einfügen (vorher eure zwei E-Mail-Adressen eintragen) → *Run*.
2. **Konten**: *Authentication → Users → Add user* (mit Passwort, „Auto confirm“) – je eins pro Person.
3. **Registrierung sperren**: *Authentication → Sign In / Providers* → „Allow new users to sign up“ ausschalten.
4. **Zugang eintragen**: *Project Settings → API* → URL und `anon public`-Schlüssel in `config.js` eintragen.
5. **GitHub Pages**: Repository → *Settings → Pages* → Branch `main`, Ordner `/ (root)`.
6. **iPhone**: Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“ → in der App anmelden.

Nach Änderungen an der App in `sw.js` die `VERSION` erhöhen, damit die Handys die neue Version laden.
