"""Run: python -m pytest -q tests  (or: python tests/test_app.py)"""
import io, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.pop('ANTHROPIC_API_KEY', None)
import app as A, chat, langutil, filecheck, translate
from PIL import Image
C = A.app.test_client()
def png(): b = io.BytesIO(); Image.new('RGB', (40, 40), 'white').save(b, 'PNG'); return b.getvalue()
def pdf():
    from pypdf import PdfWriter
    w = PdfWriter(); w.add_blank_page(100, 100); b = io.BytesIO(); w.write(b); return b.getvalue()
def ask(m, **kw): return C.post('/api/chat', data={'message': m, **kw}).get_json()
def test_lang_detect():
    assert langutil.detect('எனக்கு அரசு உதவித்தொகைக்கு எப்படி விண்ணப்பிப்பது?') == 'ta'
    assert langutil.detect('How can I apply for a government scholarship?') == 'en'
    assert langutil.detect('Enakku scholarship apply panna enna documents venum?') == 'tanglish'
def test_text_chat_three_styles():
    for q in ['எனக்கு விவசாயி திட்டங்கள் என்ன?', 'Are there any schemes for farmers?', 'Enakku vivasayi schemes enna irukku?']:
        r = ask(q); assert r['mode'] == 'basic' and r['reply'] and r['cards'], q
def test_followup_uses_context():
    r = ask('scholarship for college students'); sid = r['context']; assert sid
    r2 = ask('eligibility enna?', context=sid); assert 'Official source' in r2['reply'] and r2['context'] == sid
def test_unclear_asks_question():
    assert '?' in ask('zzzz qqqq')['reply']
def test_sensitive_blocked():
    assert 'Aadhaar' in ask('my aadhaar is 1234 5678 9012')['reply']
def test_ai_failure_falls_back(monkeypatch=None):
    os.environ['ANTHROPIC_API_KEY'] = 'bad'; old = chat.llm
    chat.llm = lambda *a, **k: (_ for _ in ()).throw(TimeoutError())
    try: r = ask('farmer schemes'); assert r['mode'] == 'basic' and r['notice'] and r['cards']
    finally: chat.llm = old; os.environ.pop('ANTHROPIC_API_KEY')
def test_files():
    up = lambda n, d, **kw: C.post('/api/validate-file', data={'file': (io.BytesIO(d), n)})
    assert up('a.png', png()).status_code == 200 and up('a.pdf', pdf()).status_code == 200
    assert up('a.exe', b'MZ').get_json()['code'] == 'bad_ext'
    assert up('a.png', b'not an image').get_json()['code'] == 'type_mismatch'
    assert up('a.png', png()[:60]).get_json()['code'] in ('corrupt',)
    assert up('a.pdf', b'%PDF-1.4 garbage').get_json()['code'] == 'corrupt'
    r = C.post('/api/validate-file', data={'file': (io.BytesIO(b'0' * int(7 * 1048576)), 'a.pdf')}); assert r.status_code == 413
def test_doc_without_text_basic_mode():
    r = C.post('/api/chat', data={'file': (io.BytesIO(png()), 'a.png'), 'message': ''}).get_json(); assert 'AI service' in r['reply'] and r['mode'] == 'basic'
def test_schemes_and_detail():
    r = C.get('/api/schemes?q=scholarship&category=Education').get_json(); assert r['total'] > 0
    d = C.get('/api/service/' + r['results'][0]['id']).get_json(); assert 'snapshot' in d['card']['flags'] and d['card']['url'].startswith('https://')
    assert C.get('/api/service/nope').status_code == 404
def test_matches_documents_errors():
    assert C.post('/api/matches', json={'profile': {'age': 70}}).get_json()['matches']
    assert C.get('/api/documents?q=income certificate').get_json()['results']
    assert C.post('/api/understand', data='bad').status_code == 200   # malformed body must not crash
    assert C.get('/dashboard').status_code == 404
def test_urgency_scoring():
    from dsa import urgency
    assert urgency('my father is in hospital', 'Healthcare') == 3 and urgency('widow needs help') == 2
    assert urgency('scholarship for college', 'Education') == 0 and urgency('', 'Pension') == 1 and urgency(None) == 0
def test_priority_queue_order_and_bounds():
    from dsa import RequestQueue
    q = RequestQueue(maxsize=3)
    assert not q.push('low', 'Education', 1) and not q.push('', 'Healthcare', 3)        # below threshold / no session
    assert q.push('a', 'Pension', 2) and q.push('b', 'Healthcare', 3) and q.push('c', 'Welfare', 3)
    assert not q.push('b', 'Healthcare', 3) and not q.push('d', 'Healthcare', 3)         # duplicate session / full
    assert q.peek()['sid'] == 'b' and [r['sid'] for r in q.top(5)] == ['b', 'c', 'a']      # urgent first, FIFO among equals
    assert [q.pop()['sid'] for _ in range(3)] == ['b', 'c', 'a'] and q.pop() is None and len(q) == 0
    assert q.push('b', 'Healthcare', 3)                                                    # session can queue again after being served
def test_triage_in_api_and_dashboard():
    A.QUEUE.h.clear(); A.QUEUE.seen.clear()
    r = C.post('/api/chat', data={'message': 'my mother is in hospital, need surgery help', 'sid': 'sess-urgent-1'}).get_json()
    assert r['priority'] == 3 and r['priority_label'] == 'Urgent' and len(A.QUEUE) == 1
    assert C.post('/api/chat', data={'message': 'scholarship for college', 'sid': 'sess-2'}).get_json()['priority'] == 0 and len(A.QUEUE) == 1
    os.environ['DASHBOARD_KEY'] = 'k'
    try: page = C.get('/dashboard?key=k').get_data(as_text=True); assert 'Urgent requests waiting (1)' in page and 'sess-u' in page and 'hospital' not in page   # no citizen text stored
    finally: os.environ.pop('DASHBOARD_KEY')
def test_bad_input_does_not_500():
    assert C.get('/api/schemes?page=abc').status_code == 200 and C.get('/api/schemes?page=-5').get_json()['page'] == 1
    assert C.post('/api/matches', json={'profile': {'age': 'abc'}}).status_code == 200
    assert C.post('/api/matches', json={'profile': 'not a dict'}).status_code == 200 and C.post('/api/understand', json=[1, 2]).status_code == 200
def test_recommend_validates_category():
    assert C.post('/api/recommend', json={'category': 'Nope'}).status_code == 400
    r = C.post('/api/recommend', json={'category': 'Education', 'answers': ['College / கல்லூரி'], 'query': 'scholarship'}).get_json()
    assert 0 < len(r['results']) <= 6 and r['results'] == sorted(r['results'], key=lambda x: -x['score'])

def test_seat_booking_allotted_and_cancel():
    import datetime
    day = (datetime.date.today() + datetime.timedelta(days=1)).isoformat()
    centre = 'Chennai \u2013 Egmore e-Sevai Centre'
    r = C.get('/api/seats', query_string={'centre': centre, 'date': day}).get_json()
    assert r['slots'][0]['allotted'] == 20 and r['slots'][0]['available'] <= 20
    before = r['slots'][0]['available']
    b = C.post('/api/book', json={'name': 'Test Citizen', 'mobile': '9876543210', 'service': 'Scheme application help',
                                  'centre': centre, 'date': day, 'time': '09:00', 'seats': 2, 'priority': 'General'})
    assert b.status_code == 201 and b.get_json()['booking']['token'] >= 1
    code = b.get_json()['booking']['booking_code']
    r2 = C.get('/api/seats', query_string={'centre': centre, 'date': day}).get_json()
    assert r2['slots'][0]['available'] == before - 2
    assert C.post('/api/book', json={'name': 'Bad', 'mobile': '123', 'centre': centre, 'date': day, 'time': '09:00', 'seats': 1}).status_code == 400
    mine = C.get('/api/bookings', query_string={'mobile': '9876543210'}).get_json()['bookings']
    assert any(x['booking_code'] == code for x in mine)
    assert C.post('/api/cancel', json={'booking_code': code, 'mobile': '9876543210'}).status_code == 200
    r3 = C.get('/api/seats', query_string={'centre': centre, 'date': day}).get_json()
    assert r3['slots'][0]['available'] == before   # cancelled seat is free again

def test_translate_all_data_text():
    old = translate._google_translate
    translate._google_translate = lambda texts, target='ta': ['\u0b95\u0bb2\u0bcd\u0bb5\u0bbf'] * len(texts)  # "kalvi"
    translate._cache = {}
    try:
        r = C.post('/api/translate', json={'texts': ['Education scheme'], 'target': 'ta'}).get_json()
        assert r['translations'] == ['\u0b95\u0bb2\u0bcd\u0bb5\u0bbf']
        r2 = C.post('/api/translate', json={'texts': ['Education scheme'], 'target': 'tanglish'}).get_json()
        assert r2['translations'] == ['kalvi']
        assert C.post('/api/translate', json={'texts': 'nope'}).status_code == 400
    finally:
        translate._google_translate = old; translate._cache = {}
    assert translate.to_tanglish('\u0ba4\u0bae\u0bbf\u0bb4\u0bcd') == 'thamizh'
    # first scheme page is Tamil from the built-in seed, even offline
    translate._cache = None
    seeded = translate.translate_texts(['Aam Aadmi Bima Yojana'], 'ta')[0]
    import json as _json
    import glob as _glob
    _seed = {}
    for _f in sorted(_glob.glob('data/translations_seed*.json')):
        _seed.update(_json.load(open(_f, encoding='utf-8'))['ta'])
    _names = [x['service_name'] for x in _json.load(open('data/services.json', encoding='utf-8'))]
    assert all(n in _seed for n in _names), 'every scheme name must be pre-translated'
    assert seeded != 'Aam Aadmi Bima Yojana' and any('\u0b80' <= c <= '\u0bff' for c in seeded)
    st = C.get('/api/status').get_json(); assert st['version'] == 5 and st['seat_booking'] and st['full_translation']

def test_pages():
    h = C.get('/').get_data(as_text=True); assert 'Talk to Your Citizen Assistant' in h and 'Allotted Seat Booking' in h and 'Updated version 5' in h and 'app.js' in h and '?v=5' in h and 'digilocker' not in h.lower()
if __name__ == '__main__':
    import traceback; fails = 0
    for n, f in list(globals().items()):
        if n.startswith('test_'):
            try: f(); print('PASS', n)
            except Exception: fails += 1; print('FAIL', n); traceback.print_exc()
    sys.exit(fails)
