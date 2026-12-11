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
| `hangul` | written form |
| `pronounced` | standard pronunciation (표준 발음) in Hangul, e.g. 태권도 → 태꿘도 |
| `syllables` | sound ids for each syllable of `pronounced` |
| `ipa` | IPA, syllables separated by `.` |
| `roman` / `rr` | spelling common in clubs / official Revised Romanization |
| `meaning`, `note` | English and Danish text; `note` explains any sound change |
| `audio` | optional recorded clip under `frontend/static/` |

`curriculum.spec.ts` checks that the letters of each pronounced syllable match the letters of its sounds, and that the IPA is built from the sounds' IPA. It catches most typos.

## Audio

No recordings are included yet. Playback uses the device's Korean (`ko-KR`) speech synthesis voice, which is available on most phones, macOS and Windows. The app warns when no Korean voice is installed. To use a real recording for a term, add the file under `frontend/static/audio/` and set `"audio": "audio/<file>.mp3"` on the term; it then takes priority over speech synthesis.

Grades are not attached to terms yet, because kup curricula differ between federations and clubs.
