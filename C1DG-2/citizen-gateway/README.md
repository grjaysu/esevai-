# Citizen 1st Digital Gateway (e-Sevai)

Helps citizens of Tamil Nadu understand government welfare schemes and public services **before** they start an online application: which scheme may suit them, what documents to prepare, and the steps to follow on the official site. Works in **Tamil, English and Tanglish**, with voice input/output in the browser.

**Problem.** Citizens struggle with complicated procedures, unclear guidance, language barriers, not knowing what they are eligible for, understanding required documents, and fear of making mistakes. This was validated through conversations with 5 citizens (see `Evidence.txt` for the official e-Sevai sources the project relies on).

Flask backend + plain HTML/CSS/JS (no frontend framework).

## Run
Easiest (Windows): double-click **`run.bat`**, or in PowerShell inside this folder:
```powershell
.\run.ps1
```
First run creates `venv`, installs requirements and opens http://127.0.0.1:5000 in your browser. Stop with `Ctrl+C`.
Manual:
```
pip install -r requirements.txt
python ml/train_intent.py     # optional: retrain and print cross-validated accuracy
python app.py                 # http://127.0.0.1:5000
python tests/test_app.py      # 18 automated tests
```

## Language: ALL text changes
Changing the language (English / தமிழ் / Tanglish) now changes **every** letter:
menu, headings, buttons, filters, profile form, scheme **titles, descriptions,
categories, flags**, detail dialog (benefits/eligibility/documents/steps),
document & guidance results, recommendations, chat scheme cards and the
seat-booking tab. Scheme data is English in `data/*.json`, so it is translated
from a built-in pre-translated Tamil dataset (`data/translations_seed_part*.json`:
all 883 scheme names, summaries, descriptions, benefits, eligibility,
documents and steps, plus procedures), so Tamil works **offline and
instantly**. `/api/translate` (`translate.py`) serves the seed first and
only uses deep-translator/MyMemory for any new text, cached in
`data/translations_cache.json` + the browser. If translation is unavailable the English text stays
(the page never breaks), and the official English scheme name is always
shown in the detail dialog so citizens can match it on the official site.
Tanglish = Tamil translation transliterated to Roman letters.

## Allotted Seat Booking tab
Citizens book a seat at a service centre before visiting, instead of standing
in a long queue: choose help needed, centre, date and seats; each time slot
shows **Allotted / Booked / Available** seats (full slots are blocked);
name, mobile and priority category (senior citizen, pregnant woman,
disability, widow/single parent, general); one big **Book my seat** button
gives a **Booking ID + token number** with print option and "come 15 minutes
early, bring ID + documents" instructions. **My bookings** finds/cancels a
booking by mobile number; cancelling frees the seat. Scheme detail dialogs
have a "Book a seat for help with this scheme" button. Server-side capacity
is enforced in `seat_booking.py` (`SLOT_CAPACITY` = allotted seats per slot;
centres/services are listed in `static/app.js` under `BK`). Bookings are
stored in `gateway.db` (`seat_bookings` table); the dashboard shows booking
counts by date (no names/mobiles).
The intent model is built automatically on first start if `ml/intent_model.pkl` is missing. Voice features need Chrome/Edge on https or localhost.

## How it works
`UI (templates, static)` → `intent ML (ml/)` → `question tree + ranking (dsa.py, app.py)` → `data/*.json` → `SQLite event log`

Ranking score for recommendations = 0.40 category + 0.25 eligibility keywords + 0.20 location + 0.15 TF-IDF similarity (hand-tuned weights). Results are always "possible matches", never "eligible".

## Where each data structure is used
| Structure | Where | Purpose |
|---|---|---|
| Tree | `dsa.TREE`, `walk`, `next_question` | Step-by-step questions per category → eligibility keywords |
| Graph (bipartite adjacency list) + BFS | `dsa.build_graph`, `related` | Service ↔ required-document links; finds related schemes via shared documents |
| Hash map | `INDEX`, `SERV`, `EXPAND`, `OCC`/`COM` in `app.py`, `chat.py`, `langutil.py` | O(1) lookup of schemes, categories, Tamil/Tanglish keyword expansion |
| Priority queue (binary heap) | `dsa.RequestQueue`, `dsa.urgency` | Urgent requests (hospital, accident, widow, pension…) surface first on the dashboard; FIFO among equals; bounded size |

The priority queue stores only a session id, category and priority level. The citizen's words are inspected for urgency but never stored.

## Machine learning
- **Intent classifier:** char n-gram TF-IDF + logistic regression over 6 categories (Education, Healthcare, Employment, Agriculture, Pension, Welfare), trained on 90 short English/Tamil/Tanglish examples (`ml/intent_data.csv`).
- **Measured accuracy:** 5-fold × 5 repeated cross-validation ≈ **0.68 ± 0.09** (the original 42-example set scored ≈ 0.51). The dataset is small, so treat this as a prototype: more real citizen queries are the main way to improve it. Low-confidence predictions (< 0.28) are not used.
- **Search:** char n-gram TF-IDF over 883 schemes, curated processes and 10k+ FAQs, with Tamil/Tanglish query expansion.
- **Optional Claude mode:** natural answers and reading uploaded photos/PDFs (see below).

## Configuration (environment variables)
| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Optional. Enables natural AI answers and reading photos/PDFs. PowerShell: `$env:ANTHROPIC_API_KEY="..."`; Mac/Linux: `export ANTHROPIC_API_KEY=...` |
| `CLAUDE_MODEL`, `AI_TIMEOUT_SECONDS` | Model name (default `claude-sonnet-5-5`) and timeout (25 s) |
| `UPLOAD_MAX_MB` | Platform upload limit (default 5). Not a government-portal limit. |
| `DASHBOARD_KEY` | Enables `/dashboard?key=...` (funnel, intents, top services, urgent queue); disabled if unset |
| `FLASK_DEBUG` | `1` only for development. Use a WSGI server (e.g. gunicorn) in production |

**Works without a key:** scheme search, explorer, recommendations, document checklists, steps, file validation, text/voice chat from built-in data.
**Needs a key:** conversational answers and reading uploaded files (sent only after the user ticks consent).

## Structure
`app.py` routes · `chat.py` chatbot/search/AI · `langutil.py` language detection + Tamil/Tanglish expansion · `translate.py` full-page data translation + cache · `seat_booking.py` allotted seat booking API · `filecheck.py` upload validation · `dsa.py` tree, graph, priority queue · `ml/` intent model · `data/` datasets · `templates/`, `static/` frontend · `tests/` · `run.ps1`/`run.bat` easy Windows start

## Privacy
Uploads are validated in memory and never written to disk. Typed/spoken text is not logged (only event types and lengths). The profile stays in browser localStorage. The assistant refuses Aadhaar numbers, OTPs, passwords and PINs. Browser speech recognition may send audio to the browser vendor.

## Data accuracy
`data/services.json` is a dated snapshot of myScheme. Every scheme is flagged "verify on official site"; incomplete records, missing documents/steps and closing dates are flagged in the UI. Nothing was verified against live government sites. Recommendation weights are hand-tuned, not validated.

## Known limitations
- Tamil/Tanglish understanding without an API key is keyword expansion plus n-gram search and can pick a loosely related scheme.
- Scheme content is translated at runtime (machine translation, cached); wording may differ from official Tamil publications — always verify on the official source. FAQs in chat answers are translated the same way when shown.
- The urgent-request queue is in memory (lost on restart) and has no admin workflow yet; it is a prioritised view for the dashboard.
- Voice, responsive layout and live AI calls were not tested in real browsers or with a live key.

## Future work (not implemented)
DigiLocker integration (needs official API access and security review); verified per-portal file-size/format table; Tamil dataset translations; OCR fallback without AI; a "Certificates" intent category.
