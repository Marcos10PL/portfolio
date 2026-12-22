# Portfolio

Next.js (App Router), next-intl, WebGL bez bibliotek. Uruchomienie: `pnpm install`, potem `pnpm dev`.

## Gdzie co jest

| Chcę zmienić | Plik |
| --- | --- |
| teksty PL i EN | `src/messages/*.json` |
| projekty i zrzuty | `src/data/projects.ts`, zdjęcia w `src/images/projects` |
| technologie | `src/data/skills.ts`, ikony w `public/tech-icons.svg` |
| doświadczenie | `src/data/experience.ts` |
| mail, GitHub, LinkedIn | `src/data/contact.ts` |
| kolory i fonty | `src/style/base.css` |
| wygląd sekcji | `src/style/<sekcja>.css` |

## Jak działa niebo

`components/space/sky.tsx` wystawia płótno, a `lib/space/sky.ts` rysuje na nim klatki.

1. `letters.ts` losuje punkty z wnętrza liter imienia. Tam siedzą cząsteczki na starcie.
2. `trail.ts` mierzy elementy strony i wyznacza trasę smugi od imienia do adresu e-mail.
3. Przy przewijaniu `sky.ts` wycina z trasy 40 punktów i wysyła je do shadera.
4. `shaders.ts` przesuwa każdą cząsteczkę z litery do smugi.
5. `headings.ts` zapala tytuły, gdy smuga przez nie przelatuje.

Trasa korzysta z atrybutów `data-trail*` w JSX-ie. Każdy `data-trail-heading` potrzebuje
jednego `data-trail-gap`: bloku, pod którym jest puste miejsce przed tym tytułem.
Nowa sekcja z takim tytułem to też nowa para, a o wyjątkach na trasie (przejście między
dużymi projektami, finał przy kontakcie) decyduje `buildTrail`.
