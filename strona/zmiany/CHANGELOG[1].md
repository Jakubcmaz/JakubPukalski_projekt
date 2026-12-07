# 📜 Changelog — ADCC Champions Ranking

Wszystkie istotne zmiany w projekcie są opisane w tym pliku.
Format wzorowany na [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/), wersjonowanie w stylu [SemVer](https://semver.org/lang/pl/) (`większa.mniejsza.poprawka`).

> Numer `?v=…` przy plikach CSS i JS w `index.html` służy tylko do odświeżania pamięci podręcznej przeglądarki i **nie jest** wersją aplikacji.

---

## [1.6.0] — 2026-11-30 · ⭐ Obserwowani, filtr kraju i cofanie zmian

### Dodano
- **Obserwowani zawodnicy** — gwiazdka ☆/★ przy nazwisku oraz filtr „Tylko obserwowani”. Lista zapisuje się w przeglądarce i przetrwa odświeżenie strony.
- **Filtr klubu/kraju** (lista rozwijana) — działa razem z pozostałymi filtrami i zapisuje się w adresie strony (`#cty=Polska`).
- **Cofnij ostatnią zmianę** w panelu administratora — przywraca stan sprzed ostatniego zapisu, usunięcia, wczytania kopii lub przywrócenia danych początkowych (jeden poziom, w obrębie otwartej sesji).
- **Losowy zawodnik** — przycisk otwierający kartę przypadkowego zawodnika.
- **Skrót klawiszowy `/`** — przenosi do widoku rankingu i ustawia kursor w wyszukiwarce.
- **Wydruk** — czytelna, jasna wersja rankingu do druku (bez przycisków, zakładek, panelu administratora i stopki).

### Zmieniono
- „Wyczyść filtry” zeruje też filtr kraju i filtr obserwowanych.

---

## [1.5.0] — 2026-11-30 · 🧭 Zakładki, karty zawodników i statystyki

### Dodano
- **Nawigacja z zakładkami**: Ranking · Edycje · Statystyki.
- **Karta zawodnika** — kliknięcie nazwiska (w rankingu i w edycjach) otwiera okno z krajem, pozycją w rankingu, liczbą złotych/srebrnych/brązowych medali, chronologią zwycięstw i linkiem do Wikipedii. Zamykanie: przycisk ✕, klawisz Esc lub kliknięcie w tło.
- **Widok „Edycje”** — mistrzowie według roku i kategorii (od najnowszej edycji), z przejściem do karty zawodnika.
- **Widok „Statystyki”** — wykresy słupkowe: najwięcej złotych medali, złote medale według kraju i w kolejnych edycjach. Wszystko liczone na bieżąco z danych, więc zmiany z panelu administratora odświeżają widoki od razu.

### Zmieniono
- Nazwiska w tabeli rankingu są teraz przyciskami otwierającymi kartę zawodnika.

---

## [1.4.0] — 2026-11-30 · 🏆 Mistrzowie ADCC 2026

### Dodano
- **Mistrzowie ADCC 2026** (Kraków, 12–13 września 2026):
  - mężczyźni: Kennedy Maciel (−66 kg), Magomed Dzharbaev (−77 kg), Pawel Jaworski (−88 kg), Luke Griffith (−99 kg), Victor Hugo (+99 kg),
  - kobiety: Jasmine Rocha (−60 kg), Ana Carolina Vieira (−65 kg), Helena Crevar (+65 kg).
- **Felipe Pena** — trzeci tytuł (kategoria absolutna 2026), razem 3 złote medale.
- Osobne kategorie kobiece z przedrostkiem „Kobiety”, żeby nie mieszały się z męskimi w filtrze kategorii.
- **Jednorazowa migracja danych startowych** — nowe dane trafiają także do baz już zapisanych w przeglądarce, bez nadpisywania zmian z panelu administratora.

### Uwagi
- Dodano wyłącznie złote medale (mistrzów). Srebrni i brązowi medaliści 2026 nie są jeszcze w danych.
- Zawodnik usunięty z danych startowych wróci jednorazowo przy migracji.

---

## [1.3.0] — 2026-11-30 · 🔗 Linki do Wikipedii

### Dodano
- Link **„Wikipedia”** pod nazwiskiem każdego zawodnika. Domyślnie prowadzi do wyszukiwania w angielskiej Wikipedii po nazwisku (od razu do artykułu, jeśli istnieje artykuł o takim tytule).
- Pole **„Link do Wikipedii”** w panelu administratora — własny adres (`https://…`) zastępuje wyszukiwanie. Adres bez `https://` jest odrzucany.
- Adres Wikipedii zapisuje się w kopii zapasowej JSON i trafia do kolumny **Wikipedia** w eksporcie CSV.

### Znane ograniczenia
- Domyślne linki nie są sprawdzone osobno dla każdego zawodnika — dla osób bez własnego artykułu zobaczysz wyniki wyszukiwania.

---

## [1.2.0] — 2026-11-30 · 📱 Telefon, filtry i eksport

### Dodano
- **Układ kart na telefonie** (szerokość do 600 px) zamiast przewijanej tabeli; wyróżnienie trzech pierwszych miejsc zostaje.
- Przycisk **„Wyczyść filtry”** — zeruje wyszukiwanie, rok, kategorię i sortowanie.
- **Eksport CSV** aktualnie widocznej listy (separator `;`, kodowanie UTF-8 z BOM — poprawne polskie znaki w Excelu).
- **Filtry w adresie strony** (np. `#q=gracie&srt=name`) — link odtwarza ten sam widok.
- **Ranking krajów** — rozwijany panel ze złotymi medalami i liczbą zawodników według kraju.

---

## [1.1.1] — 2026-11-30 · 🛠️ Poprawki przywracania z kopii

### Naprawiono
- Komunikaty z przywracania pojawiają się teraz **tuż przy przyciskach**, a nie w innej sekcji panelu.
- Pole wyboru pliku nie używa już atrybutu `hidden` (pewniejsze działanie m.in. w Safari); wartość pola jest czyszczona dopiero po odczycie pliku.
- Po wyborze pliku od razu widać komunikat „Wczytuję plik…”; jeśli brakuje miejsca na komunikat, strona użyje zapasowego lub zwykłego okna.
- Dodano numer wersji do plików CSS i JS, żeby przeglądarka nie podawała starej wersji z pamięci podręcznej.

---

## [1.1.0] — 2026-11-30 · 🥈 Pełniejszy dorobek i kontrola danych

### Dodano
- **Srebrne i brązowe medale** widoczne małym drukiem pod liczbą złotych (np. „Ag 1 · Br 0”).
- **Podsumowanie w nagłówku**: liczba zawodników, złotych medali i edycji w bazie.
- **Weryfikacja danych historycznych** w panelu administratora — wykrywa błędne lata, brakujące kategorie i więcej niż jednego złotego medalistę w tym samym roku i kategorii.
- **Przywracanie danych z kopii JSON** — sprawdza format pliku, pyta o potwierdzenie i przy błędzie zapisu cofa zmiany.
- Etykiety `aria-label` przy polach wyszukiwania i filtrów (dostępność).

---

## [1.0.0] — wersja wyjściowa

### Funkcje
- Tabela rankingu: pozycja, zawodnik, klub/kraj, złote medale, historia zwycięstw; remisy mają tę samą pozycję.
- Wyróżnienie pierwszych trzech pozycji.
- Wyszukiwarka w czasie rzeczywistym (imię, nazwisko, klub, kraj, rok), filtr roku z walidacją formatu, filtr kategorii, sortowanie (pozycja / nazwisko).
- Panel administratora (hasło demonstracyjne): dodawanie, edycja i usuwanie zawodników z walidacją i ostrzeżeniem o duplikacie, generowanie statystyk medalowych z historią, kopia zapasowa JSON, przywracanie danych początkowych.
- Dane zapisywane w `localStorage` przeglądarki.

---

## 🗺️ Planowane / do rozważenia
- Srebrni i brązowi medaliści ADCC 2026 (po sprawdzeniu przynależności).
- Sprawdzone, bezpośrednie linki do artykułów na Wikipedii dla każdego zawodnika.
- Uzupełnienie i weryfikacja danych historycznych sprzed 2026, w tym mistrzyń z wcześniejszych edycji.
- Zamiana hasła demonstracyjnego panelu na prawdziwe uwierzytelnianie (kod strony jest jawny).
