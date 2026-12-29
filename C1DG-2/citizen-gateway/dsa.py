import re
from collections import deque, defaultdict

# ---- TREE: question flow (category -> specific question -> state question) ----
class Node:
    def __init__(self, q, options): self.q, self.options = q, options  # options: label -> (keywords, child Node)
STATE = Node("Which state are you applying from? / எந்த மாநிலம்?",
             {"Tamil Nadu / தமிழ்நாடு": ([], None), "Other state / வேறு மாநிலம்": ([], None)})
def _t(q, opts): return Node(q, {k: (v, STATE) for k, v in opts.items()})
TREE = {
 'Education': _t("What is your education level? / கல்வி நிலை?", {"School / பள்ளி": ['school', 'class', 'std'], "College / கல்லூரி": ['college', 'degree', 'higher education', 'graduate'], "Other / மற்றவை": []}),
 'Healthcare': _t("Who needs help? / யாருக்கு உதவி தேவை?", {"Woman / பெண்": ['pregnan', 'delivery', 'women'], "Differently abled / மாற்றுத்திறனாளி": ['differently abled', 'disab'], "Someone else / மற்றவர்": []}),
 'Employment': _t("What do you need? / என்ன தேவை?", {"Start a business / தொழில் தொடங்க": ['entrepreneur', 'enterprise', 'loan', 'business'], "Skill training / திறன் பயிற்சி": ['training', 'skill'], "A job / வேலை": ['employment', 'job']}),
 'Agriculture': _t("Are you a farmer? / நீங்கள் விவசாயியா?", {"Yes / ஆம்": ['farmer', 'agricultur'], "No / இல்லை": []}),
 'Pension': _t("Pension for whom? / யாருக்கு ஓய்வூதியம்?", {"Widow or deserted wife / விதவை": ['widow', 'wives', 'deserted'], "Elderly / முதியோர்": ['old age', 'senior', 'aged'], "Differently abled / மாற்றுத்திறனாளி": ['differently abled'], "Transgender / திருநங்கை": ['transgender']}),
 'Welfare': _t("Who is the help for? / யாருக்கான உதவி?", {"Girl child / பெண் குழந்தை": ['girl'], "Marriage assistance / திருமண உதவி": ['marriage'], "Other / மற்றவை": []}),
}
def walk(cat, answers):
    node, kws = TREE.get(cat), []
    for a in answers:
        if node is None or a not in node.options: return None, kws
        k, node = node.options[a]; kws += k
    return node, kws
def next_question(cat, answers):
    node, _ = walk(cat, answers)
    return {'q': node.q, 'options': list(node.options)} if node else None
def answer_keywords(cat, answers): return walk(cat, answers)[1]

# ---- GRAPH: service <-> document (bipartite adjacency list) ----
DOCS = [(r'aadh?aa?r', 'Aadhaar'), (r'bank', 'Bank details'), (r'community|caste', 'Community certificate'), (r'income', 'Income certificate'),
        (r'photo', 'Passport photo'), (r'\bage\b|birth', 'Age proof'), (r'residen|address|domicile|nativity', 'Residence proof'),
        (r'\bpan\b', 'PAN card'), (r'ration', 'Ration card'), (r'disab', 'Disability certificate'), (r'bonafide|study certificate', 'Bonafide certificate'), (r'mark ?sheet', 'Mark sheet')]
def build_graph(services):
    g = defaultdict(set)
    for s in services:
        for d in s['required_documents']:
            for rx, lbl in DOCS:
                if re.search(rx, d.lower()): g[s['service_id']].add(lbl); g[lbl].add(s['service_id'])
    return g
COMMON = {'Aadhaar', 'Bank details', 'Passport photo'}  # needed by almost everything, so they say nothing about similarity
def related(g, sid, top=4):  # BFS 2 levels: service -> documents -> other services
    shared, q, seen = defaultdict(int), deque([(sid, 0)]), {sid}
    while q:
        n, d = q.popleft()
        if d == 2: continue
        for m in g[n]:
            if m in COMMON: continue
            if d == 1 and m != sid: shared[m] += 1
            if m not in seen: seen.add(m); q.append((m, d + 1))
    return sorted(shared, key=shared.get, reverse=True)[:top]

# ---- PRIORITY QUEUE: urgent citizen requests (binary min-heap on -priority, FIFO tie-break) ----
import heapq, itertools, time
# Keyword -> urgency level (3 = urgent, 2 = high, 1 = elevated). English, Tamil script and Tanglish spellings.
URGENT_PATTERNS = [
    (3, r'hospital|surgery|emergency|accident|ambulance|dialysis|cancer|icu|critical|அவசர|மருத்துவமனை|அறுவை|விபத்து|avasaram|maruthuvamanai|vibathu'),
    (2, r'widow|orphan|destitute|no income|hungry|homeless|deserted|விதவை|ஆதரவற்ற|vidhavai|adharavatra'),
    (1, r'pension|senior citizen|old age|disab|ஓய்வூதிய|முதியோர்|மாற்றுத்திறன்|muthiyor|mudhiyor'),
]
CATEGORY_BASE = {'Healthcare': 2, 'Pension': 1}   # a category alone can raise priority, even with no keyword
LABELS = {0: 'Normal', 1: 'Elevated', 2: 'High', 3: 'Urgent'}
def urgency(text='', category=None):
    """0-3. The text is only inspected, never stored."""
    low, level = (text or '').lower(), CATEGORY_BASE.get(category, 0)
    for lvl, rx in URGENT_PATTERNS:
        if lvl > level and re.search(rx, low): level = lvl
    return level
class RequestQueue:
    """Bounded priority queue. Holds only (priority, arrival order, session id, category, time) - never the citizen's words.
    push/pop are O(log n); peek is O(1); the bound stops unbounded memory growth on a long-running server."""
    def __init__(self, maxsize=500): self.h, self.n, self.maxsize, self.seen = [], itertools.count(), maxsize, set()
    def push(self, sid, category, priority, ts=None):
        if priority < 2 or not sid or sid in self.seen: return False        # only high/urgent requests wait for a human; one entry per session
        if len(self.h) >= self.maxsize: return False
        heapq.heappush(self.h, (-priority, next(self.n), sid, category, ts or time.time())); self.seen.add(sid); return True
    def pop(self):
        if not self.h: return None
        p, _, sid, cat, ts = heapq.heappop(self.h); self.seen.discard(sid); return {'sid': sid, 'category': cat, 'priority': -p, 'ts': ts}
    def peek(self): return {'sid': self.h[0][2], 'category': self.h[0][3], 'priority': -self.h[0][0]} if self.h else None
    def top(self, k=10): return [{'sid': sid, 'category': cat, 'priority': -p, 'ts': ts} for p, _, sid, cat, ts in heapq.nsmallest(k, self.h)]
    def __len__(self): return len(self.h)
