'use strict';
const $ = id => document.getElementById(id);
const el = (t, p = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); kids.flat().forEach(c => e.append(c)); return e; };
const sid = (() => { try { let s = sessionStorage.sid; if (!s) s = sessionStorage.sid = Math.random().toString(36).slice(2); return s } catch { return 'x' } })();
const SECTIONS = ['home', 'assistant', 'schemes', 'booking', 'documents', 'guidance', 'forme', 'about'];
const I18N = {
 en: {brand: 'Citizen Gateway', tag: 'Welfare guidance', langlabel: 'Language', eyebrow: 'Government schemes, explained simply', h1: 'Speak. Understand. Apply with confidence.', lead: 'Ask in Tamil, English or Tanglish. Find schemes that may suit you, learn which documents to prepare and follow the steps on the official website.', cta: 'Talk to Your Citizen Assistant', hint: 'No sign-in. We never ask for Aadhaar numbers, OTPs or passwords.', t1: 'Explore schemes', t1d: 'Browse by category or search in everyday words.', t2: 'Document help', t2d: 'See what to prepare and check your file before uploading.', t3: 'Application steps', t3d: 'Simple numbered steps with official links.', t4: 'Schemes for me', t4d: 'Tell us a little; see possible matches.',
  n_home: 'Home', n_assistant: 'Assistant', n_schemes: 'Schemes', n_documents: 'Documents', n_guidance: 'Apply', n_forme: 'For me', n_about: 'Help', convo: 'Voice conversation', autospeak: 'Read answers aloud', newchat: 'New conversation', send: 'Send', retry: 'Speak again', cancel: 'Cancel', play: '▶ Play', pause: '⏸ Pause', stop: '■ Stop', replay: '↻ Replay', micidle: 'Press and hold the microphone, speak, then release', listening: 'Listening… release to stop', thinking: 'Thinking…', speaking: 'Speaking…', ph: 'Type your question…', sph: 'e.g. scholarship for girls, farmer, vivasayi…', dph: 'e.g. income certificate, Aadhaar address update', gph: 'e.g. community certificate, scholarship, ration card', search: 'Search', remove: 'Remove', consent: 'I agree to send this file to an external AI service so it can be explained. It is not stored by this website.', check: 'Check a file before uploading', checkd: 'Checks type, size and whether the file opens. Nothing is stored. Each government portal has its own limits; confirm them on the portal.', limit: 'This website accepts PDF, JPG, PNG, WEBP up to', show: 'Show possible schemes', clear: 'Clear my details', close: 'Close', formed: 'Optional. Your answers stay in this browser only. Results are possible matches based on the little you share, not a decision on eligibility.', attach: 'Attach a document', heardlabel: 'Recognised text', details: 'View details', docs: 'Required documents', site: 'Official website'},
 ta: {brand: 'குடிமக்கள் நுழைவாயில்', tag: 'நலத்திட்ட வழிகாட்டி', langlabel: 'மொழி', eyebrow: 'அரசு திட்டங்கள், எளிய விளக்கத்துடன்', h1: 'பேசுங்கள். புரிந்துகொள்ளுங்கள். நம்பிக்கையுடன் விண்ணப்பியுங்கள்.', lead: 'தமிழ், ஆங்கிலம் அல்லது டாங்கிலிஷில் கேளுங்கள். உங்களுக்குப் பொருந்தக்கூடிய திட்டங்கள், தேவையான ஆவணங்கள், அதிகாரப்பூர்வ தளத்தில் செய்ய வேண்டிய படிகளை அறியுங்கள்.', cta: 'உங்கள் குடிமக்கள் உதவியாளருடன் பேசுங்கள்', hint: 'உள்நுழைவு தேவையில்லை. ஆதார் எண், OTP, கடவுச்சொல் கேட்க மாட்டோம்.', t1: 'திட்டங்களைப் பாருங்கள்', t1d: 'வகை வாரியாகப் பாருங்கள் அல்லது எளிய சொற்களில் தேடுங்கள்.', t2: 'ஆவண உதவி', t2d: 'என்ன தயாரிக்க வேண்டும் என்று பாருங்கள்; பதிவேற்றும் முன் கோப்பைச் சரிபாருங்கள்.', t3: 'விண்ணப்பப் படிகள்', t3d: 'அதிகாரப்பூர்வ இணைப்புகளுடன் எளிய படிகள்.', t4: 'எனக்கான திட்டங்கள்', t4d: 'சிறிது தகவல் தாருங்கள்; சாத்தியமான திட்டங்களைப் பாருங்கள்.',
  n_home: 'முகப்பு', n_assistant: 'உதவியாளர்', n_schemes: 'திட்டங்கள்', n_documents: 'ஆவணங்கள்', n_guidance: 'விண்ணப்பம்', n_forme: 'எனக்காக', n_about: 'உதவி', convo: 'குரல் உரையாடல்', autospeak: 'பதிலைச் சத்தமாகப் படி', newchat: 'புதிய உரையாடல்', send: 'அனுப்பு', retry: 'மீண்டும் பேசு', cancel: 'ரத்து', play: '▶ இயக்கு', pause: '⏸ இடைநிறுத்து', stop: '■ நிறுத்து', replay: '↻ மீண்டும்', micidle: 'மைக்கை அழுத்திப் பிடித்துப் பேசுங்கள், முடிந்ததும் விடுங்கள்', listening: 'கேட்கிறேன்… நிறுத்த விடுங்கள்', thinking: 'யோசிக்கிறேன்…', speaking: 'பேசுகிறேன்…', ph: 'உங்கள் கேள்வியை எழுதுங்கள்…', search: 'தேடு', remove: 'நீக்கு', close: 'மூடு', show: 'சாத்தியமான திட்டங்களைக் காட்டு', clear: 'என் விவரங்களை அழி', details: 'விவரங்கள்', docs: 'தேவையான ஆவணங்கள்', site: 'அதிகாரப்பூர்வ தளம்', check: 'பதிவேற்றும் முன் கோப்பைச் சரிபார்க்கவும்', consent: 'விளக்கம் பெற இந்தக் கோப்பை வெளி AI சேவைக்கு அனுப்ப ஒப்புக்கொள்கிறேன். இந்த இணையதளம் அதைச் சேமிக்காது.'},
 tanglish: {brand: 'Citizen Gateway', tag: 'Welfare guidance', langlabel: 'Language', eyebrow: 'Arasu thittangal, easy-a purira madhiri', h1: 'Pesunga. Purinjukkunga. Nambikkaiyoda apply pannunga.', lead: 'Tamil, English illa Tanglish-la kelunga. Ungalukku porundhum schemes, thevaiyana documents, official website-la seiya vendiya steps therinjukkunga.', cta: 'Citizen Assistant kitta pesunga', hint: 'Sign-in venam. Aadhaar number, OTP, password kekka maatom.', t1: 'Schemes paarunga', t1d: 'Category-wise paarunga illa simple words-la search pannunga.', t2: 'Document help', t2d: 'Enna ready pannanum-nu paarunga; upload-ku munnadi file check pannunga.', t3: 'Apply steps', t3d: 'Official link-oda simple steps.', t4: 'Enakku schemes', t4d: 'Konjam sollunga; possible matches paarunga.',
  n_home: 'Home', n_assistant: 'Assistant', n_schemes: 'Schemes', n_documents: 'Documents', n_guidance: 'Apply', n_forme: 'Enakku', n_about: 'Help', convo: 'Voice conversation', autospeak: 'Pathilai padi', newchat: 'Pudhu conversation', send: 'Send', retry: 'Marubadi pesu', cancel: 'Cancel', micidle: 'Mic-a press panni pudichu pesunga, mudinjadhum vidunga', listening: 'Kekkuren… nirutha vidunga', thinking: 'Yosikkuren…', speaking: 'Pesuren…', ph: 'Ungal kelvi-a type pannunga…', search: 'Search', details: 'Details', docs: 'Documents', site: 'Official website'}};

/* Extra UI strings: every visible label follows the selected language */
Object.assign(I18N.en, {t5:'Book a seat', t5d:'Book your allotted seat at a service centre. No long queue.', n_booking:'Seat Booking',
 allcat:'All categories', alllvl:'Central + State', central:'Central', tnstate:'Tamil Nadu / State', tn:'Tamil Nadu', centralgov:'Central govt',
 age:'Age', gender:'Gender', female:'Female', male:'Male', other:'Other', occupation:'Occupation', student:'Student', farmer:'Farmer', worker:'Worker',
 selfemp:'Self-employed / unemployed', retired:'Retired', education:'Education (students)', school:'School', college:'College', community:'Community',
 state:'State', widow:'Widow', disabled:'Differently abled',
 foot:'Independent guidance tool; not an official government website. Always confirm details on the official source. Data is a dated snapshot of the myScheme portal.',
 bk_intro:'Book your seat before you visit the service centre. No need to stand in a long queue — choose a centre, date and time, and come with your booking ID.',
 bk_step1:'1. District, place & time', bk_step2:'2. Your details', bk_step3:'3. Book & get token', bk_service:'What help do you need?',
 bk_district:'1. Choose your district', bk_centre:'2. Choose place / centre in your district', bk_date:'Date', bk_seats:'How many seats?', bk_time:'Choose time (allotted seats shown)', bk_name:'Full name',
 bk_mobile:'Mobile number (10 digits)', bk_priority:'Priority category', bk_notes:'Any note for the officer? (optional)', bk_book:'Book my seat',
 bk_mine:'My bookings', bk_find:'Find my booking', bk_cancel:'Cancel booking', bk_print:'Print / Save', bk_token:'Token number', bk_id:'Booking ID',
 bk_ok:'Your seat is booked!', bk_come:'Please come 15 minutes early. Bring your ID proof and scheme documents. Show this booking ID at the entrance.',
 bk_pick:'Please select a time slot above.', bk_fill:'Please fill name, correct 10-digit mobile, date and time slot.',
 bk_none:'No booking found for this mobile number.', bk_active:'Booked', bk_cancelled:'Cancelled', bk_allotted:'Allotted', bk_booked:'Booked',
 bk_available:'Available', bk_full:'FULL', bk_bookhelp:'Book a seat for help with this scheme', translating:'Translating…',
 benefits:'Benefits', eligible:'Who may be eligible', noteligible:'Not eligible / limits', howapply:'How to apply', related:'Related schemes',
 possible:'This is a possible match, not a guarantee of eligibility or approval.', confirm:'Confirm on the official source before applying.',
 lastchecked:'Last checked', application:'Application', seeofficial:'see official site', matchedon:'Matched on', nomatch:'No matches yet. Fill in more details.',
 noschemes:'No schemes found. Try different words.', prev:'← Prev', next:'Next →', steps:'Steps', checklist:'Checklist',
 formatnote:'File format and size limits differ by portal; none are assumed here. Check the portal’s own instructions.',
 noofficial:'No official link on record — search the official portal.', nothingfound:'Nothing found. Try another name (e.g. "income certificate").',
 notlisted:'Not listed — check the official page.', originalname:'Official English name', trfail:'Translation service could not be reached, so some scheme text is still in English. Check internet and change language again.', statusbasic:'Basic mode: answers come from built-in scheme data. Tamil/Tanglish understanding is keyword-based and file reading is off until an AI key is configured.'});
Object.assign(I18N.ta, {t5:'இருக்கை முன்பதிவு', t5d:'சேவை மையத்தில் உங்கள் ஒதுக்கப்பட்ட இருக்கையை முன்பதிவு செய்யுங்கள். நீண்ட வரிசை இல்லை.', n_booking:'இருக்கை முன்பதிவு',
 allcat:'அனைத்து வகைகளும்', alllvl:'மத்திய + மாநிலம்', central:'மத்திய அரசு', tnstate:'தமிழ்நாடு / மாநிலம்', tn:'தமிழ்நாடு', centralgov:'மத்திய அரசு',
 age:'வயது', gender:'பாலினம்', female:'பெண்', male:'ஆண்', other:'மற்றவை', occupation:'தொழில்', student:'மாணவர்', farmer:'விவசாயி', worker:'தொழிலாளி',
 selfemp:'சுயதொழில் / வேலையில்லாதவர்', retired:'ஓய்வு பெற்றவர்', education:'கல்வி (மாணவர்கள்)', school:'பள்ளி', college:'கல்லூரி', community:'சமூகப் பிரிவு',
 state:'மாநிலம்', widow:'விதவை', disabled:'மாற்றுத்திறனாளி', sph:'எ.கா. பெண்களுக்கு உதவித்தொகை, விவசாயி…', dph:'எ.கா. வருமானச் சான்றிதழ், ஆதார் முகவரி மாற்றம்', gph:'எ.கா. சாதிச் சான்றிதழ், உதவித்தொகை, ரேஷன் அட்டை',
 checkd:'கோப்பின் வகை, அளவு, திறக்கிறதா என்பதைச் சரிபார்க்கும். எதுவும் சேமிக்கப்படாது. ஒவ்வொரு அரசு தளத்திற்கும் தனி வரம்புகள் உள்ளன; தளத்தில் உறுதிப்படுத்தவும்.',
 limit:'இந்த இணையதளம் PDF, JPG, PNG, WEBP ஏற்கும், அதிகபட்சம்', formed:'விருப்பம். உங்கள் பதில்கள் இந்த உலாவியில் மட்டுமே இருக்கும். முடிவுகள் சாத்தியமான பொருத்தங்களே; தகுதி முடிவு அல்ல.',
 attach:'ஆவணத்தை இணைக்கவும்', heardlabel:'கேட்ட உரை', play:'▶ இயக்கு', pause:'⏸ இடைநிறுத்து', stop:'■ நிறுத்து', replay:'↻ மீண்டும்',
 foot:'சுயாதீன வழிகாட்டி கருவி; அதிகாரப்பூர்வ அரசு இணையதளம் அல்ல. விவரங்களை அதிகாரப்பூர்வ மூலத்தில் உறுதிப்படுத்தவும். தரவு myScheme தளத்தின் பழைய பதிவு.',
 bk_intro:'சேவை மையத்திற்குச் செல்வதற்கு முன் உங்கள் இருக்கையை முன்பதிவு செய்யுங்கள். நீண்ட வரிசையில் நிற்க வேண்டாம் — மையம், தேதி, நேரத்தைத் தேர்ந்தெடுத்து, முன்பதிவு எண்ணுடன் வாருங்கள்.',
 bk_step1:'1. மையம் & நேரம்', bk_step2:'2. உங்கள் விவரங்கள்', bk_step3:'3. முன்பதிவு & டோக்கன்', bk_service:'உங்களுக்கு என்ன உதவி வேண்டும்?',
 bk_district:'1. உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்', bk_centre:'2. உங்கள் மாவட்டத்தில் இடம் / மையத்தைத் தேர்ந்தெடுக்கவும்', bk_date:'தேதி', bk_seats:'எத்தனை இருக்கைகள்?', bk_time:'நேரத்தைத் தேர்ந்தெடுக்கவும் (ஒதுக்கப்பட்ட இருக்கைகள்)', bk_name:'முழுப் பெயர்',
 bk_mobile:'கைபேசி எண் (10 இலக்கங்கள்)', bk_priority:'முன்னுரிமை பிரிவு', bk_notes:'அலுவலருக்கு ஏதேனும் குறிப்பு? (விருப்பம்)', bk_book:'என் இருக்கையை முன்பதிவு செய்',
 bk_mine:'என் முன்பதிவுகள்', bk_find:'என் முன்பதிவைக் கண்டறி', bk_cancel:'முன்பதிவை ரத்து செய்', bk_print:'அச்சிடு / சேமி', bk_token:'டோக்கன் எண்', bk_id:'முன்பதிவு எண்',
 bk_ok:'உங்கள் இருக்கை முன்பதிவாகிவிட்டது!', bk_come:'15 நிமிடங்கள் முன்னதாக வாருங்கள். அடையாளச் சான்று மற்றும் திட்ட ஆவணங்களைக் கொண்டு வாருங்கள். நுழைவாயிலில் இந்த முன்பதிவு எண்ணைக் காட்டுங்கள்.',
 bk_pick:'மேலே ஒரு நேரத்தைத் தேர்ந்தெடுக்கவும்.', bk_fill:'பெயர், சரியான 10 இலக்கக் கைபேசி எண், தேதி, நேரம் ஆகியவற்றை நிரப்பவும்.',
 bk_none:'இந்தக் கைபேசி எண்ணுக்கு முன்பதிவு இல்லை.', bk_active:'முன்பதிவாகிவிட்டது', bk_cancelled:'ரத்து செய்யப்பட்டது', bk_allotted:'ஒதுக்கப்பட்டது', bk_booked:'முன்பதிவானது',
 bk_available:'கிடைக்கிறது', bk_full:'நிரம்பியது', bk_bookhelp:'இந்தத் திட்ட உதவிக்கு இருக்கை முன்பதிவு செய்', translating:'மொழிபெயர்க்கிறது…',
 benefits:'பயன்கள்', eligible:'யார் தகுதி பெறலாம்', noteligible:'தகுதி இல்லை / வரம்புகள்', howapply:'எப்படி விண்ணப்பிப்பது', related:'தொடர்புடைய திட்டங்கள்',
 possible:'இது சாத்தியமான பொருத்தம் மட்டுமே; தகுதி அல்லது ஒப்புதலுக்கு உத்தரவாதம் அல்ல.', confirm:'விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வ மூலத்தில் உறுதிப்படுத்தவும்.',
 lastchecked:'கடைசியாகச் சரிபார்த்தது', application:'விண்ணப்பம்', seeofficial:'அதிகாரப்பூர்வ தளத்தைப் பார்க்கவும்', matchedon:'பொருந்தியது', nomatch:'இன்னும் பொருத்தம் இல்லை. மேலும் விவரங்களை நிரப்பவும்.',
 noschemes:'திட்டங்கள் கிடைக்கவில்லை. வேறு சொற்களில் தேடுங்கள்.', prev:'← முந்தையது', next:'அடுத்தது →', steps:'படிகள்', checklist:'சரிபார்ப்புப் பட்டியல்',
 formatnote:'கோப்பு வடிவம் மற்றும் அளவு வரம்புகள் தளத்திற்குத் தளம் மாறும்; இங்கு எதுவும் கருதப்படவில்லை. தளத்தின் வழிமுறைகளைப் பார்க்கவும்.',
 noofficial:'அதிகாரப்பூர்வ இணைப்பு பதிவில் இல்லை — அதிகாரப்பூர்வ தளத்தில் தேடுங்கள்.', nothingfound:'எதுவும் கிடைக்கவில்லை. வேறு பெயரில் தேடுங்கள் (எ.கா. "வருமானச் சான்றிதழ்").',
 notlisted:'பட்டியலிடப்படவில்லை — அதிகாரப்பூர்வ பக்கத்தைப் பார்க்கவும்.', originalname:'அதிகாரப்பூர்வ ஆங்கிலப் பெயர்', trfail:'மொழிபெயர்ப்புச் சேவையை அடைய முடியவில்லை, அதனால் சில திட்ட உரைகள் ஆங்கிலத்தில் உள்ளன. இணையத்தைச் சரிபார்த்து மீண்டும் மொழியை மாற்றவும்.', statusbasic:'அடிப்படை முறை: பதில்கள் உள்ளமைந்த திட்டத் தரவிலிருந்து வருகின்றன. AI விசை அமைக்கும் வரை கோப்பு வாசிப்பு இல்லை.'});
Object.assign(I18N.tanglish, {t5:'Seat book pannunga', t5d:'Service centre-la unga allotted seat-a book pannunga. Long queue illa.', n_booking:'Seat Booking',
 allcat:'Ellaa categories', alllvl:'Central + State', central:'Central', tnstate:'Tamil Nadu / State', tn:'Tamil Nadu', centralgov:'Central govt',
 age:'Vayadhu', gender:'Gender', female:'Female', male:'Male', other:'Other', occupation:'Velai', student:'Student', farmer:'Vivasayi', worker:'Worker',
 selfemp:'Self-employed / velai illadhavar', retired:'Retired', education:'Padippu (students)', school:'School', college:'College', community:'Community',
 state:'State', widow:'Widow', disabled:'Differently abled', sph:'e.g. ponnungalukku scholarship, vivasayi…', dph:'e.g. income certificate, Aadhaar address update', gph:'e.g. community certificate, scholarship, ration card',
 foot:'Idhu independent guidance tool; official government website illai. Details-a official source-la confirm pannunga.',
 bk_intro:'Service centre-ku poradhukku munnadi unga seat-a book pannunga. Long queue-la nikka venam — centre, date, time select panni, booking ID oda vaanga.',
 bk_step1:'1. Centre & time', bk_step2:'2. Unga details', bk_step3:'3. Book & token', bk_service:'Ungalukku enna help venum?',
 bk_district:'1. Unga district select pannunga', bk_centre:'2. Unga district-la place / centre select pannunga', bk_date:'Date', bk_seats:'Ethana seats?', bk_time:'Time select pannunga (allotted seats)', bk_name:'Full name',
 bk_mobile:'Mobile number (10 digits)', bk_priority:'Priority category', bk_notes:'Officer-ku edhavadhu note? (optional)', bk_book:'En seat-a book pannu',
 bk_mine:'En bookings', bk_find:'En booking-a kandupidi', bk_cancel:'Booking cancel pannu', bk_print:'Print / Save', bk_token:'Token number', bk_id:'Booking ID',
 bk_ok:'Unga seat book aagiduchu!', bk_come:'15 minutes munnadi vaanga. ID proof, scheme documents kondu vaanga. Entrance-la indha booking ID-a kaattunga.',
 bk_pick:'Mela oru time select pannunga.', bk_fill:'Name, correct 10-digit mobile, date, time fill pannunga.',
 bk_none:'Indha mobile number-ku booking illai.', bk_active:'Book aagiduchu', bk_cancelled:'Cancelled', bk_allotted:'Allotted', bk_booked:'Book aanadhu',
 bk_available:'Available', bk_full:'FULL', bk_bookhelp:'Indha scheme help-ku seat book pannunga', translating:'Translate pannuren…',
 benefits:'Benefits', eligible:'Yaar eligible aagalam', noteligible:'Eligible illai / limits', howapply:'Eppadi apply panradhu', related:'Related schemes',
 possible:'Idhu possible match dhaan, eligibility guarantee illai.', confirm:'Apply panna munnadi official source-la confirm pannunga.',
 lastchecked:'Last checked', application:'Application', seeofficial:'official site paarunga', matchedon:'Matched on', nomatch:'Innum match illai. Konjam details fill pannunga.',
 noschemes:'Schemes kidaikkala. Vera words-la search pannunga.', prev:'← Prev', next:'Next →', steps:'Steps', checklist:'Checklist',
 formatnote:'File format, size limits portal-ku portal maarum. Portal instructions paarunga.',
 noofficial:'Official link record-la illai — official portal-la search pannunga.', nothingfound:'Onnum kidaikkala. Vera peyar try pannunga.',
 notlisted:'List pannala — official page paarunga.', originalname:'Official English name', trfail:'Translation service reach aagala, adhanaala sila scheme text English-la irukku. Internet check panni marubadi language change pannunga.', statusbasic:'Basic mode: answers built-in scheme data-la irundhu varudhu. AI key set panna varaikkum file reading illai.'});


Object.assign(I18N.en,{skip:'Skip to content',voicenosupport:'Voice input is not supported in this browser (try Chrome or Edge). You can still type your question below.',
 voicesecure:'Voice input needs a secure (https) page.', micblocked:'Microphone permission was blocked. Allow it in the browser address bar, or type instead.',
 speechblocked:'Speech service is blocked in this browser. Type instead.', nospeech:'I did not hear anything. Press and hold the microphone and try again.',
 langnotsupport:'This browser cannot recognise the selected language. Try English or type.', nomic:'No microphone found.',
 speechnet:'Speech recognition needs an internet connection.', voicefail:'Voice input failed. You can type instead.',
 micfail:'Could not start the microphone.', ttsnosupport:'Reading aloud is not supported in this browser. The written answer is shown.',
 notamilvoice:'No Tamil voice is installed on this device, so I cannot read this aloud in Tamil. The written answer is shown.',
 tanglishvoice:'Tanglish is read with an English voice, so pronunciation may sound unusual.', resume:'Resume',
 filetoolarge:'That file is too large. Compress it or use a smaller scan.', serverfail:'Cannot reach the server. Check your connection and try again.',
 reqfail:'Request failed', broadmatch:'Based on very little information, so these are broad possibilities. Add more details for better matches.',
 possiblematch:'Possible matches based on what you shared. This is not a decision on eligibility.'});
Object.assign(I18N.ta,{skip:'உள்ளடக்கத்திற்குச் செல்',voicenosupport:'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை (Chrome அல்லது Edge முயற்சிக்கவும்). கீழே உங்கள் கேள்வியை எழுதலாம்.',
 voicesecure:'குரல் உள்ளீட்டிற்குப் பாதுகாப்பான (https) பக்கம் தேவை.',micblocked:'மைக்ரோஃபோன் அனுமதி தடுக்கப்பட்டது. உலாவி முகவரிப் பட்டியில் அனுமதிக்கவும், அல்லது எழுதவும்.',
 speechblocked:'இந்த உலாவியில் பேச்சுச் சேவை தடுக்கப்பட்டது. எழுதவும்.',nospeech:'எதுவும் கேட்கவில்லை. மைக்கை அழுத்தி மீண்டும் முயற்சிக்கவும்.',
 langnotsupport:'தேர்ந்தெடுத்த மொழியை இந்த உலாவி அறிய முடியவில்லை. ஆங்கிலம் முயற்சிக்கவும் அல்லது எழுதவும்.',nomic:'மைக்ரோஃபோன் கிடைக்கவில்லை.',
 speechnet:'பேச்சு அறிதலுக்கு இணைய இணைப்பு தேவை.',voicefail:'குரல் உள்ளீடு தோல்வியடைந்தது. எழுதலாம்.',
 micfail:'மைக்ரோஃபோனைத் தொடங்க முடியவில்லை.',ttsnosupport:'இந்த உலாவியில் சத்தமாகப் படிப்பது ஆதரிக்கப்படவில்லை. எழுத்துப் பதில் காட்டப்படுகிறது.',
 notamilvoice:'இந்தச் சாதனத்தில் தமிழ்க் குரல் இல்லை, அதனால் தமிழில் சத்தமாகப் படிக்க முடியவில்லை. எழுத்துப் பதில் காட்டப்படுகிறது.',
 tanglishvoice:'டாங்கிலிஷ் ஆங்கிலக் குரலில் படிக்கப்படும், உச்சரிப்பு வித்தியாசமாக இருக்கலாம்.',resume:'தொடர்',
 filetoolarge:'அந்தக் கோப்பு மிகப் பெரியது. சுருக்கவும் அல்லது சிறிய ஸ்கேன் பயன்படுத்தவும்.',serverfail:'சேவையகத்தை அடைய முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
 reqfail:'கோரிக்கை தோல்வியடைந்தது',broadmatch:'மிகக் குறைந்த தகவலின் அடிப்படையில், இவை பரந்த சாத்தியங்கள். சிறந்த பொருத்தத்திற்கு மேலும் விவரங்களைச் சேர்க்கவும்.',
 possiblematch:'நீங்கள் பகிர்ந்ததன் அடிப்படையில் சாத்தியமான பொருத்தங்கள். இது தகுதி முடிவு அல்ல.'});
Object.assign(I18N.tanglish,{skip:'Content-ku po',voicenosupport:'Indha browser-la voice input support illai (Chrome/Edge try pannunga). Keela type pannalam.',
 voicesecure:'Voice input-ku secure (https) page venum.',micblocked:'Microphone permission block aagiduchu. Browser-la allow pannunga, illa type pannunga.',
 speechblocked:'Speech service block aagiduchu. Type pannunga.',nospeech:'Onnum kekkala. Mic-a thotti marubadi try pannunga.',
 langnotsupport:'Indha language-a browser recognise panna mudiyala. English try pannunga illa type pannunga.',nomic:'Microphone kidaikkala.',
 speechnet:'Speech recognition-ku internet venum.',voicefail:'Voice input fail. Type pannalam.',
 micfail:'Microphone start panna mudiyala.',ttsnosupport:'Indha browser-la read aloud support illai. Written answer kaatturen.',
 notamilvoice:'Indha device-la Tamil voice illai, Tamil-la read panna mudiyala. Written answer kaatturen.',
 tanglishvoice:'Tanglish English voice-la dhaan padikkum, pronunciation konjam vera madhiri irukkalam.',resume:'Resume',
 filetoolarge:'Andha file romba perusu. Compress pannunga illa chinna scan use pannunga.',serverfail:'Server reach aagala. Connection check panni marubadi try pannunga.',
 reqfail:'Request fail aagiduchu',broadmatch:'Romba kammi information, idhu broad possibilities dhaan. Nalla match-ku innum details sollunga.',
 possiblematch:'Neenga sonnadha vechu possible matches. Idhu eligibility decision illai.'});

const state = {lang: 'auto', hist: [], ctx: null, convo: false, auto: false, lastText: '', lastLang: 'en', status: {}, file: null};
const ui = () => I18N[state.lang === 'auto' ? 'en' : state.lang] || I18N.en;
const t = k => ui()[k] || I18N.en[k] || k;
function applyLang() {
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll('[data-ph]').forEach(e => e.placeholder = t(e.dataset.ph));
  document.documentElement.lang = state.lang === 'ta' ? 'ta' : 'en'; document.title = t('brand') + ' — ' + t('tag'); buildNav(); chips(); about();
  [...$('scat').options].forEach(o => { if (o.value) o.textContent = catName(o.value); });
  fillBkSelects(); if ($('bk_date').value) loadSlots(); updateBkSummary();
  if ($('slist').children.length) loadSchemes(spage);
}
function buildNav() { const n = $('nav'); n.replaceChildren(...SECTIONS.map(s => el('a', {href: '#' + s, 'data-go': s}, t('n_' + s)))); mark(location.hash.slice(1) || 'home'); }
function mark(s) { document.querySelectorAll('#nav a').forEach(a => a.dataset.go === s ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); }
function go(s, focus = true) { if (!SECTIONS.includes(s)) s = 'home'; SECTIONS.forEach(x => $(x).hidden = x !== s); mark(s); if (location.hash !== '#' + s) history.replaceState(null, '', '#' + s); if (focus) $('main').focus({preventScroll: true}); window.scrollTo(0, 0); if (s === 'schemes' && !$('slist').children.length) loadSchemes(1); if (s === 'booking') loadSlots(); }
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); if (g.dataset.start) $('msg').focus(); } });
addEventListener('hashchange', () => go(location.hash.slice(1), false));

async function api(url, opt) {
  try { const r = await fetch(url, opt); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.message || t('reqfail')), {data: j}); return j; }
  catch (e) { if (e.data) throw e; throw Object.assign(new Error(t('serverfail')), {net: true}); }
}
const postJSON = (u, d) => api(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({sid, ...d})});
const note = (box, msg) => { box.textContent = msg; box.hidden = !msg; };


/* ---------- translate DATA text (scheme names, descriptions, ...) ----------
   UI strings come from I18N above; scheme/document data is English in
   data/*.json, so it is translated via /api/translate and cached in the
   browser + on the server. English is kept as the element title so the
   official name is never lost. */
const CAT_T = {ta: {Education:'கல்வி', Healthcare:'சுகாதாரம்', Employment:'வேலைவாய்ப்பு', Agriculture:'விவசாயம்', Pension:'ஓய்வூதியம்', Welfare:'சமூக நலன்'},
               tanglish: {Education:'Kalvi', Healthcare:'Maruthuvam', Employment:'Velai', Agriculture:'Vivasayam', Pension:'Oivuthiyam', Welfare:'Nalan'}};
const catName = c => (CAT_T[state.lang] || {})[c] || c;
const FLAG_T = {ta: {incomplete:'முழுமையற்ற பதிவு', no_documents:'ஆவணங்கள் பட்டியலிடப்படவில்லை', no_steps:'படிகள் பட்டியலிடப்படவில்லை', closed:'மூடப்பட்டிருக்கலாம்', close_date:'முடிவுத் தேதி உள்ளது', snapshot:'அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்'},
                tanglish: {incomplete:'Incomplete record', no_documents:'Documents list pannala', no_steps:'Steps list pannala', closed:'Close aagirukalam', close_date:'Closing date irukku', snapshot:'Official site-la verify pannunga'}};

const WHY_T={ta:{'Senior citizen':'மூத்த குடிமகன்',Woman:'பெண்',Widow:'விதவை','Differently abled':'மாற்றுத்திறனாளி',Student:'மாணவர்',Farmer:'விவசாயி',Worker:'தொழிலாளி','Self-employed / unemployed':'சுயதொழில் / வேலையில்லாதவர்',Retired:'ஓய்வு பெற்றவர்',School:'பள்ளி',College:'கல்லூரி'},
 tanglish:{'Senior citizen':'Senior citizen',Woman:'Penn',Widow:'Widow','Differently abled':'Differently abled',Student:'Student',Farmer:'Vivasayi',Worker:'Worker',Retired:'Retired',School:'School',College:'College'}};
const whyName=w=>(WHY_T[state.lang]||{})[w]||w;
const MODE_T={ta:{Online:'இணையவழி',Offline:'நேரடி','Online/Offline':'இணையவழி / நேரடி','Online / Offline':'இணையவழி / நேரடி'},
 tanglish:{Online:'Online',Offline:'Offline','Online/Offline':'Online/Offline','Online / Offline':'Online / Offline'}};
const modeName=m=>(MODE_T[state.lang]||{})[m]||m;
const flagText = f => (FLAG_T[state.lang] || {})[f] || FLAGTXT[f] || f;
let trCache = {}; try { trCache = JSON.parse(localStorage.getItem('trcache2') || '{}'); } catch {}
async function translateTexts(texts) {
  if (state.lang === 'en' || state.lang === 'auto') return texts;
  const lang = state.lang, out = [...texts], missing = [];
  texts.forEach((x, i) => { const hit = trCache[lang + ':' + x]; if (hit) out[i] = hit; else if (/[A-Za-z]/.test(x)) missing.push(i); });
  for (let k = 0; k < missing.length; k += 30) {
    const batch = missing.slice(k, k + 30);
    try {
      const r = await postJSON('/api/translate', {texts: batch.map(i => texts[i]), target: lang});
      batch.forEach((idx, j) => { out[idx] = r.translations[j] || texts[idx]; if (out[idx] !== texts[idx]) trCache[lang + ':' + texts[idx]] = out[idx]; });
      if (batch.every(idx => out[idx] === texts[idx])) note($('statusbar'), t('trfail'));
    } catch { break; }  // offline: keep English, page still works
  }
  try { localStorage.setItem('trcache2', JSON.stringify(trCache)); } catch {}
  return out;
}
/* pairs: [[element, englishText], ...] — show English, then swap in translation */
function fillTranslated(pairs) {
  pairs.forEach(([e, x]) => { e.textContent = x; e.title = x; });
  if (state.lang === 'en' || state.lang === 'auto') return;
  translateTexts(pairs.map(([, x]) => x)).then(tr => pairs.forEach(([e], i) => e.textContent = tr[i]));
}
const maybeTranslate = async text => {  // chat replies: only if mostly English
  const letters = (text.match(/[A-Za-z]/g) || []).length;
  return letters > 40 && state.lang !== 'en' && state.lang !== 'auto' ? (await translateTexts([text]))[0] : text;
};

/* ---------- safe card rendering (textContent only; links limited to https) ---------- */
const FLAGTXT = {incomplete: 'Incomplete record', no_documents: 'Documents not listed', no_steps: 'Steps not listed', closed: 'May be closed', close_date: 'Has a closing date', snapshot: 'Verify on official site'};
const safeUrl = u => /^https:\/\//.test(u || '') ? u : null;
function schemeCard(c) {
  const row = el('div', {class: 'row'}, el('button', {class: 'ghost', onclick: () => detail(c.id)}, t('details')));
  const u = safeUrl(c.url); if (u) row.append(el('a', {href: u, target: '_blank', rel: 'noopener noreferrer'}, t('site') + ' ↗'));
  const h = el('h3', {}), sum = el('p', {});
  fillTranslated([[h, c.name], [sum, c.summary + (c.summary.length >= 220 ? '…' : '')]]);
  return el('article', {class: 'sc'}, h,
    el('div', {class: 'tags'}, el('span', {class: 'tag'}, c.level === 'Central' ? t('centralgov') : t('tn')), el('span', {class: 'tag'}, catName(c.category)), ...c.flags.filter(f => f !== 'snapshot').map(f => el('span', {class: 'tag w'}, '⚠ ' + flagText(f)))),
    sum, row);
}
const list = (items, ordered, raw) => { const lis = (items.length ? items : [t('notlisted')]).map(i => el('li', {}));
  if (raw) lis.forEach((li, i) => li.textContent = items[i]);
  else fillTranslated(lis.map((li, i) => [li, String((items.length ? items : [t('notlisted')])[i])]));
  return el(ordered ? 'ol' : 'ul', {class: ordered ? 'steps' : ''}, ...lis); };
async function detail(id) {
  const b = $('dlgbody'); b.replaceChildren(el('p', {}, '…')); $('dlg').showModal();
  try {
    const {card: c, related} = await api(`/api/service/${encodeURIComponent(id)}?sid=${sid}`); const u = safeUrl(c.url);
    const h = el('h2', {}), desc = el('p', {}), excl = el('p', {});
    fillTranslated([[h, c.name], [desc, c.description], [excl, String(c.exclusions || '')]]);
    b.replaceChildren(h, el('p', {class: 'muted'}, `${c.level === 'Central' ? t('centralgov') : t('tn')} · ${catName(c.category)} · ${t('application')}: ${modeName(c.mode) || t('seeofficial')}`),
      state.lang === 'ta' || state.lang === 'tanglish' ? el('p', {class: 'muted'}, t('originalname') + ': ' + c.name) : '',
      desc, el('h3', {}, t('benefits')), list([].concat(c.benefits || [])), el('h3', {}, t('eligible')), list(c.eligibility),
      ...(c.exclusions ? [el('h3', {}, t('noteligible')), excl] : []),
      el('h3', {}, t('docs')), list(c.documents), el('h3', {}, t('howapply')), list(c.steps, true),
      el('div', {class: 'banner'}, t('possible') + ' ' + c.flags.map(flagText).join(' · ') + '. ' + t('lastchecked') + ': ' + c.last_verified + '. ' + t('confirm')),
      el('p', {}, el('button', {class: 'primary', onclick: () => { $('dlg').close(); go('booking'); $('bk_service').value = '0'; $('bk_notes').value = c.name; }}, t('bk_bookhelp'))),
      u ? el('p', {}, el('a', {class: 'link', href: u, target: '_blank', rel: 'noopener noreferrer'}, t('site') + ' ↗')) : '',
      ...(related && related.length ? [el('h3', {}, t('related')), el('div', {class: 'row'}, ...related.map(r => { const btn = el('button', {class: 'ghost', onclick: () => detail(r.id)}); fillTranslated([[btn, r.name]]); return btn; }))] : []));
    postJSON('/api/log', {event: 'opened_ui', detail: id}).catch(() => {});
  } catch (e) { b.replaceChildren(el('p', {class: 'bad'}, e.message)); }
}
$('dlgx').onclick = () => $('dlg').close();

/* ---------- chat ---------- */
function addMsg(role, text, extra = {}) {
  const m = el('div', {class: 'msg ' + role + (extra.err ? ' err' : '')}); m.append(document.createTextNode(text));
  if (extra.notice) m.append(el('small', {}, extra.notice));
  if (extra.cards && extra.cards.length) m.append(el('div', {class: 'cards'}, ...extra.cards.map(schemeCard)));
  $('log').append(m); m.scrollIntoView({block: 'end'}); return m;
}
function welcome() { $('log').replaceChildren(); addMsg('bot', {en: 'Vanakkam! Ask me about a scheme, a certificate or a document, by voice or text. I give possible matches, not final eligibility.', ta: 'வணக்கம்! திட்டம், சான்றிதழ் அல்லது ஆவணம் பற்றி குரல் அல்லது எழுத்தில் கேளுங்கள். நான் சாத்தியமான பொருத்தங்களையே தருவேன்; தகுதி முடிவு அல்ல.', tanglish: 'Vanakkam! Scheme, certificate, document pathi voice-la illa type panni kelunga. Naan possible matches thaan tharuven, final eligibility illai.'}[state.lang === 'auto' ? 'en' : state.lang]); }
function chips() { const q = {en: ['Schemes for college students', 'Documents for income certificate', 'Schemes for farmers'], ta: ['கல்லூரி மாணவர்களுக்கான திட்டங்கள்', 'வருமானச் சான்றிதழுக்கு என்ன ஆவணங்கள்?', 'விவசாயிகளுக்கான திட்டங்கள்'], tanglish: ['Enakku scholarship apply panna enna documents venum?', 'Vivasayi-ku enna schemes irukku?', 'Mudhiyor pension eppadi apply panradhu?']}[state.lang === 'auto' ? 'en' : state.lang]; $('chips').replaceChildren(...q.map(x => el('button', {type: 'button', onclick: () => send(x)}, x))); }
let busy = false;
async function send(text, file = state.file) {
  text = (text || '').trim(); if (busy || (!text && !file)) return;
  if (file && !text && !state.status.ai) { /* allowed: backend validates and explains */ }
  busy = true; stopSpeak(); hideHeard(); addMsg('user', text || ('📎 ' + file.name)); $('msg').value = '';
  setMic('thinking'); const wait = addMsg('bot', t('thinking'));
  const fd = new FormData(); fd.append('message', text); fd.append('sid', sid); fd.append('lang', state.lang); fd.append('history', JSON.stringify(state.hist)); fd.append('context', state.ctx || '');
  fd.append('profile', localStorage.getItem('profile') || '{}'); if (file) { fd.append('file', file); if ($('consent').checked) fd.append('consent', '1'); }
  try {
    const r = await api('/api/chat', {method: 'POST', body: fd}); wait.remove();
    r.reply = await maybeTranslate(r.reply);
    addMsg('bot', r.reply, {notice: r.notice, cards: r.cards}); state.ctx = r.context || state.ctx; state.lastText = r.reply; state.lastLang = r.lang;
    state.hist.push({role: 'user', content: text || '[file]'}, {role: 'assistant', content: r.reply}); state.hist = state.hist.slice(-12);
    if (file && !r.needs_consent) clearFile();
    if (state.auto || state.convo) speak(r.reply, r.lang);
  } catch (e) { wait.remove(); addMsg('bot', e.message, {err: true}); if (e.data && e.data.error && file) clearFile(); }
  busy = false; setMic('idle');
}
$('chatform').onsubmit = e => { e.preventDefault(); send($('msg').value); };
$('newchat').onclick = () => { state.hist = []; state.ctx = null; stopSpeak(); clearFile(); welcome(); };
$('lang').onchange = e => { state.lang = e.target.value; applyLang(); welcome(); setMic('idle'); try { localStorage.lang = state.lang } catch {} };
$('autospeak').onchange = e => state.auto = e.target.checked; $('convo').onchange = e => { state.convo = e.target.checked; if (state.convo) { state.auto = true; $('autospeak').checked = true; } };
$('chatfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const max = state.status.max_upload_mb || 5;
  if (f.size > max * 1048576) { addMsg('bot', `${t('filetoolarge')} (${max} MB)`, {err: true}); e.target.value = ''; return; }
  state.file = f; $('fname').textContent = '📎 ' + f.name; $('fileinfo').hidden = false; $('consent').parentElement.hidden = !state.status.ai; };
function clearFile() { state.file = null; $('chatfile').value = ''; $('fileinfo').hidden = true; $('consent').checked = false; }
$('fclear').onclick = clearFile;

/* ---------- voice input ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, listening = false, autoTimer = null;
const RLANG = {auto: 'en-IN', en: 'en-IN', ta: 'ta-IN', tanglish: 'en-IN'};
function setMic(s) { const mic = $('mic'); mic.setAttribute('aria-pressed', s === 'listening'); mic.disabled = s === 'thinking'; $('micstate').textContent = s === 'listening' ? t('listening') : s === 'thinking' ? t('thinking') : s === 'speaking' ? t('speaking') : t('micidle'); document.body.classList.toggle('speaking', s === 'speaking'); }
function hideHeard() { clearTimeout(autoTimer); $('heard').hidden = true; }
function showHeard(txt) { $('heardtext').value = txt; $('heard').hidden = false; clearTimeout(autoTimer);
  if (state.convo && txt.trim()) { autoTimer = setTimeout(() => send($('heardtext').value), 2500); } }
$('heardtext').oninput = () => clearTimeout(autoTimer); $('heardsend').onclick = () => send($('heardtext').value); $('heardx').onclick = hideHeard; $('heardretry').addEventListener('pointerdown', hideHeard);
function startListen() {
  const vn = $('voicenote');
  if (!SR) { note(vn, t('voicenosupport')); $('msg').focus(); return; }
  if (!window.isSecureContext && !['localhost', '127.0.0.1'].includes(location.hostname)) { note(vn, t('voicesecure')); return; }
  stopSpeak(); note(vn, ''); rec = new SR(); rec.lang = RLANG[state.lang] || 'en-IN'; rec.interimResults = true; rec.continuous = true;  // keep listening while the button is held let final = '';
  rec.onstart = () => { listening = true; setMic('listening'); };
  rec.onresult = ev => { let tmp = ''; final = ''; for (const r of ev.results) (r.isFinal ? (final += r[0].transcript) : (tmp += r[0].transcript)); showHeard(final || tmp); clearTimeout(autoTimer); };
  rec.onerror = ev => { const m = {'not-allowed': t('micblocked'), 'service-not-allowed': t('speechblocked'), 'no-speech': t('nospeech'), 'language-not-supported': t('langnotsupport'), 'audio-capture': t('nomic'), 'network': t('speechnet')}; note(vn, m[ev.error] || t('voicefail')); };
  rec.onend = () => { listening = false; setMic('idle'); if (final.trim()) showHeard(final); };
  try { rec.start(); } catch { note(vn, t('micfail')); }
}
/* Push-to-talk: press and hold to record, release to stop. No play/pause. */
let micHeld = false;
function micPress(e) { if (e) e.preventDefault(); if (micHeld || listening) return; micHeld = true; startListen(); }
function micRelease() { if (!micHeld) return; micHeld = false; if (rec && listening) try { rec.stop(); } catch {} }
for (const id of ['mic', 'heardretry']) {
  const b = $(id); if (!b) continue;
  b.addEventListener('pointerdown', micPress);
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, micRelease);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) micPress(e); });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') micRelease(); });
  b.addEventListener('contextmenu', e => e.preventDefault());
}
window.addEventListener('pointerup', micRelease);
if (!SR) note($('voicenote'), t('voicenosupport'));

/* ---------- voice output ---------- */
const TTS = 'speechSynthesis' in window; let voices = [];
if (TTS) { const lv = () => voices = speechSynthesis.getVoices(); lv(); speechSynthesis.onvoiceschanged = lv; }
function pick(lang) { const want = lang === 'ta' ? 'ta' : 'en'; const v = voices.filter(x => x.lang.toLowerCase().startsWith(want)); return lang === 'en' || lang === 'tanglish' ? (v.find(x => /en-IN/i.test(x.lang)) || v[0]) : v[0]; }
const clean = s => s.replace(/https?:\/\/\S+/g, '').replace(/[☐•]/g, '').replace(/\n+/g, '. ').trim();
function speak(text, lang) {
  if (!TTS) { note($('voicenote'), t('ttsnosupport')); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(clean(text)); const v = pick(lang || state.lastLang);
  if (lang === 'ta' && !v) { note($('voicenote'), t('notamilvoice')); return; }
  if (lang === 'tanglish') note($('voicenote'), t('tanglishvoice'));
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
  u.onstart = () => setMic('speaking'); u.onend = u.onerror = () => setMic('idle'); speechSynthesis.speak(u);
}
function stopSpeak() { if (TTS) { speechSynthesis.cancel(); } if (!busy) setMic('idle'); }

/* ---------- scheme explorer ---------- */
let spage = 1;
async function loadSchemes(p) {
  spage = p; const q = new URLSearchParams({q: $('sq').value, category: $('scat').value, level: $('slevel').value, page: p});
  $('scount').textContent = '…'; try {
    const r = await api('/api/schemes?' + q);
    if ($('scat').options.length === 1) r.categories.forEach(c => $('scat').append(el('option', {value: c}, catName(c))));
    $('scount').textContent = `${r.total} ${t('n_schemes')} — ${t('possible')} ${t('confirm')}`;
    $('slist').replaceChildren(...(r.results.length ? r.results.map(schemeCard) : [el('p', {}, t('noschemes'))]));
    const pages = Math.ceil(r.total / 12), prev = el('button', {class: 'ghost', onclick: () => loadSchemes(p - 1)}, t('prev')), next = el('button', {class: 'ghost', onclick: () => loadSchemes(p + 1)}, t('next'));
    prev.disabled = p <= 1; next.disabled = p >= pages; $('spager').replaceChildren(...(pages > 1 ? [prev, el('span', {}, `${p} / ${pages}`), next] : []));
  } catch (e) { $('scount').textContent = e.message; }
}
$('sform').onsubmit = e => { e.preventDefault(); loadSchemes(1); };

/* ---------- documents + guidance (same endpoint, two views) ---------- */
async function procs(q, box, steps) {
  box.replaceChildren(el('p', {}, '…')); try {
    const r = await api(`/api/documents?sid=${sid}&q=${encodeURIComponent(q)}`);
    box.replaceChildren(...(r.results.length ? r.results.map(i => { const u = safeUrl(i.url);
      const h = el('h3', {}), nt = el('p', {class: 'muted'}); fillTranslated([[h, i.title], [nt, i.note || '']]);
      return el('div', {class: 'panel'}, h, el('span', {class: 'tag'}, i.type),
        ...(steps ? [el('h4', {}, t('steps')), list(i.steps, true), el('h4', {}, t('docs')), list(i.docs)] : [el('h4', {}, t('checklist')), list(i.docs.map(d => '☐ ' + d))]),
        i.note ? nt : '', el('p', {class: 'muted'}, t('formatnote')),
        u ? el('p', {}, el('a', {class: 'link', href: u, target: '_blank', rel: 'noopener noreferrer'}, t('site') + ' ↗')) : el('p', {class: 'muted'}, t('noofficial'))); }) : [el('p', {}, t('nothingfound'))]));
  } catch (e) { box.replaceChildren(el('p', {class: 'bad'}, e.message)); }
}
$('dform').onsubmit = e => { e.preventDefault(); $('dq').value.trim() && procs($('dq').value, $('dres'), false); };
$('gform').onsubmit = e => { e.preventDefault(); $('gq').value.trim() && procs($('gq').value, $('gres'), true); };
$('vfile').onchange = async e => { const f = e.target.files[0]; if (!f) return; const box = $('vres'); box.textContent = '…'; const fd = new FormData(); fd.append('file', f);
  try { const r = await api('/api/validate-file', {method: 'POST', body: fd}); box.className = 'ok'; box.textContent = '✔ ' + r.message + ` (${r.info.size_kb} KB${r.info.pages ? ', ' + r.info.pages + ' page(s)' : ''})`; }
  catch (er) { box.className = 'bad'; box.textContent = '✖ ' + er.message; } };

/* ---------- my recommendations ---------- */
const PF = ['age', 'gender', 'occupation', 'education', 'community', 'state', 'widow', 'disabled'];
function loadProfile() { try { const p = JSON.parse(localStorage.getItem('profile') || '{}'); PF.forEach(k => { const e = $('p_' + k); if (e && p[k] !== undefined) e.type === 'checkbox' ? e.checked = !!p[k] : e.value = p[k]; }); } catch {} }
$('pform').onsubmit = async e => { e.preventDefault(); const p = {}; PF.forEach(k => { const e = $('p_' + k); p[k] = e.type === 'checkbox' ? e.checked : e.value; }); try { localStorage.setItem('profile', JSON.stringify(p)); } catch {}
  const filled = Object.values(p).filter(v => v && v !== 'Tamil Nadu').length; $('pres').replaceChildren(el('p', {}, '…'));
  try { const r = await postJSON('/api/matches', {profile: p});
    $('pres').replaceChildren(el('div', {class: 'banner'}, filled < 3 ? t('broadmatch') : t('possiblematch')),
      el('div', {class: 'grid'}, ...(r.matches.length ? r.matches.map(m => { const h = el('h3', {}); fillTranslated([[h, m.name]]);
        return el('article', {class: 'sc'}, h, el('p', {}, t('matchedon') + ': ' + m.why.map(whyName).join(', ')), el('div', {class: 'row'}, el('button', {class: 'ghost', onclick: () => detail(m.id)}, t('details')))); }) : [el('p', {}, t('nomatch'))])));
  } catch (er) { $('pres').replaceChildren(el('p', {class: 'bad'}, er.message)); } };
$('pclear').onclick = () => { try { localStorage.removeItem('profile'); } catch {} $('pform').reset(); $('pres').replaceChildren(); };


/* ---------- allotted seat booking (easy booking for people) ---------- */
const BK = {
 services: {en: ['Scheme application help','Document verification','Certificate service','Pension / welfare help','Education admission help','Business scheme help'],
            ta: ['திட்ட விண்ணப்ப உதவி','ஆவணச் சரிபார்ப்பு','சான்றிதழ் சேவை','ஓய்வூதியம் / நல உதவி','கல்வி சேர்க்கை உதவி','வணிகத் திட்ட உதவி'],
            tanglish: ['Scheme application help','Document verification','Certificate service','Pension / welfare help','Education admission help','Business scheme help']},
 districts: [
  ['Ariyalur','அரியலூர்',['Ariyalur','Jayankondam','Sendurai']],
  ['Chengalpattu','செங்கல்பட்டு',['Chengalpattu','Tambaram','Pallavaram','Maraimalai Nagar']],
  ['Chennai','சென்னை',['Egmore','Anna Nagar','Velachery','Ambattur','T Nagar']],
  ['Coimbatore','கோயம்புத்தூர்',['Coimbatore','Pollachi','Mettupalayam','Sulur','Annur']],
  ['Cuddalore','கடலூர்',['Cuddalore','Chidambaram','Panruti','Virudhachalam']],
  ['Dharmapuri','தருமபுரி',['Dharmapuri','Harur','Palacode']],
  ['Dindigul','திண்டுக்கல்',['Dindigul','Palani','Oddanchatram','Nilakottai']],
  ['Erode','ஈரோடு',['Erode','Gobichettipalayam','Bhavani','Perundurai']],
  ['Kallakurichi','கள்ளக்குறிச்சி',['Kallakurichi','Ulundurpet','Sankarapuram']],
  ['Kancheepuram','காஞ்சிபுரம்',['Kancheepuram','Sriperumbudur','Walajabad']],
  ['Kanyakumari','கன்னியாகுமரி',['Nagercoil','Thuckalay','Kuzhithurai','Kanyakumari']],
  ['Karur','கரூர்',['Karur','Kulithalai','Aravakurichi']],
  ['Krishnagiri','கிருஷ்ணகிரி',['Krishnagiri','Hosur','Denkanikottai']],
  ['Madurai','மதுரை',['Madurai','Melur','Usilampatti','Thirumangalam']],
  ['Mayiladuthurai','மயிலாடுதுறை',['Mayiladuthurai','Sirkazhi','Kuthalam']],
  ['Nagapattinam','நாகப்பட்டினம்',['Nagapattinam','Vedaranyam','Kilvelur']],
  ['Namakkal','நாமக்கல்',['Namakkal','Rasipuram','Tiruchengode','Paramathi Velur']],
  ['Nilgiris','நீலகிரி',['Udhagamandalam (Ooty)','Coonoor','Kotagiri','Gudalur']],
  ['Perambalur','பெரம்பலூர்',['Perambalur','Veppanthattai','Alathur']],
  ['Pudukkottai','புதுக்கோட்டை',['Pudukkottai','Aranthangi','Alangudi']],
  ['Ramanathapuram','இராமநாதபுரம்',['Ramanathapuram','Rameswaram','Paramakudi','Kamuthi']],
  ['Ranipet','இராணிப்பேட்டை',['Ranipet','Arakkonam','Arcot','Walajah']],
  ['Salem','சேலம்',['Salem','Attur','Mettur','Omalur','Edappadi']],
  ['Sivaganga','சிவகங்கை',['Sivaganga','Karaikudi','Devakottai','Manamadurai']],
  ['Tenkasi','தென்காசி',['Tenkasi','Sankarankovil','Kadayanallur']],
  ['Thanjavur','தஞ்சாவூர்',['Thanjavur','Kumbakonam','Pattukkottai','Papanasam']],
  ['Theni','தேனி',['Theni','Periyakulam','Bodinayakanur','Cumbum']],
  ['Thoothukudi','தூத்துக்குடி',['Thoothukudi','Kovilpatti','Tiruchendur','Sathankulam']],
  ['Tiruchirappalli','திருச்சிராப்பள்ளி',['Tiruchirappalli','Srirangam','Lalgudi','Musiri','Manapparai']],
  ['Tirunelveli','திருநெல்வேலி',['Tirunelveli','Ambasamudram','Cheranmahadevi','Nanguneri']],
  ['Tirupathur','திருப்பத்தூர்',['Tirupathur','Ambur','Vaniyambadi','Jolarpettai']],
  ['Tiruppur','திருப்பூர்',['Tiruppur','Udumalaipettai','Dharapuram','Avinashi']],
  ['Tiruvallur','திருவள்ளூர்',['Tiruvallur','Avadi','Ponneri','Gummidipoondi','Poonamallee']],
  ['Tiruvannamalai','திருவண்ணாமலை',['Tiruvannamalai','Arani','Polur','Vandavasi','Chengam']],
  ['Tiruvarur','திருவாரூர்',['Tiruvarur','Mannargudi','Needamangalam','Thiruthuraipoondi']],
  ['Vellore','வேலூர்',['Vellore','Katpadi','Gudiyatham','Pernambut']],
  ['Viluppuram','விழுப்புரம்',['Viluppuram','Tindivanam','Gingee','Vanur']],
  ['Virudhunagar','விருதுநகர்',['Virudhunagar','Rajapalayam','Srivilliputhur','Aruppukottai','Sivakasi']]],
 priorities: {en: ['General','Senior citizen (60+)','Pregnant woman','Person with disability','Widow / single parent'],
              ta: ['பொது','மூத்த குடிமகன் (60+)','கர்ப்பிணிப் பெண்','மாற்றுத்திறனாளி','விதவை / தனிப் பெற்றோர்'],
              tanglish: ['General','Senior citizen (60+)','Pregnant woman','Person with disability','Widow / single parent']}};
const bkLang = () => BK.services[state.lang] ? state.lang : 'en';
let bkTime = '';
const bkDistrict = () => BK.districts[+$('bk_district').value || 0];
const bkCentreEn = () => { const d = bkDistrict(); return `${d[0]} \u2013 ${d[2][+$('bk_centre').value || 0]} e-Sevai Centre`; };
const bkCentreLabel = (centre, L) => { const m = String(centre).match(/^(.+?) \u2013 (.+?) e-Sevai (?:Centre|Maiyam)$/);
  if (!m) return centre; const d = BK.districts.find(x => x[0] === m[1]);
  return L === 'ta' && d ? `${d[1]} \u2013 ${m[2]} \u0b87-\u0b9a\u0bc7\u0bb5\u0bc8 \u0bae\u0bc8\u0baf\u0bae\u0bcd` : centre; };
function fillBkPlaces() {
  const L = bkLang(), d = bkDistrict(), e = $('bk_centre'), v = e.value;
  e.replaceChildren(...d[2].map((place, i) => el('option', {value: i},
    L === 'ta' ? `${place} \u0b87-\u0b9a\u0bc7\u0bb5\u0bc8 \u0bae\u0bc8\u0baf\u0bae\u0bcd` : `${place} e-Sevai Centre`)));
  if (v !== '' && +v < d[2].length) e.value = v;
}

function fillBkSelects() {
  const L = bkLang();
  [['bk_service', BK.services[L]], ['bk_priority', BK.priorities[L]]].forEach(([id, items]) => {
    const e = $(id), v = e.value; e.replaceChildren(...items.map((x, i) => el('option', {value: i}, x))); if (v !== '') e.value = v; });
  const de = $('bk_district'), dv = de.value;
  de.replaceChildren(...BK.districts.map((d, i) => el('option', {value: i}, L === 'ta' ? d[1] : d[0])));
  de.value = dv !== '' ? dv : BK.districts.findIndex(d => d[0] === 'Coimbatore');
  fillBkPlaces();
  const d = $('bk_date'); d.min = new Date().toISOString().slice(0, 10); if (!d.value) d.value = d.min;
}
async function loadSlots() {
  if (!$('bk_date').value) return;
  try {
    const r = await api(`/api/seats?centre=${encodeURIComponent(bkCentreEn())}&date=${$('bk_date').value}`);
    $('bk_slots').replaceChildren(...r.slots.map(sl => {
      const b = el('button', {type: 'button', class: 'slot' + (sl.available <= 0 ? ' full' : '') + (bkTime === sl.time ? ' sel' : ''),
        onclick: () => { bkTime = sl.time; loadSlots(); }},
        el('b', {}, sl.time), el('br'), `${t('bk_allotted')}: ${sl.allotted} · ${t('bk_booked')}: ${sl.booked}`, el('br'),
        el('span', {class: sl.available > 0 ? 'avail' : 'fulltxt'}, sl.available > 0 ? `${t('bk_available')}: ${sl.available}` : t('bk_full')));
      b.disabled = sl.available <= 0; return b; }));
    $('bk_slotmsg').textContent = '';
  } catch (e) { $('bk_slotmsg').textContent = e.message; }
  updateBkSummary();
}
function updateBkSummary() {
  const box = $('bk_summary'); if (!box) return;
  box.textContent = bkTime ? `${t('bk_centre')}: ${bkCentreLabel(bkCentreEn(), bkLang())} · ${t('bk_date')}: ${$('bk_date').value} · ${bkTime} · ${t('bk_seats')} ${$('bk_seats').value}` : t('bk_pick');
}
$('bk_district').onchange = () => { bkTime = ''; fillBkPlaces(); loadSlots(); }; $('bk_centre').onchange = () => { bkTime = ''; loadSlots(); }; $('bk_date').onchange = () => { bkTime = ''; loadSlots(); }; $('bk_seats').onchange = updateBkSummary;
$('bkform').onsubmit = async e => {
  e.preventDefault();
  const name = $('bk_name').value.trim(), mobile = $('bk_mobile').value.trim();
  if (!name || !/^[6-9]\d{9}$/.test(mobile) || !$('bk_date').value || !bkTime) { $('bk_msg').textContent = t('bk_fill'); $('bk_msg').className = 'bad'; return; }
  $('bk_msg').textContent = '…'; $('bk_msg').className = '';
  try {
    const r = await postJSON('/api/book', {name, mobile, service: BK.services.en[$('bk_service').value],
      centre: bkCentreEn(), date: $('bk_date').value, time: bkTime,
      seats: +$('bk_seats').value, priority: BK.priorities.en[$('bk_priority').value], notes: $('bk_notes').value.trim()});
    const b = r.booking, L = bkLang(), box = $('bk_success'); box.hidden = false;
    box.replaceChildren(el('h3', {class: 'ok'}, '✓ ' + t('bk_ok')),
      el('p', {}, `${t('bk_id')}: ${b.booking_code}`), el('p', {}, `${t('bk_token')}: ${b.token}`),
      el('p', {}, `${b.name} · ${b.date} · ${b.time}`),
      el('p', {}, bkCentreLabel(b.centre, L)),
      el('p', {}, `${BK.services[L][BK.services.en.indexOf(b.service)] || b.service} · ${t('bk_seats')} ${b.seats}`),
      el('p', {class: 'muted'}, t('bk_come')),
      el('button', {class: 'ghost', onclick: () => window.print()}, t('bk_print')));
    $('bk_msg').textContent = ''; box.scrollIntoView({behavior: 'smooth'}); loadSlots();
  } catch (er) { $('bk_msg').textContent = er.message; $('bk_msg').className = 'bad'; loadSlots(); }
};
async function loadMyBookings() {
  const m = $('bk_mymobile').value.trim(), box = $('bk_mylist'); box.replaceChildren(el('p', {}, '…'));
  try {
    const r = await api('/api/bookings?mobile=' + encodeURIComponent(m)), L = bkLang();
    box.replaceChildren(...(r.bookings.length ? r.bookings.map(b => el('div', {class: 'panel'},
      el('p', {}, `${b.booking_code} · ${t('bk_token')} ${b.token} · `, el('b', {class: b.status === 'booked' ? 'ok' : 'bad'}, b.status === 'booked' ? t('bk_active') : t('bk_cancelled'))),
      el('p', {class: 'muted'}, `${b.date} ${b.time} · ${bkCentreLabel(b.centre, L)} · ${t('bk_seats')} ${b.seats}`),
      b.status === 'booked' ? el('button', {class: 'ghost', onclick: async () => { await postJSON('/api/cancel', {booking_code: b.booking_code, mobile: m}); loadMyBookings(); loadSlots(); }}, t('bk_cancel')) : ''))
      : [el('p', {}, t('bk_none'))]));
  } catch (e) { box.replaceChildren(el('p', {class: 'bad'}, e.message)); }
}
$('bk_find').onclick = loadMyBookings;

const ABOUT = {
 en: [['What this is', 'A guidance tool that helps you understand welfare schemes and documents. It is not a government website and cannot apply for you or approve anything.'],
  ['How to use the assistant', ['Press and hold the big microphone, speak in Tamil, English or Tanglish, then release. Check the recognised text, edit it if needed, then Send.', 'Turn on “Read answers aloud” to hear replies. Tamil voice needs a Tamil voice installed on your device.', 'Prefer typing? Use the text box. It works in every browser.', 'Book a seat at a service centre from the Seat Booking tab, so you do not wait in a long queue.']],
  ['Limits', ['Scheme data is a dated snapshot of the myScheme portal and some records are incomplete. Always confirm on the official source.', 'Results are possible matches, never a guarantee of eligibility or approval.', 'Without an AI key the assistant answers from built-in data only and cannot read your files.']],
  ['Privacy', ['Never share Aadhaar numbers, OTPs, passwords, PINs or bank details. The assistant will not use them.', 'Uploaded files are checked in memory and are not saved. If you choose AI explanation, the file is sent to an external AI service only after you tick the consent box.', 'Your profile stays in your browser. Typed or spoken questions are not stored by this website. Browser speech recognition may send audio to your browser vendor’s speech service.', 'Seat booking stores only the name, mobile, centre, date and time you give, so your seat can be held and found again.']]],
 ta: [['இது என்ன', 'நலத்திட்டங்கள் மற்றும் ஆவணங்களைப் புரிந்துகொள்ள உதவும் வழிகாட்டி கருவி. இது அரசு இணையதளம் அல்ல; உங்களுக்காக விண்ணப்பிக்கவோ ஒப்புதல் தரவோ முடியாது.'],
  ['உதவியாளரை எப்படிப் பயன்படுத்துவது', ['பெரிய மைக்கை அழுத்தி தமிழ், ஆங்கிலம் அல்லது டாங்கிலிஷில் பேசுங்கள். கேட்ட உரையைச் சரிபார்த்து, தேவையெனில் திருத்தி, அனுப்புங்கள்.', 'பதிலைக் கேட்க “பதிலைச் சத்தமாகப் படி” என்பதை இயக்குங்கள். தமிழ்க் குரலுக்கு உங்கள் சாதனத்தில் தமிழ்க் குரல் தேவை.', 'எழுத விரும்புகிறீர்களா? உரைப் பெட்டியைப் பயன்படுத்துங்கள். எல்லா உலாவிகளிலும் வேலை செய்யும்.', 'நீண்ட வரிசையில் காத்திருக்காமல் இருக்க, இருக்கை முன்பதிவு பக்கத்தில் சேவை மைய இருக்கையை முன்பதிவு செய்யுங்கள்.']],
  ['வரம்புகள்', ['திட்டத் தரவு myScheme தளத்தின் பழைய பதிவு; சில பதிவுகள் முழுமையற்றவை. அதிகாரப்பூர்வ மூலத்தில் உறுதிப்படுத்தவும்.', 'முடிவுகள் சாத்தியமான பொருத்தங்களே; தகுதி அல்லது ஒப்புதலுக்கு உத்தரவாதம் அல்ல.', 'AI விசை இல்லாமல் உதவியாளர் உள்ளமைந்த தரவிலிருந்து மட்டுமே பதிலளிக்கும்; கோப்புகளைப் படிக்க முடியாது.']],
  ['தனியுரிமை', ['ஆதார் எண், OTP, கடவுச்சொல், PIN, வங்கி விவரங்களைப் பகிர வேண்டாம். உதவியாளர் அவற்றைப் பயன்படுத்தாது.', 'பதிவேற்றிய கோப்புகள் நினைவகத்தில் சரிபார்க்கப்படும்; சேமிக்கப்படாது.', 'உங்கள் விவரம் உங்கள் உலாவியில் மட்டுமே இருக்கும்.', 'இருக்கை முன்பதிவில் நீங்கள் தரும் பெயர், கைபேசி, மையம், தேதி, நேரம் மட்டுமே சேமிக்கப்படும்.']]],
 tanglish: [['Idhu enna', 'Welfare schemes, documents purinjukka help panra guidance tool. Idhu government website illai; ungalukkaga apply panna mudiyadhu.'],
  ['Assistant eppadi use panradhu', ['Periya mic-a press panni pudichu Tamil, English illa Tanglish-la pesi, mudinjadhum vidunga. Ketka text-a check panni Send pannunga.', 'Pathilai kekka “Read answers aloud” on pannunga.', 'Type panna virumbina text box use pannunga.', 'Long queue-la wait pannaama Seat Booking tab-la seat book pannunga.']],
  ['Limits', ['Scheme data myScheme portal-oda pazhaiya snapshot. Official source-la confirm pannunga.', 'Results possible matches dhaan, guarantee illai.']],
  ['Privacy', ['Aadhaar number, OTP, password, PIN, bank details share panna vendam.', 'Upload panna files save aagathu.', 'Seat booking-la name, mobile, centre, date, time mattum save aagum.']]]};
function about() { const rows = ABOUT[state.lang] || ABOUT.en;
  $('abouttext').replaceChildren(...rows.flatMap(([h, body]) => [el('h3', {}, h), Array.isArray(body) ? list(body, false, true) : el('p', {}, body)])); }

(async () => { try { state.lang = localStorage.lang || 'auto'; $('lang').value = state.lang; } catch {}
  loadProfile(); applyLang(); welcome(); go(location.hash.slice(1) || 'home', false);
  try { state.status = await api('/api/status'); $('maxmb').textContent = state.status.max_upload_mb; note($('statusbar'), state.status.ai ? '' : t('statusbasic')); }
  catch (e) { note($('statusbar'), e.message); } })();
