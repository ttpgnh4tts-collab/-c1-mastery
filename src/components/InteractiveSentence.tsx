import{useState}from'react';import{Bookmark,X}from'lucide-react';
type Entry={lemma:string;type:string;meaning:string;gender?:string;plural?:string;infinitive?:string;praeteritum?:string;perfekt?:string;partizip?:string;example?:string;exampleTranslation?:string;note?:string};
const lexicon:Record<string,Entry>={
'die':{lemma:'der / die / das',type:'bestimmter Artikel',meaning:'أداة تعريف؛ يتحدد معناها حسب جنس الاسم وحالته الإعرابية.'},
'der':{lemma:'der',type:'bestimmter Artikel',meaning:'أداة تعريف للمذكر أو في حالات إعرابية أخرى.'},
'das':{lemma:'das',type:'bestimmter Artikel',meaning:'أداة تعريف للمحايد أو في حالات إعرابية أخرى.'},
'und':{lemma:'und',type:'Konjunktion',meaning:'و'},
'oder':{lemma:'oder',type:'Konjunktion',meaning:'أو'},
'aber':{lemma:'aber',type:'Konjunktion / Adverb',meaning:'لكن؛ غير أن'},
'auch':{lemma:'auch',type:'Adverb',meaning:'أيضًا'},
'nicht':{lemma:'nicht',type:'Negationspartikel',meaning:'لا؛ ليس'},
'mit':{lemma:'mit',type:'Präposition + Dativ',meaning:'مع؛ بواسطة'},
'für':{lemma:'für',type:'Präposition + Akkusativ',meaning:'من أجل؛ لـ'},
'von':{lemma:'von',type:'Präposition + Dativ',meaning:'من؛ بواسطة'},
'in':{lemma:'in',type:'Wechselpräposition',meaning:'في؛ إلى حسب السياق'},
'auf':{lemma:'auf',type:'Wechselpräposition',meaning:'على؛ إلى حسب السياق'},
'zu':{lemma:'zu',type:'Präposition / Infinitivpartikel',meaning:'إلى؛ أو أداة zu مع المصدر'},
'den':{lemma:'der',type:'Artikel / Pronomen',meaning:'أداة تعريف أو ضمير؛ غالبًا Akkusativ مذكر أو Dativ جمع حسب السياق.'},
'dem':{lemma:'der / das',type:'Artikel / Pronomen',meaning:'أداة تعريف أو ضمير في حالة Dativ.'},
'ist':{lemma:'sein',type:'Verb, 3. Person Singular Präsens',meaning:'يكون؛ هو',infinitive:'sein',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
'sind':{lemma:'sein',type:'Verb, Präsens',meaning:'يكونون / يكونوا',infinitive:'sein',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
'war':{lemma:'sein',type:'Verb, Präteritum',meaning:'كان',infinitive:'sein',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
'hat':{lemma:'haben',type:'Verb, 3. Person Singular Präsens',meaning:'لديه؛ وقد يُستخدم فعلًا مساعدًا',infinitive:'haben',praeteritum:'hatte',perfekt:'hat gehabt',partizip:'gehabt'},
'werden':{lemma:'werden',type:'Verb / Hilfsverb',meaning:'يصبح؛ ويُستخدم أيضًا لتكوين المستقبل والمبني للمجهول',infinitive:'werden',praeteritum:'wurde',perfekt:'ist geworden',partizip:'geworden'},
'können':{lemma:'können',type:'Modalverb',meaning:'يستطيع؛ يمكن',infinitive:'können',praeteritum:'konnte',perfekt:'hat gekonnt',partizip:'gekonnt'},
'muss':{lemma:'müssen',type:'Modalverb, 3. Person Singular',meaning:'يجب؛ يتعين عليه',infinitive:'müssen',praeteritum:'musste',perfekt:'hat gemusst',partizip:'gemusst'},
'Menschen':{lemma:'der Mensch',type:'Substantiv, maskulin (Plural)',meaning:'الناس؛ البشر',gender:'der',plural:'die Menschen'},
'Mensch':{lemma:'der Mensch',type:'Substantiv, maskulin',meaning:'إنسان؛ شخص',gender:'der',plural:'die Menschen'},
 'Digitalisierung':{lemma:'die Digitalisierung',type:'Substantiv, feminin',meaning:'الرقمنة؛ التحول الرقمي',gender:'die',plural:'kein üblicher Plural',example:'Die Digitalisierung verändert unseren Alltag.',exampleTranslation:'تغيّر الرقمنة حياتنا اليومية.'},
'Technologien':{lemma:'die Technologie',type:'Substantiv, feminin (Plural)',meaning:'التقنيات',gender:'die',plural:'die Technologien'},
'Technologie':{lemma:'die Technologie',type:'Substantiv, feminin',meaning:'التكنولوجيا؛ التقنية',gender:'die',plural:'die Technologien'},
'Alltag':{lemma:'der Alltag',type:'Substantiv, maskulin',meaning:'الحياة اليومية؛ الروتين اليومي',gender:'der',plural:'die Alltage (selten)'},
'Entwicklung':{lemma:'die Entwicklung',type:'Substantiv, feminin',meaning:'التطور؛ التنمية',gender:'die',plural:'die Entwicklungen'},
'Fortschritt':{lemma:'der Fortschritt',type:'Substantiv, maskulin',meaning:'التقدم',gender:'der',plural:'die Fortschritte'},
'Anwendungen':{lemma:'die Anwendung',type:'Substantiv, feminin (Plural)',meaning:'التطبيقات؛ الاستخدامات',gender:'die',plural:'die Anwendungen'},
'Anwendung':{lemma:'die Anwendung',type:'Substantiv, feminin',meaning:'تطبيق؛ استخدام',gender:'die',plural:'die Anwendungen'},
'Abhängigkeiten':{lemma:'die Abhängigkeit',type:'Substantiv, feminin (Plural)',meaning:'حالات الاعتماد؛ التبعيات',gender:'die',plural:'die Abhängigkeiten'},
'Abhängigkeit':{lemma:'die Abhängigkeit',type:'Substantiv, feminin',meaning:'اعتماد؛ تبعية',gender:'die',plural:'die Abhängigkeiten'},
'Kommunikation':{lemma:'die Kommunikation',type:'Substantiv, feminin',meaning:'التواصل؛ الاتصال',gender:'die',plural:'die Kommunikationen (selten)'},
 'Verantwortung':{lemma:'die Verantwortung',type:'Substantiv, feminin',meaning:'المسؤولية',gender:'die',plural:'die Verantwortungen',example:'Unternehmen tragen gesellschaftliche Verantwortung.',exampleTranslation:'تتحمل الشركات مسؤولية مجتمعية.'},
'Bildung':{lemma:'die Bildung',type:'Substantiv, feminin',meaning:'التعليم؛ التكوين',gender:'die'},
 'Gefahr':{lemma:'die Gefahr',type:'Substantiv, feminin',meaning:'الخطر',gender:'die',plural:'die Gefahren',example:'Es besteht die Gefahr sozialer Ausgrenzung.',exampleTranslation:'هناك خطر حدوث إقصاء اجتماعي.'},
'Frage':{lemma:'die Frage',type:'Substantiv, feminin',meaning:'السؤال؛ المسألة',gender:'die',plural:'die Fragen'},
'Grenze':{lemma:'die Grenze',type:'Substantiv, feminin',meaning:'الحد؛ الحدود الفاصلة',gender:'die',plural:'die Grenzen'},
'Regeln':{lemma:'die Regel',type:'Substantiv, feminin (Plural)',meaning:'القواعد',gender:'die',plural:'die Regeln'},
'Regel':{lemma:'die Regel',type:'Substantiv, feminin',meaning:'قاعدة',gender:'die',plural:'die Regeln'},
 'Zugang':{lemma:'der Zugang',type:'Substantiv, maskulin',meaning:'الوصول؛ إمكانية الدخول',gender:'der',plural:'die Zugänge',example:'Nicht alle Menschen haben Zugang zum Internet.',exampleTranslation:'ليس لدى جميع الناس إمكانية الوصول إلى الإنترنت.'},
'Erfahrungen':{lemma:'die Erfahrung',type:'Substantiv, feminin (Plural)',meaning:'الخبرات؛ التجارب',gender:'die',plural:'die Erfahrungen'},
'Erfahrung':{lemma:'die Erfahrung',type:'Substantiv, feminin',meaning:'خبرة؛ تجربة',gender:'die',plural:'die Erfahrungen'},
 'Kompetenz':{lemma:'die Kompetenz',type:'Substantiv, feminin',meaning:'الكفاءة؛ القدرة',gender:'die',plural:'die Kompetenzen',example:'Digitale Kompetenz wird immer wichtiger.',exampleTranslation:'أصبحت الكفاءة الرقمية أكثر أهمية.'},
'Angebote':{lemma:'das Angebot',type:'Substantiv, neutrum (Plural)',meaning:'العروض؛ الخدمات المتاحة',gender:'das',plural:'die Angebote'},
'Angebot':{lemma:'das Angebot',type:'Substantiv, neutrum',meaning:'عرض؛ خدمة متاحة',gender:'das',plural:'die Angebote'},
'Informationen':{lemma:'die Information',type:'Substantiv, feminin (Plural)',meaning:'المعلومات',gender:'die',plural:'die Informationen'},
'Information':{lemma:'die Information',type:'Substantiv, feminin',meaning:'معلومة',gender:'die',plural:'die Informationen'},
'Datenschutz':{lemma:'der Datenschutz',type:'Substantiv, maskulin',meaning:'حماية البيانات',gender:'der'},
'Unternehmen':{lemma:'das Unternehmen',type:'Substantiv, neutrum',meaning:'شركة؛ مؤسسة',gender:'das',plural:'die Unternehmen'},
'Politik':{lemma:'die Politik',type:'Substantiv, feminin',meaning:'السياسة',gender:'die'},
'Schulen':{lemma:'die Schule',type:'Substantiv, feminin (Plural)',meaning:'المدارس',gender:'die',plural:'die Schulen'},
'Schule':{lemma:'die Schule',type:'Substantiv, feminin',meaning:'مدرسة',gender:'die',plural:'die Schulen'},
'soziale':{lemma:'sozial',type:'Adjektiv, flektiert',meaning:'اجتماعي؛ اجتماعية'},
'sozialen':{lemma:'sozial',type:'Adjektiv, flektiert',meaning:'اجتماعي؛ اجتماعية'},
'digitale':{lemma:'digital',type:'Adjektiv, flektiert',meaning:'رقمي؛ رقمية'},
'digitalen':{lemma:'digital',type:'Adjektiv, flektiert',meaning:'رقمي؛ رقمية'},
'öffentliche':{lemma:'öffentlich',type:'Adjektiv, flektiert',meaning:'عام؛ حكومي'},
'öffentlichen':{lemma:'öffentlich',type:'Adjektiv, flektiert',meaning:'عام؛ حكومي'},
'persönliche':{lemma:'persönlich',type:'Adjektiv, flektiert',meaning:'شخصي'},
'persönlichen':{lemma:'persönlich',type:'Adjektiv, flektiert',meaning:'شخصي'},
'kritisch':{lemma:'kritisch',type:'Adjektiv/Adverb',meaning:'نقدي؛ نقديًا'},
'zugänglich':{lemma:'zugänglich',type:'Adjektiv',meaning:'متاح؛ سهل الوصول'},
'verlässlich':{lemma:'verlässlich',type:'Adjektiv',meaning:'موثوق'},
 'unbestreitbar':{lemma:'unbestreitbar',type:'Adjektiv/Adverb',meaning:'لا يمكن إنكاره؛ مؤكد',example:'Die Digitalisierung hat unbestreitbare Vorteile.',exampleTranslation:'للرقمنة مزايا لا يمكن إنكارها.'},
 'verkürzt':{lemma:'verkürzen',type:'Partizip II / Adjektiv',meaning:'مختصر؛ بصورة مخلّة',infinitive:'verkürzen',praeteritum:'verkürzte',perfekt:'hat verkürzt',partizip:'verkürzt',example:'Es wäre verkürzt, das Problem nur technisch zu betrachten.',exampleTranslation:'سيكون من المخلّ النظر إلى المشكلة من الجانب التقني فقط.'},
 'verschwimmt':{lemma:'verschwimmen',type:'Verb, 3. Person Singular Präsens',meaning:'تتلاشى حدوده؛ يصبح غير واضح',infinitive:'verschwimmen',praeteritum:'verschwamm',perfekt:'ist verschwommen',partizip:'verschwommen',example:'Die Grenze zwischen Arbeit und Freizeit verschwimmt.',exampleTranslation:'تتلاشى الحدود بين العمل ووقت الفراغ.'},
 'verschwimmen':{lemma:'verschwimmen',type:'Verb, Infinitiv',meaning:'تتلاشى حدوده؛ يصبح غير واضح',infinitive:'verschwimmen',praeteritum:'verschwamm',perfekt:'ist verschwommen',partizip:'verschwommen',example:'Die Grenze zwischen Arbeit und Freizeit verschwimmt.',exampleTranslation:'تتلاشى الحدود بين العمل ووقت الفراغ.'},
'erschweren':{lemma:'erschweren',type:'Verb, Infinitiv',meaning:'يجعل الأمر أكثر صعوبة',infinitive:'erschweren',praeteritum:'erschwerte',perfekt:'hat erschwert',partizip:'erschwert'},
'ermöglichen':{lemma:'ermöglichen',type:'Verb, Infinitiv',meaning:'يتيح؛ يمكّن',infinitive:'ermöglichen',praeteritum:'ermöglichte',perfekt:'hat ermöglicht',partizip:'ermöglicht'},
'verändern':{lemma:'verändern',type:'Verb, Infinitiv',meaning:'يغيّر؛ يبدّل',infinitive:'verändern',praeteritum:'veränderte',perfekt:'hat verändert',partizip:'verändert'},
'verändert':{lemma:'verändern',type:'Verb, Präsens/Partizip II',meaning:'يغيّر؛ تغيّر',infinitive:'verändern',praeteritum:'veränderte',perfekt:'hat verändert',partizip:'verändert'},
'profitieren':{lemma:'profitieren',type:'Verb, Infinitiv',meaning:'يستفيد',infinitive:'profitieren',praeteritum:'profitierte',perfekt:'hat profitiert',partizip:'profitiert'},
'abschaffen':{lemma:'abschaffen',type:'trennbares Verb',meaning:'يلغي؛ يستغني عن',infinitive:'abschaffen',praeteritum:'schaffte ab',perfekt:'hat abgeschafft',partizip:'abgeschafft'},
'übernehmen':{lemma:'übernehmen',type:'Verb',meaning:'يتولى؛ يتبنّى',infinitive:'übernehmen',praeteritum:'übernahm',perfekt:'hat übernommen',partizip:'übernommen'},
'verstehen':{lemma:'verstehen',type:'Verb',meaning:'يفهم',infinitive:'verstehen',praeteritum:'verstand',perfekt:'hat verstanden',partizip:'verstanden'},
'stellen':{lemma:'stellen',type:'Verb',meaning:'يضع؛ يطرح',infinitive:'stellen',praeteritum:'stellte',perfekt:'hat gestellt',partizip:'gestellt'},
'verbinden':{lemma:'verbinden',type:'Verb',meaning:'يربط؛ يصل',infinitive:'verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'},
'erweitern':{lemma:'erweitern',type:'Verb',meaning:'يوسّع؛ يطوّر',infinitive:'erweitern',praeteritum:'erweiterte',perfekt:'hat erweitert',partizip:'erweitert'},
'fördern':{lemma:'fördern',type:'Verb',meaning:'يدعم؛ يعزّز',infinitive:'fördern',praeteritum:'förderte',perfekt:'hat gefördert',partizip:'gefördert'},
'prüfen':{lemma:'prüfen',type:'Verb',meaning:'يفحص؛ يتحقق من',infinitive:'prüfen',praeteritum:'prüfte',perfekt:'hat geprüft',partizip:'geprüft'},
'schützen':{lemma:'schützen',type:'Verb',meaning:'يحمي',infinitive:'schützen',praeteritum:'schützte',perfekt:'hat geschützt',partizip:'geschützt'},
'verarbeiten':{lemma:'verarbeiten',type:'Verb',meaning:'يعالج؛ يقوم بمعالجة',infinitive:'verarbeiten',praeteritum:'verarbeitete',perfekt:'hat verarbeitet',partizip:'verarbeitet'},
'gestalten':{lemma:'gestalten',type:'Verb',meaning:'يصمّم؛ يشكّل؛ ينظّم',infinitive:'gestalten',praeteritum:'gestaltete',perfekt:'hat gestaltet',partizip:'gestaltet'},
'teilnehmen':{lemma:'teilnehmen',type:'Verb',meaning:'يشارك',infinitive:'teilnehmen',praeteritum:'nahm teil',perfekt:'hat teilgenommen',partizip:'teilgenommen'},
'auftreten':{lemma:'auftreten',type:'Verb',meaning:'يظهر؛ يحدث',infinitive:'auftreten',praeteritum:'trat auf',perfekt:'ist aufgetreten',partizip:'aufgetreten'},
'erscheinen':{lemma:'erscheinen',type:'Verb',meaning:'يظهر؛ يبدو؛ يصدر',infinitive:'erscheinen',praeteritum:'erschien',perfekt:'ist erschienen',partizip:'erschienen'},
'führen':{lemma:'führen',type:'Verb',meaning:'يقود؛ يؤدي إلى',infinitive:'führen',praeteritum:'führte',perfekt:'hat geführt',partizip:'geführt'},
,'erledigen':{lemma:'erledigen',type:'Verb, Infinitiv',meaning:'يُنجز؛ يُتمّ؛ يتعامل مع أمر وينهيه',infinitive:'erledigen',praeteritum:'erledigte',perfekt:'hat erledigt',partizip:'erledigt',example:'Viele Behördengänge lassen sich inzwischen online erledigen.',exampleTranslation:'أصبح من الممكن الآن إنجاز كثير من المعاملات الحكومية عبر الإنترنت.'}
,'wahrnehmen':{lemma:'wahrnehmen',type:'Verb',meaning:'يدرك؛ يلاحظ؛ ينظر إلى شيء باعتباره',infinitive:'wahrnehmen',praeteritum:'nahm wahr',perfekt:'hat wahrgenommen',partizip:'wahrgenommen'}
,'ausschließlich':{lemma:'ausschließlich',type:'Adverb',meaning:'حصريًا؛ فقط'}
,'zunehmend':{lemma:'zunehmend',type:'Adverb / Adjektiv',meaning:'بشكل متزايد؛ متزايد'}
,'Verlagerung':{lemma:'die Verlagerung',type:'Substantiv, feminin',meaning:'نقل؛ تحويل؛ انتقال مركز النشاط',gender:'die',plural:'die Verlagerungen'}
,'Hindernisse':{lemma:'das Hindernis',type:'Substantiv, neutrum (Plural)',meaning:'عقبات؛ عوائق',gender:'das',plural:'die Hindernisse'}
,'Hindernis':{lemma:'das Hindernis',type:'Substantiv, neutrum',meaning:'عقبة؛ عائق',gender:'das',plural:'die Hindernisse'}
,'Voraussetzung':{lemma:'die Voraussetzung',type:'Substantiv, feminin',meaning:'شرط مسبق؛ متطلب أساسي',gender:'die',plural:'die Voraussetzungen'}
,'zuverlässig':{lemma:'zuverlässig',type:'Adjektiv / Adverb',meaning:'موثوق؛ يمكن الاعتماد عليه'}
,'verbunden':{lemma:'verbinden',type:'Partizip II / Adjektiv',meaning:'مرتبط؛ متصل',infinitive:'verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'}
,'Zeitersparnis':{lemma:'die Zeitersparnis',type:'Substantiv, feminin',meaning:'توفير الوقت',gender:'die'}
,'gleichsetzen':{lemma:'gleichsetzen',type:'Verb',meaning:'يساوي بين شيئين؛ يعتبرهما شيئًا واحدًا',infinitive:'gleichsetzen',praeteritum:'setzte gleich',perfekt:'hat gleichgesetzt',partizip:'gleichgesetzt'}
,'betrachten':{lemma:'betrachten',type:'Verb',meaning:'ينظر إلى؛ يتناول؛ يعتبر',infinitive:'betrachten',praeteritum:'betrachtete',perfekt:'hat betrachtet',partizip:'betrachtet'}
,'ermöglicht':{lemma:'ermöglichen',type:'Verb, Präsens / Partizip II',meaning:'يتيح؛ يمكّن',infinitive:'ermöglichen',praeteritum:'ermöglichte',perfekt:'hat ermöglicht',partizip:'ermöglicht'}
,'erheblich':{lemma:'erheblich',type:'Adjektiv / Adverb',meaning:'كبير؛ ملحوظ؛ بدرجة كبيرة'}
,'vertraut':{lemma:'vertraut',type:'Adjektiv / Partizip II',meaning:'مألوف؛ على دراية بـ'}
,'inzwischen':{lemma:'inzwischen',type:'Adverb',meaning:'في هذه الأثناء؛ الآن؛ في الوقت الحالي'}
,'innerhalb':{lemma:'innerhalb',type:'Präposition + Genitiv',meaning:'داخل؛ في غضون'}
,'früher':{lemma:'früh',type:'Adverb / Komparativ',meaning:'سابقًا؛ في وقت أبكر'}
,'verbessern':{lemma:'verbessern',type:'Verb',meaning:'يحسّن؛ يطوّر',infinitive:'verbessern',praeteritum:'verbesserte',perfekt:'hat verbessert',partizip:'verbessert'}
,'bedeutsam':{lemma:'bedeutsam',type:'Adjektiv',meaning:'ذو أهمية؛ مؤثر'}
,'ermöglichen':{lemma:'ermöglichen',type:'Verb',meaning:'يتيح؛ يمكّن',infinitive:'ermöglichen',praeteritum:'ermöglichte',perfekt:'hat ermöglicht',partizip:'ermöglicht'}

};
function fallback(word:string):Entry{
 const low=word.toLocaleLowerCase('de');
 if(lexicon[low])return lexicon[low];
 if(lexicon[word])return lexicon[word];
 const caseInsensitiveKey=Object.keys(lexicon).find(key=>key.toLocaleLowerCase('de')===low);
 if(caseInsensitiveKey)return lexicon[caseInsensitiveKey];
 if(/(ieren|en)$/.test(low))return{lemma:low,type:'Vermutlich Verb (Infinitiv oder flektierte Form)',meaning:'المعنى التفصيلي لهذا الفعل يحتاج إلى قاموس معجمي؛ اضغط على صيغة المصدر بعد التحقق من السياق.',note:'التصريفات غير مخمّنة حتى لا تظهر لك معلومات صرفية غير دقيقة.'};
 if(/(ung|heit|keit|schaft|tion|tät|ismus)$/.test(low))return{lemma:low,type:'Vermutlich Substantiv, feminin',meaning:'غالبًا اسم يدل على مفهوم أو حالة؛ المعنى المعجمي يحتاج إلى مراجعة السياق.',gender:'die'};
 if(/(lich|ig|isch|bar|sam|los|voll)$/.test(low))return{lemma:low,type:'Vermutlich Adjektiv',meaning:'غالبًا صفة؛ معناها الدقيق يعتمد على سياق الجملة.'};
 return{lemma:low,type:'Noch nicht eindeutig bestimmt',meaning:'لم يُضف المعنى المعجمي لهذه الكلمة بعد. يمكن تحديد نوعها بدقة أكبر من خلال السياق وتحليل الجملة.',note:'لن نخمن المعنى أو التصريف عندما لا تتوفر بيانات موثوقة.'};
}
export function InteractiveSentence({text,translation,saved,onSave}:{text:string;translation?:string;saved:string[];onSave:(w:string)=>void}){
 const[active,setActive]=useState<string|null>(null);const[showTranslation,setShowTranslation]=useState(false);
 const entry=active?fallback(active):null;
 const tokens=text.split(/([\p{L}ÄÖÜäöüß]+(?:[-'][\p{L}ÄÖÜäöüß]+)*)/gu);
 return <div className="interactive-sentence"><p className="interactive-text">{tokens.map((part,i)=>/^[\p{L}ÄÖÜäöüß]+(?:[-'][\p{L}ÄÖÜäöüß]+)*$/u.test(part)?<button key={i} className={'word-token '+(saved.includes(part)?'word-saved':'')} onClick={()=>setActive(part)}>{part}</button>:<span key={i}>{part}</span>)}</p>{translation&&<><button className="translation-toggle" onClick={()=>setShowTranslation(v=>!v)}>{showTranslation?'إخفاء الترجمة':'ترجمة الجملة'}</button>{showTranslation&&<p className="sentence-translation" dir="rtl">{translation}</p>}</>}{active&&entry&&<div className="word-popover"><button className="word-close" onClick={()=>setActive(null)}><X/></button><small>WORTANALYSE</small><h3>{active}</h3><div className="word-detail"><b>Grundform</b><span>{entry.lemma}</span></div><div className="word-detail"><b>Wortart</b><span>{entry.type}</span></div><div className="word-detail"><b>المعنى</b><span>{entry.meaning}</span></div>{entry.gender&&<div className="word-detail"><b>Artikel</b><span>{entry.gender}</span></div>}{entry.plural&&<div className="word-detail"><b>Plural</b><span>{entry.plural}</span></div>}{entry.infinitive&&<div className="verb-forms"><b>Verbformen</b><span>Infinitiv: {entry.infinitive}</span><span>Präteritum: {entry.praeteritum}</span><span>Perfekt: {entry.perfekt}</span><span>Partizip II: {entry.partizip}</span></div>}{entry.example&&<div className="word-example"><b>Beispiel</b><span>{entry.example}</span><small dir="rtl">{entry.exampleTranslation}</small></div>}{entry.note&&<p className="word-note">{entry.note}</p>}<button className="save-word" onClick={()=>onSave(active!)}><Bookmark/> {saved.includes(active)?'Gespeichert':'Wort speichern'}</button></div>}</div>
}