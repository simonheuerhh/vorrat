// Zugangsdaten zu eurer Supabase-Datenbank.
// Beide Werte findest du in Supabase unter: Project Settings → API.
// Der "anon public"-Schlüssel darf öffentlich sein; geschützt werden die Daten
// durch die Regeln aus supabase-setup.sql (nur eure zwei E-Mail-Adressen).
//
// Solange hier nichts eingetragen ist, läuft die App im Demo-Modus:
// Daten bleiben dann nur auf dem jeweiligen Handy.
window.VORRAT_CONFIG = {
  supabaseUrl: "",      // z. B. "https://abcdefgh.supabase.co"
  supabaseAnonKey: ""   // langer Schlüssel, beginnt meist mit "eyJ"
};
