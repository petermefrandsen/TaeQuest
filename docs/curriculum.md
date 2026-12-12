# Curriculum data

The theory trainer's content lives in `frontend/src/lib/curriculum/` as versioned JSON. When the API exists, these files are the seed for the `Techniques`/`Questions` tables in [database.md](database.md).

## Sounds (`sounds.json`)

One entry per Korean letter *in a given context*, because a letter can sound different depending on where it is. For example ㄱ is:

| id | context | IPA | English | Danish |
| --- | --- | --- | --- | --- |
| `g` | start of a word | [k] | s**k**ate | **g**å |
| `g-voiced` | between voiced sounds | [g] | a**g**o | **g**å (softer) |
| `k-final` | end of a syllable | [k̚] | ba**ck**pack | ta**k** |

Each sound has an example word per language. The letters in `[brackets]` are highlighted. `approx: true` marks a close-but-not-exact match, and `tip` says how to adjust. When a language has no usable match (e.g. Danish has no tapped r), `word` is empty and the tip explains how to make the sound.

Danish is a good fit for Korean plain consonants: Danish b, d, g at the start of a word are voiceless and unaspirated, just like Korean ㅂ, ㄷ, ㄱ, while Danish p, t, k are aspirated like ㅍ, ㅌ, ㅋ.

## Terms (`terms.json`)

| field | meaning |
| --- | --- |
| `hangul` | written form; words of a multi-word name are separated by single spaces |
| `pronounced` | standard pronunciation (표준 발음) in Hangul, e.g. 태권도 → 태꿘도, with spaces in the same places |
| `syllables` | sound ids for each syllable of `pronounced` |
| `ipa` | IPA, syllables separated by `.` |
| `roman` / `rr` | spelling common in clubs / official Revised Romanization |
| `meaning`, `note` | English and Danish text; `note` explains any sound change |
| `audio` | optional recorded clip under `frontend/static/` |
| `grade` | kup grade (10 to 1) at which the DTaF pensum introduces the term |
| `dan` | dan grade (1 to 6) at which the DTaF black-belt pensum introduces the term |
| `dtaf` | the DTaF pensum's own spelling, when it differs from `roman` |
| `verify` | set when an instructor should confirm the Hangul or pronunciation; says what to check |

`curriculum.spec.ts` checks that the letters of each pronounced syllable match the letters of its sounds, and that the IPA is built from the sounds' IPA. It catches most typos.

## Audio

No recordings are included yet. Playback uses the device's Korean (`ko-KR`) speech synthesis voice, which is available on most phones, macOS and Windows. The app warns when no Korean voice is installed. To use a real recording for a term, add the file under `frontend/static/audio/` and set `"audio": "audio/<file>.mp3"` on the term; it then takes priority over speech synthesis.

## DTaF pensum

`grade` follows Dansk Taekwondo Forbund's kup pensum (T-Pensum, updated 3 January 2018, from taekwondo.dk). The pensum spells Korean by ear in Latin letters and has no Hangul, so the Hangul comes from the Kukkiwon names for each technique, and `roman` keeps DTaF's spelling so students recognise it. `dan` follows the black-belt pensum (P-Pensum, updated 18 March 2013) in the same way; its written theory test, board breaking and course requirements are not terms and are left out. The app's grade picker shows one kup or dan grade at a time, only the terms introduced at that grade. The quiz can instead take every grade from 10. kup up to and including the chosen one.

Terms where the Hangul or pronunciation is a judgement call carry `verify`, and the app marks them for an instructor to check. Terms we could not identify with confidence are left out (for example "Toga-nim", "Jijjigki" and "Na-chooeo-seogi").

Sound files from other taekwondo sites must not be copied, linked or shipped: we only have permission to use them for our own learning.
