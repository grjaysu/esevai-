"""Translate scheme/data text so changing language changes ALL letters.

The UI strings live in static/app.js (I18N), but scheme titles,
descriptions, eligibility, documents and steps come from data/*.json
in English only. This module translates that data on demand and caches
every result in data/translations_cache.json, so each text is sent to
the translator only once, ever. If translation is unavailable (offline,
package missing) the English text is returned unchanged - the page
never breaks because of translation.

Targets: 'ta' (Tamil script) and 'tanglish' (Tamil translated, then
transliterated to Roman letters, e.g. கல்வி -> kalvi).
"""
import json, re, threading
from pathlib import Path

BASE = Path(__file__).parent
CACHE_FILE = BASE / 'data' / 'translations_cache.json'
_lock = threading.Lock()
_cache = None

# --- Tamil script -> Tanglish (approximate, for readability) ---
_VOWELS = {'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ee', 'உ': 'u', 'ஊ': 'oo',
           'எ': 'e', 'ஏ': 'ae', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'oo', 'ஔ': 'au', 'ஃ': 'h'}
_SIGNS = {'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo', 'ெ': 'e',
          'ே': 'ae', 'ை': 'ai', 'ொ': 'o', 'ோ': 'oo', 'ௌ': 'au', '்': ''}
_CONS = {'க': 'k', 'ங': 'ng', 'ச': 's', 'ஞ': 'nj', 'ட': 't', 'ண': 'n', 'த': 'th',
         'ந': 'n', 'ப': 'p', 'ம': 'm', 'ய': 'y', 'ர': 'r', 'ல': 'l', 'வ': 'v',
         'ழ': 'zh', 'ள': 'l', 'ற': 'r', 'ன': 'n', 'ஜ': 'j', 'ஷ': 'sh',
         'ஸ': 's', 'ஹ': 'h', 'க்ஷ': 'ksh'}

def to_tanglish(text):
    out, i = [], 0
    while i < len(text):
        ch = text[i]
        if ch in _CONS:
            nxt = text[i + 1] if i + 1 < len(text) else ''
            if nxt in _SIGNS:
                out.append(_CONS[ch] + _SIGNS[nxt]); i += 2
            else:
                out.append(_CONS[ch] + 'a'); i += 1
        elif ch in _VOWELS:
            out.append(_VOWELS[ch]); i += 1
        elif ch in _SIGNS:
            out.append(_SIGNS[ch]); i += 1
        else:
            out.append(ch); i += 1
    return ''.join(out)

# Seed is split into part files (each small enough for GitHub) and merged here.
SEED_FILES = sorted((BASE / 'data').glob('translations_seed*.json'))
def _load():
    global _cache
    if _cache is None:
        _cache = {}
        # Built-in seed: every scheme is Tamil even with no internet.
        for f in (*SEED_FILES, CACHE_FILE):
            try:
                for lang, entries in json.loads(f.read_text(encoding='utf-8')).items():
                    _cache.setdefault(lang, {}).update(entries)
            except Exception:
                pass
    return _cache

def _save():
    try:
        CACHE_FILE.write_text(json.dumps(_cache, ensure_ascii=False), encoding='utf-8')
    except Exception:
        pass  # cache is an optimisation; never fail a request for it

def _google_translate(texts, target='ta'):
    """Batch via deep-translator (no API key). Raises on failure.

    Texts are joined with a separator into as few requests as possible
    (the free endpoint rate-limits per request), then split back. If the
    separator does not survive translation, fall back to per-text calls
    with a short pause between them."""
    import time
    from deep_translator import GoogleTranslator
    tr = GoogleTranslator(source='en', target=target)
    SEP = '\n@@@\n'
    def call(text):
        for attempt in range(3):
            try:
                return tr.translate(text) or text
            except Exception:
                if attempt == 2: raise
                time.sleep(1.2 * (attempt + 1))  # rate-limit backoff
    out, batch, size = [], [], 0
    def flush():
        if not batch: return
        joined = SEP.join(batch)
        if len(batch) == 1:
            out.append(call(joined)); return
        parts = [x.strip() for x in call(joined).split('@@@')]
        if len(parts) == len(batch):
            out.extend(parts)
        else:  # separator lost: translate one by one
            for text in batch:
                out.append(call(text)); time.sleep(0.21)
    for text in texts:
        if size + len(text) > 3500 and batch:
            flush(); batch, size = [], 0
        if len(text) > 3500:  # very long single text: chunk it
            flush(); batch, size = [], 0
            out.append(' '.join(call(text[i:i + 3500]) for i in range(0, len(text), 3500)))
            continue
        batch.append(text); size += len(text) + len(SEP)
    flush()
    return out

def _mymemory_translate(texts, target='ta'):
    """Fallback free translator (small daily quota) if Google is blocked."""
    import urllib.parse, urllib.request
    out = []
    for text in texts:
        url = 'https://api.mymemory.translated.net/get?' + urllib.parse.urlencode(
            {'q': text[:450], 'langpair': f'en|{target}'})
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        data = json.loads(urllib.request.urlopen(req, timeout=15).read())
        translated = (data.get('responseData') or {}).get('translatedText') or text
        if 'QUERY LENGTH LIMIT' in translated or 'MYMEMORY WARNING' in translated:
            raise RuntimeError('mymemory quota')
        out.append(translated)
    return out

def translate_texts(texts, target):
    """Return translations in the same order; English fallback on any failure."""
    texts = [str(t) for t in texts]
    if target not in ('ta', 'tanglish') or not texts:
        return texts
    with _lock:
        cache = _load().setdefault('ta', {})
        missing = [t for t in dict.fromkeys(texts)
                   if t.strip() and re.search(r'[A-Za-z]', t) and t not in cache]
        if missing:
            done = False
            for fn in (_google_translate, _mymemory_translate):
                try:
                    for original, translated in zip(missing, fn(missing, 'ta')):
                        if translated and translated != original:
                            cache[original] = translated; done = True
                    if done:
                        _save(); break
                except Exception:
                    continue  # try next translator; English fallback below
        result = [cache.get(t, t) for t in texts]
    if target == 'tanglish':
        result = [to_tanglish(t) for t in result]
    return result
