import{useEffect,useId,useRef,useState}from'react';import{Bookmark,Volume2,X,Sparkles}from'lucide-react';import{askAi}from'../lib/ai';
type Entry={lemma:string;type:string;meaning:string;gender?:string;plural?:string;genitive?:string;preposition?:string;case?:string;collocations?:string[];infinitive?:string;praesens?:string;praesensConjugation?:string;praeteritum?:string;perfekt?:string;partizip?:string;example?:string;exampleTranslation?:string;note?:string};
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
'erledigen':{lemma:'erledigen',type:'Verb, Infinitiv',meaning:'يُنجز؛ يُتمّ؛ يتعامل مع أمر وينهيه',infinitive:'erledigen',praeteritum:'erledigte',perfekt:'hat erledigt',partizip:'erledigt',example:'Viele Behördengänge lassen sich inzwischen online erledigen.',exampleTranslation:'أصبح من الممكن الآن إنجاز كثير من المعاملات الحكومية عبر الإنترنت.'}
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

};

/* Vocabulary harvested from all three currently published Digitalisierung articles.
   Entries are keyed by the exact forms that occur in the reading texts. */
const articleEntries:Record<string,Entry>={
'Bankgeschäfte':{lemma:'das Bankgeschäft',type:'Substantiv, neutrum (Plural)',meaning:'المعاملات المصرفية',gender:'das',plural:'die Bankgeschäfte'},
'Behördentermine':{lemma:'der Behördentermin',type:'Substantiv, maskulin (Plural)',meaning:'مواعيد الجهات الحكومية',gender:'der',plural:'die Behördentermine'},
'Papierformularen':{lemma:'das Papierformular',type:'Substantiv, neutrum (Dativ Plural)',meaning:'الاستمارات الورقية',gender:'das',plural:'die Papierformulare'},
'Wartezeiten':{lemma:'die Wartezeit',type:'Substantiv, feminin (Plural)',meaning:'فترات الانتظار',gender:'die',plural:'die Wartezeiten'},
'verbunden':{lemma:'verbinden',type:'Partizip II',meaning:'مرتبط؛ مقترن بـ',infinitive:'verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'},
'Minuten':{lemma:'die Minute',type:'Substantiv, feminin (Plural)',meaning:'دقائق',gender:'die',plural:'die Minuten'},
'unbestreitbarer':{lemma:'unbestreitbar',type:'Adjektiv, flektiert',meaning:'لا يمكن إنكاره؛ لا جدال فيه'},
'wahrgenommen':{lemma:'wahrnehmen',type:'Partizip II',meaning:'يُدرَك؛ يُلاحَظ؛ يُنظر إليه',infinitive:'wahrnehmen',praeteritum:'nahm wahr',perfekt:'hat wahrgenommen',partizip:'wahrgenommen'},
'Tatsächlich':{lemma:'tatsächlich',type:'Adverb',meaning:'في الواقع؛ بالفعل'},
'erheblich':{lemma:'erheblich',type:'Adjektiv/Adverb',meaning:'ملحوظ؛ كبير؛ بدرجة كبيرة'},
'vereinfachen':{lemma:'vereinfachen',type:'Verb',meaning:'يُبسّط؛ يجعل الأمر أسهل',infinitive:'vereinfachen',praeteritum:'vereinfachte',perfekt:'hat vereinfacht',partizip:'vereinfacht'},
'sofern':{lemma:'sofern',type:'Konjunktion',meaning:'شريطة أن؛ طالما أن'},
'zuverlässig':{lemma:'zuverlässig',type:'Adjektiv/Adverb',meaning:'موثوق؛ يمكن الاعتماد عليه'},
'funktionieren':{lemma:'funktionieren',type:'Verb',meaning:'يعمل؛ يؤدي وظيفته',infinitive:'funktionieren',praeteritum:'funktionierte',perfekt:'hat funktioniert',partizip:'funktioniert'},
'möglichst':{lemma:'möglichst',type:'Adverb',meaning:'قدر الإمكان؛ möglichst viele = أكبر عدد ممكن'},
'Allerdings':{lemma:'allerdings',type:'Adverb',meaning:'لكن؛ غير أن؛ مع ذلك'},
'ausschließlich':{lemma:'ausschließlich',type:'Adverb',meaning:'حصريًا؛ فقط'},
'Zeitersparnis':{lemma:'die Zeitersparnis',type:'Substantiv, feminin',meaning:'توفير الوقت',gender:'die'},
'gleichzusetzen':{lemma:'gleichsetzen',type:'zu-Infinitiv',meaning:'مساواة شيء بشيء؛ اعتبارهما متكافئين',infinitive:'gleichsetzen',praeteritum:'setzte gleich',perfekt:'hat gleichgesetzt',partizip:'gleichgesetzt'},
'zunehmenden':{lemma:'zunehmend',type:'Adjektiv, flektiert',meaning:'المتزايد؛ الذي يزداد'},
'alltäglicher':{lemma:'alltäglich',type:'Adjektiv, flektiert',meaning:'يومي؛ اعتيادي'},
'Tätigkeiten':{lemma:'die Tätigkeit',type:'Substantiv, feminin (Plural)',meaning:'الأنشطة؛ المهام؛ الأعمال',gender:'die',plural:'die Tätigkeiten'},
'Räume':{lemma:'der Raum',type:'Substantiv, maskulin (Plural)',meaning:'الفضاءات؛ المساحات؛ الغرف',gender:'der',plural:'die Räume'},
'entstehen':{lemma:'entstehen',type:'Verb',meaning:'ينشأ؛ يتكوّن؛ يظهر',infinitive:'entstehen',praeteritum:'entstand',perfekt:'ist entstanden',partizip:'entstanden'},
'stabilen':{lemma:'stabil',type:'Adjektiv, flektiert',meaning:'مستقر؛ ثابت'},
'Internetzugang':{lemma:'der Internetzugang',type:'Substantiv, maskulin',meaning:'إمكانية الوصول إلى الإنترنت',gender:'der'},
'besitzt':{lemma:'besitzen',type:'Verb, Präsens',meaning:'يمتلك؛ يحوز',infinitive:'besitzen',praeteritum:'besaß',perfekt:'hat besessen',partizip:'besessen'},
'erforderlichen':{lemma:'erforderlich',type:'Adjektiv, flektiert',meaning:'الضروري؛ المطلوب'},
'vertraut':{lemma:'vertraut',type:'Adjektiv',meaning:'متمكن من؛ على دراية بـ؛ مألوف'},
'stößt':{lemma:'auf etwas stoßen',type:'Verb, 3. Person Singular Präsens (trennbare Verbindung)',meaning:'يصادف؛ يعثر على؛ يواجه؛ يصطدم بـ حسب السياق',infinitive:'auf etwas stoßen',praesens:'er/sie/es stößt auf',praesensConjugation:'ich stoße auf · du stößt auf · er/sie/es stößt auf · wir stoßen auf · ihr stoßt auf · sie/Sie stoßen auf',praeteritum:'stieß auf',perfekt:'ist auf etwas gestoßen',partizip:'gestoßen'},
'Hindernisse':{lemma:'das Hindernis',type:'Substantiv, neutrum (Plural)',meaning:'العقبات؛ العوائق',gender:'das',plural:'die Hindernisse'},
'zwischenmenschlichen':{lemma:'zwischenmenschlich',type:'Adjektiv, flektiert',meaning:'بين الأشخاص؛ إنساني/اجتماعي'},
'Nachrichten':{lemma:'die Nachricht',type:'Substantiv, feminin (Plural)',meaning:'الرسائل؛ الأخبار',gender:'die',plural:'die Nachrichten'},
'unabhängig':{lemma:'unabhängig',type:'Adjektiv/Adverb',meaning:'بغض النظر عن؛ مستقل'},
'räumlicher':{lemma:'räumlich',type:'Adjektiv, flektiert',meaning:'مكاني؛ جغرافي'},
'Entfernung':{lemma:'die Entfernung',type:'Substantiv, feminin',meaning:'المسافة؛ البُعد',gender:'die',plural:'die Entfernungen'},
'nahezu':{lemma:'nahezu',type:'Adverb',meaning:'تقريبًا؛ إلى حد كبير'},
'unmittelbar':{lemma:'unmittelbar',type:'Adjektiv/Adverb',meaning:'مباشر؛ فورًا'},
'ausgetauscht':{lemma:'austauschen',type:'Partizip II',meaning:'تم تبادله؛ متبادل',infinitive:'austauschen',praeteritum:'tauschte aus',perfekt:'hat ausgetauscht',partizip:'ausgetauscht'},
'Videokonferenzen':{lemma:'die Videokonferenz',type:'Substantiv, feminin (Plural)',meaning:'مؤتمرات الفيديو',gender:'die',plural:'die Videokonferenzen'},
'Begegnungen':{lemma:'die Begegnung',type:'Substantiv, feminin (Plural)',meaning:'اللقاءات؛ المقابلات',gender:'die',plural:'die Begegnungen'},
'andernfalls':{lemma:'andernfalls',type:'Adverb',meaning:'وإلا؛ في غير هذه الحالة'},
'zustande':{lemma:'zustande kommen',type:'Verbverbindung',meaning:'يحدث؛ يتم؛ يتحقق',infinitive:'zustande kommen',praeteritum:'kam zustande',perfekt:'ist zustande gekommen',partizip:'zustande gekommen'},
'Netzwerke':{lemma:'das Netzwerk',type:'Substantiv, neutrum (Plural)',meaning:'الشبكات؛ شبكات التواصل',gender:'das',plural:'die Netzwerke'},
'erleichtern':{lemma:'erleichtern',type:'Verb',meaning:'يسهّل؛ يخفف',infinitive:'erleichtern',praeteritum:'erleichterte',perfekt:'hat erleichtert',partizip:'erleichtert'},
'Kontakte':{lemma:'der Kontakt',type:'Substantiv, maskulin (Plural)',meaning:'العلاقات؛ جهات الاتصال',gender:'der',plural:'die Kontakte'},
'längere':{lemma:'lang',type:'Adjektiv, Komparativ flektiert',meaning:'أطول؛ لفترة أطول'},
'aufrechtzuerhalten':{lemma:'aufrechterhalten',type:'zu-Infinitiv',meaning:'الحفاظ على؛ الإبقاء على',infinitive:'aufrechterhalten',praeteritum:'hielt aufrecht',perfekt:'hat aufrechterhalten',partizip:'aufrechterhalten'},
'Gleichzeitig':{lemma:'gleichzeitig',type:'Adverb',meaning:'في الوقت نفسه؛ بالتزامن'},
'permanente':{lemma:'permanent',type:'Adjektiv, flektiert',meaning:'دائم؛ مستمر'},
'Erreichbarkeit':{lemma:'die Erreichbarkeit',type:'Substantiv, feminin',meaning:'إمكانية الوصول إلى الشخص/التواصل معه',gender:'die'},
'Erwartungen':{lemma:'die Erwartung',type:'Substantiv, feminin (Plural)',meaning:'التوقعات',gender:'die',plural:'die Erwartungen'},
'aneinander':{lemma:'aneinander',type:'Pronominaladverb',meaning:'بعضهم تجاه بعض؛ تجاه بعضهم البعض'},
'schnellen':{lemma:'schnell',type:'Adjektiv, flektiert',meaning:'سريع'},
'Nachricht':{lemma:'die Nachricht',type:'Substantiv, feminin',meaning:'رسالة؛ خبر',gender:'die',plural:'die Nachrichten'},
'unausgesprochen':{lemma:'unausgesprochen',type:'Adjektiv/Adverb',meaning:'ضمني؛ غير مُصرّح به'},
'Verpflichtung':{lemma:'die Verpflichtung',type:'Substantiv, feminin',meaning:'التزام؛ واجب',gender:'die',plural:'die Verpflichtungen'},
'antworten':{lemma:'antworten',type:'Verb',meaning:'يردّ؛ يجيب',infinitive:'antworten',praeteritum:'antwortete',perfekt:'hat geantwortet',partizip:'geantwortet'},
'zwischen':{lemma:'zwischen',type:'Wechselpräposition',meaning:'بين'},
'beruflicher':{lemma:'beruflich',type:'Adjektiv, flektiert',meaning:'مهني؛ متعلق بالعمل'},
'privater':{lemma:'privat',type:'Adjektiv, flektiert',meaning:'خاص؛ شخصي'},
'dienstliche':{lemma:'dienstlich',type:'Adjektiv, flektiert',meaning:'متعلق بالعمل/الوظيفة'},
'Mitteilungen':{lemma:'die Mitteilung',type:'Substantiv, feminin (Plural)',meaning:'الإشعارات؛ الرسائل؛ الإبلاغات',gender:'die',plural:'die Mitteilungen'},
'Feierabend':{lemma:'der Feierabend',type:'Substantiv, maskulin',meaning:'وقت ما بعد انتهاء العمل؛ نهاية الدوام',gender:'der'},
'Smartphone':{lemma:'das Smartphone',type:'Substantiv, neutrum',meaning:'الهاتف الذكي',gender:'das',plural:'die Smartphones'},
'Technik':{lemma:'die Technik',type:'Substantiv, feminin',meaning:'التقنية؛ التكنولوجيا',gender:'die'},
'verantwortlich':{lemma:'verantwortlich',type:'Adjektiv',meaning:'مسؤول'},
'entscheidend':{lemma:'entscheidend',type:'Adjektiv/Adverb',meaning:'حاسم؛ جوهري'},
'vielmehr':{lemma:'vielmehr',type:'Adverb',meaning:'بل؛ بالأحرى'},
'Umgang':{lemma:'der Umgang',type:'Substantiv, maskulin',meaning:'التعامل؛ طريقة التعامل',gender:'der'},
'herausbilden':{lemma:'sich herausbilden',type:'Verb',meaning:'يتشكّل؛ يتبلور',infinitive:'herausbilden',praeteritum:'bildete heraus',perfekt:'hat herausgebildet',partizip:'herausgebildet'},
'unterschiedlichem':{lemma:'unterschiedlich',type:'Adjektiv, flektiert',meaning:'مختلف؛ متفاوت'},
'Maße':{lemma:'das Maß',type:'Substantiv, neutrum (Plural)',meaning:'المقدار؛ الدرجة؛ المقياس',gender:'das',plural:'die Maße'},
'Ausstattung':{lemma:'die Ausstattung',type:'Substantiv, feminin',meaning:'التجهيزات؛ المعدات',gender:'die'},
'Sprachkenntnisse':{lemma:'die Sprachkenntnis',type:'Substantiv, feminin (Plural)',meaning:'المهارات اللغوية؛ المعرفة باللغة',gender:'die',plural:'die Sprachkenntnisse'},
'Einkommen':{lemma:'das Einkommen',type:'Substantiv, neutrum',meaning:'الدخل؛ الإيراد',gender:'das'},
'individuelle':{lemma:'individuell',type:'Adjektiv, flektiert',meaning:'فردي؛ شخصي'},
'Rolle':{lemma:'die Rolle',type:'Substantiv, feminin',meaning:'دور؛ أهمية',gender:'die',plural:'die Rollen'},
'ältere':{lemma:'alt',type:'Adjektiv, Komparativ flektiert',meaning:'أكبر سنًا؛ أقدم'},
'Personen':{lemma:'die Person',type:'Substantiv, feminin (Plural)',meaning:'الأشخاص',gender:'die',plural:'die Personen'},
'Kurzem':{lemma:'kurz',type:'Adjektiv, substantiviert',meaning:'وقت قصير؛ منذ فترة قصيرة'},
'besonderen':{lemma:'besonders',type:'Adjektiv/Adverb',meaning:'خاص؛ مميز'},
'Herausforderungen':{lemma:'die Herausforderung',type:'Substantiv, feminin (Plural)',meaning:'التحديات',gender:'die',plural:'die Herausforderungen'},
'Dienstleistungen':{lemma:'die Dienstleistung',type:'Substantiv, feminin (Plural)',meaning:'الخدمات',gender:'die',plural:'die Dienstleistungen'},
'bereitgestellt':{lemma:'bereitstellen',type:'Partizip II',meaning:'يتم توفيره؛ يُتاح',infinitive:'bereitstellen',praeteritum:'stellte bereit',perfekt:'hat bereitgestellt',partizip:'bereitgestellt'},
'analoge':{lemma:'analog',type:'Adjektiv, flektiert',meaning:'تقليدي؛ غير رقمي'},
'Alternativen':{lemma:'die Alternative',type:'Substantiv, feminin (Plural)',meaning:'البدائل',gender:'die',plural:'die Alternativen'},
'vorschnell':{lemma:'vorschnell',type:'Adjektiv/Adverb',meaning:'متسرّع؛ قبل الأوان'},
'abgeschafft':{lemma:'abschaffen',type:'Partizip II',meaning:'أُلغي؛ تم الاستغناء عنه',infinitive:'abschaffen',praeteritum:'schaffte ab',perfekt:'hat abgeschafft',partizip:'abgeschafft'},
'Maßnahme':{lemma:'die Maßnahme',type:'Substantiv, feminin',meaning:'إجراء؛ تدبير',gender:'die',plural:'die Maßnahmen'},
'Effizienzsteigerung':{lemma:'die Effizienzsteigerung',type:'Substantiv, feminin',meaning:'زيادة الكفاءة؛ رفع الفاعلية',gender:'die'},
'Ausgrenzung':{lemma:'die Ausgrenzung',type:'Substantiv, feminin',meaning:'الإقصاء؛ التهميش',gender:'die'},
'inklusive':{lemma:'inklusiv',type:'Adjektiv, flektiert',meaning:'شامل؛ يضمن مشاركة الجميع'},
'Prozesse':{lemma:'der Prozess',type:'Substantiv, maskulin (Plural)',meaning:'العمليات؛ الإجراءات؛ المسارات',gender:'der',plural:'die Prozesse'},
'teilhaben':{lemma:'teilhaben an',type:'Verb',meaning:'يشارك في؛ يكون له نصيب في',infinitive:'teilhaben',praeteritum:'hatte teil',perfekt:'hat teilgehabt',partizip:'teilgehabt'},
'selbstbestimmt':{lemma:'selbstbestimmt',type:'Adjektiv/Adverb',meaning:'باستقلالية؛ بقرار ذاتي'},
'Erforderlich':{lemma:'erforderlich',type:'Adjektiv',meaning:'ضروري؛ مطلوب'},
'umfassende':{lemma:'umfassend',type:'Adjektiv, flektiert',meaning:'شامل؛ متكامل'},
'gehört':{lemma:'gehören zu',type:'Verb, Präsens/Partizip II',meaning:'ينتمي إلى؛ يشمل',infinitive:'gehören',praeteritum:'gehörte',perfekt:'hat gehört',partizip:'gehört'},
'Daten':{lemma:'das Datum / die Daten',type:'Substantiv, Plural',meaning:'البيانات؛ المعلومات',gender:'das',plural:'die Daten'},
'Funktionsweise':{lemma:'die Funktionsweise',type:'Substantiv, feminin',meaning:'آلية العمل؛ طريقة التشغيل',gender:'die'},
'Plattformen':{lemma:'die Plattform',type:'Substantiv, feminin (Plural)',meaning:'المنصات',gender:'die',plural:'die Plattformen'},
'zumindest':{lemma:'zumindest',type:'Adverb',meaning:'على الأقل'},
'grundlegend':{lemma:'grundlegend',type:'Adjektiv/Adverb',meaning:'أساسي؛ بصورة جوهرية'},
'beispielsweise':{lemma:'beispielsweise',type:'Adverb',meaning:'على سبيل المثال'},
'Suchergebnisse':{lemma:'das Suchergebnis',type:'Substantiv, neutrum (Plural)',meaning:'نتائج البحث',gender:'das',plural:'die Suchergebnisse'},
'ungeprüft':{lemma:'ungeprüft',type:'Adjektiv/Adverb',meaning:'دون التحقق؛ غير مفحوص'},
'übernimmt':{lemma:'übernehmen',type:'Verb, Präsens',meaning:'يتبنى؛ ينقل؛ يأخذ على عاتقه',infinitive:'übernehmen',praeteritum:'übernahm',perfekt:'hat übernommen',partizip:'übernommen'},
'läuft':{lemma:'laufen',type:'Verb, Präsens',meaning:'يمشي؛ يسير؛ يتعرض (لخطر)',infinitive:'laufen',praeteritum:'lief',perfekt:'ist gelaufen',partizip:'gelaufen'},
'irreführende':{lemma:'irreführend',type:'Adjektiv, flektiert',meaning:'مضلل؛ يؤدي إلى سوء الفهم'},
'Inhalte':{lemma:'der Inhalt',type:'Substantiv, maskulin (Plural)',meaning:'المحتويات؛ المضامين',gender:'der',plural:'die Inhalte'},
'weiterzuverbreiten':{lemma:'weiterverbreiten',type:'zu-Infinitiv',meaning:'مواصلة نشر؛ إعادة نشر',infinitive:'weiterverbreiten',praeteritum:'verbreitete weiter',perfekt:'hat weiterverbreitet',partizip:'weiterverbreitet'},
'nachvollziehbar':{lemma:'nachvollziehbar',type:'Adjektiv',meaning:'واضح ويمكن فهم أسبابه أو تتبّعه'},
'erhebt':{lemma:'erheben',type:'Verb, Präsens',meaning:'يجمع (البيانات)؛ يفرض؛ يرفع',infinitive:'erheben',praeteritum:'erhob',perfekt:'hat erhoben',partizip:'erhoben'},
'welchem':{lemma:'welcher',type:'Frage-/Relativpronomen, Dativ',meaning:'أيّ؛ الذي (في حالة Dativ)'},
'Zweck':{lemma:'der Zweck',type:'Substantiv, maskulin',meaning:'الغرض؛ الهدف',gender:'der',plural:'die Zwecke'},
'verarbeitet':{lemma:'verarbeiten',type:'Verb, Präsens/Partizip II',meaning:'يعالج (البيانات)؛ يقوم بمعالجتها',infinitive:'verarbeiten',praeteritum:'verarbeitete',perfekt:'hat verarbeitet',partizip:'verarbeitet'},
'Zusatzqualifikation':{lemma:'die Zusatzqualifikation',type:'Substantiv, feminin',meaning:'مؤهل إضافي؛ كفاءة إضافية',gender:'die'},
'Lebensphasen':{lemma:'die Lebensphase',type:'Substantiv, feminin (Plural)',meaning:'مراحل الحياة',gender:'die',plural:'die Lebensphasen'},
'entscheidende':{lemma:'entscheidend',type:'Adjektiv, flektiert',meaning:'حاسم؛ جوهري'},
'lautet':{lemma:'lauten',type:'Verb, Präsens',meaning:'يكون نصّه؛ يُصاغ؛ ينصّ',infinitive:'lauten',praeteritum:'lautete',perfekt:'hat gelautet',partizip:'gelautet'},
'folglich':{lemma:'folglich',type:'Adverb',meaning:'وبناءً على ذلك؛ وبالتالي'},
'Bedingungen':{lemma:'die Bedingung',type:'Substantiv, feminin (Plural)',meaning:'الظروف؛ الشروط',gender:'die',plural:'die Bedingungen'},
'stattfindet':{lemma:'stattfinden',type:'Verb, Präsens',meaning:'يحدث؛ يُقام؛ يجري',infinitive:'stattfinden',praeteritum:'fand statt',perfekt:'hat stattgefunden',partizip:'stattgefunden'},
'Bildungseinrichtungen':{lemma:'die Bildungseinrichtung',type:'Substantiv, feminin (Plural)',meaning:'المؤسسات التعليمية',gender:'die',plural:'die Bildungseinrichtungen'},
'Zivilgesellschaft':{lemma:'die Zivilgesellschaft',type:'Substantiv, feminin',meaning:'المجتمع المدني',gender:'die'},
'tragen':{lemma:'tragen',type:'Verb',meaning:'يتحمل؛ يحمل',infinitive:'tragen',praeteritum:'trug',perfekt:'hat getragen',partizip:'getragen'},
'gemeinsam':{lemma:'gemeinsam',type:'Adjektiv/Adverb',meaning:'مشترك؛ بشكل مشترك'},
'barrierearm':{lemma:'barrierearm',type:'Adjektiv',meaning:'قليل العوائق؛ سهل الوصول'},
'gestaltet':{lemma:'gestalten',type:'Partizip II/Präsens',meaning:'مصمم؛ يُشكّل؛ ينظّم',infinitive:'gestalten',praeteritum:'gestaltete',perfekt:'hat gestaltet',partizip:'gestaltet'},
'Unterstützung':{lemma:'die Unterstützung',type:'Substantiv, feminin',meaning:'الدعم؛ المساندة',gender:'die'},
'anbieten':{lemma:'anbieten',type:'Verb',meaning:'يقدم؛ يعرض',infinitive:'anbieten',praeteritum:'bot an',perfekt:'hat angeboten',partizip:'angeboten'},
'benötigt':{lemma:'benötigen',type:'Verb, Präsens/Partizip II',meaning:'يحتاج إلى؛ مطلوب',infinitive:'benötigen',praeteritum:'benötigte',perfekt:'hat benötigt',partizip:'benötigt'},
'Weiterbildungsträger':{lemma:'der Weiterbildungsträger',type:'Substantiv, maskulin',meaning:'الجهة المقدمة للتعليم المستمر/التدريب',gender:'der'},
'kritisches':{lemma:'kritisch',type:'Adjektiv, flektiert',meaning:'نقدي؛ قائم على التفكير النقدي'},
'Urteilsvermögen':{lemma:'das Urteilsvermögen',type:'Substantiv, neutrum',meaning:'القدرة على إصدار الأحكام؛ التمييز',gender:'das'},
'Fertigkeiten':{lemma:'die Fertigkeit',type:'Substantiv, feminin (Plural)',meaning:'المهارات؛ القدرات العملية',gender:'die',plural:'die Fertigkeiten'},
'Produkte':{lemma:'das Produkt',type:'Substantiv, neutrum (Plural)',meaning:'المنتجات',gender:'das',plural:'die Produkte'},
'Verständlichkeit':{lemma:'die Verständlichkeit',type:'Substantiv, feminin',meaning:'سهولة الفهم؛ الوضوح',gender:'die'},
'nachträgliche':{lemma:'nachträglich',type:'Adjektiv, flektiert',meaning:'لاحق؛ يأتي بعد وقوع الأمر'},
'Korrektur':{lemma:'die Korrektur',type:'Substantiv, feminin',meaning:'تصحيح؛ تعديل',gender:'die',plural:'die Korrekturen'},
'Qualitätsmerkmale':{lemma:'das Qualitätsmerkmal',type:'Substantiv, neutrum (Plural)',meaning:'معايير/سمات الجودة',gender:'das',plural:'die Qualitätsmerkmale'},
'behandeln':{lemma:'behandeln',type:'Verb',meaning:'يتعامل مع؛ يعالج؛ يتناول',infinitive:'behandeln',praeteritum:'behandelte',perfekt:'hat behandelt',partizip:'behandelt'},
'Gelingt':{lemma:'gelingen',type:'Verb, Präsens',meaning:'ينجح؛ يتسنى',infinitive:'gelingen',praeteritum:'gelang',perfekt:'ist gelungen',partizip:'gelungen'},
'Innovation':{lemma:'die Innovation',type:'Substantiv, feminin',meaning:'الابتكار؛ التجديد',gender:'die',plural:'die Innovationen'},
'Handlungsspielräume':{lemma:'der Handlungsspielraum',type:'Substantiv, maskulin (Plural)',meaning:'هوامش حرية التصرف؛ مساحات الخيارات',gender:'der',plural:'die Handlungsspielräume'},
'Ungleichheiten':{lemma:'die Ungleichheit',type:'Substantiv, feminin (Plural)',meaning:'أوجه عدم المساواة؛ التفاوتات',gender:'die',plural:'die Ungleichheiten'},
'verschärfen':{lemma:'verschärfen',type:'Verb',meaning:'يفاقم؛ يزيد حدة',infinitive:'verschärfen',praeteritum:'verschärfte',perfekt:'hat verschärft',partizip:'verschärft'},
/* Article 2 */
'neutrale':{lemma:'neutral',type:'Adjektiv, flektiert',meaning:'محايد'},
'Werkzeuge':{lemma:'das Werkzeug',type:'Substantiv, neutrum (Plural)',meaning:'الأدوات',gender:'das',plural:'die Werkzeuge'},
'eigenem':{lemma:'eigen',type:'Adjektiv, flektiert',meaning:'الخاص؛ الشخصي'},
'Ermessen':{lemma:'das Ermessen',type:'Substantiv, neutrum',meaning:'التقدير الشخصي؛ السلطة التقديرية',gender:'das'},
'Geschäftsmodelle':{lemma:'das Geschäftsmodell',type:'Substantiv, neutrum (Plural)',meaning:'نماذج الأعمال؛ نماذج الربح',gender:'das',plural:'die Geschäftsmodelle'},
'beruhen':{lemma:'beruhen auf',type:'Verb',meaning:'يعتمد على؛ يستند إلى',infinitive:'beruhen',praeteritum:'beruhte',perfekt:'hat beruht',partizip:'beruht'},
'binden':{lemma:'binden',type:'Verb',meaning:'يجذب؛ يربط؛ يستحوذ على',infinitive:'binden',praeteritum:'band',perfekt:'hat gebunden',partizip:'gebunden'},
'Verhalten':{lemma:'das Verhalten',type:'Substantiv, neutrum',meaning:'السلوك؛ التصرف',gender:'das'},
'Nutzerinnen':{lemma:'die Nutzerin',type:'Substantiv, feminin (Plural)',meaning:'المستخدمات',gender:'die',plural:'die Nutzerinnen'},
'Nutzer':{lemma:'der Nutzer',type:'Substantiv, maskulin',meaning:'المستخدم',gender:'der',plural:'die Nutzer'},
'vorhersehbar':{lemma:'vorhersehbar',type:'Adjektiv',meaning:'يمكن التنبؤ به؛ متوقع'},
'kostenloses':{lemma:'kostenlos',type:'Adjektiv, flektiert',meaning:'مجاني'},
'erscheint':{lemma:'erscheinen',type:'Verb, Präsens',meaning:'يبدو؛ يظهر',infinitive:'erscheinen',praeteritum:'erschien',perfekt:'ist erschienen',partizip:'erschienen'},
'Bereitschaft':{lemma:'die Bereitschaft',type:'Substantiv, feminin',meaning:'الاستعداد؛ الرغبة',gender:'die'},
'bezahlt':{lemma:'bezahlen',type:'Verb, Präsens/Partizip II',meaning:'يدفع؛ يتم دفع ثمنه',infinitive:'bezahlen',praeteritum:'bezahlte',perfekt:'hat bezahlt',partizip:'bezahlt'},
'Empfehlungsalgorithmen':{lemma:'der Empfehlungsalgorithmus',type:'Substantiv, maskulin (Plural)',meaning:'خوارزميات التوصية',gender:'der',plural:'die Empfehlungsalgorithmen'},
'wählen':{lemma:'wählen',type:'Verb',meaning:'يختار؛ ينتخب',infinitive:'wählen',praeteritum:'wählte',perfekt:'hat gewählt',partizip:'gewählt'},
'unbedingt':{lemma:'unbedingt',type:'Adverb',meaning:'بالضرورة؛ حتمًا'},
'verlässlich':{lemma:'verlässlich',type:'Adjektiv',meaning:'موثوق؛ جدير بالثقة'},
'gesellschaftlich':{lemma:'gesellschaftlich',type:'Adjektiv/Adverb',meaning:'مجتمعي؛ اجتماعي'},
'relevant':{lemma:'relevant',type:'Adjektiv',meaning:'ذو صلة؛ مهم'},
'Reaktionen':{lemma:'die Reaktion',type:'Substantiv, feminin (Plural)',meaning:'ردود الأفعال؛ الاستجابات',gender:'die',plural:'die Reaktionen'},
'auslösen':{lemma:'auslösen',type:'Verb',meaning:'يثير؛ يتسبب في',infinitive:'auslösen',praeteritum:'löste aus',perfekt:'hat ausgelöst',partizip:'ausgelöst'},
'Verweildauer':{lemma:'die Verweildauer',type:'Substantiv, feminin',meaning:'مدة البقاء؛ مدة التصفح',gender:'die'},
'erhöhen':{lemma:'erhöhen',type:'Verb',meaning:'يزيد؛ يرفع',infinitive:'erhöhen',praeteritum:'erhöhte',perfekt:'hat erhöht',partizip:'erhöht'},
'geraten':{lemma:'geraten',type:'Verb',meaning:'يقع في؛ ينتهي إلى',infinitive:'geraten',praeteritum:'geriet',perfekt:'ist geraten',partizip:'geraten'},
'differenzierte':{lemma:'differenziert',type:'Adjektiv, flektiert',meaning:'متمايز؛ دقيق؛ يعرض الفروق'},
'mitunter':{lemma:'mitunter',type:'Adverb',meaning:'أحيانًا؛ في بعض الأحيان'},
'Hintertreffen':{lemma:'das Hintertreffen',type:'Substantiv, neutrum',meaning:'موقع متأخر؛ الخسارة في المنافسة',gender:'das'},
'zugespitzte':{lemma:'zugespitzt',type:'Adjektiv, flektiert',meaning:'حادّ؛ مبالغ في حدته؛ مصاغ بصورة استفزازية'},
'emotionale':{lemma:'emotional',type:'Adjektiv, flektiert',meaning:'عاطفي؛ انفعالي'},
'polarisierende':{lemma:'polarisierend',type:'Partizip I / Adjektiv',meaning:'استقطابي؛ يثير الانقسام'},
'Beiträge':{lemma:'der Beitrag',type:'Substantiv, maskulin (Plural)',meaning:'المساهمات؛ المنشورات؛ المقالات',gender:'der',plural:'die Beiträge'},
'überproportional':{lemma:'überproportional',type:'Adjektiv/Adverb',meaning:'بشكل يفوق النسبة المعتادة؛ بصورة غير متناسبة'},
'sichtbar':{lemma:'sichtbar',type:'Adjektiv',meaning:'مرئي؛ ظاهر'},
'zuschreiben':{lemma:'zuschreiben',type:'Verb',meaning:'ينسب إلى؛ يعزو إلى',infinitive:'zuschreiben',praeteritum:'schrieb zu',perfekt:'hat zugeschrieben',partizip:'zugeschrieben'},
'Umgebung':{lemma:'die Umgebung',type:'Substantiv, feminin',meaning:'البيئة؛ المحيط',gender:'die'},
'bewusst':{lemma:'bewusst',type:'Adjektiv/Adverb',meaning:'متعمد؛ واعٍ'},
'Verhaltensweisen':{lemma:'die Verhaltensweise',type:'Substantiv, feminin (Plural)',meaning:'أنماط السلوك؛ طرق التصرف',gender:'die',plural:'die Verhaltensweisen'},
'wahrscheinlicher':{lemma:'wahrscheinlich',type:'Adjektiv, Komparativ',meaning:'أكثر احتمالًا'},
'Sammlung':{lemma:'die Sammlung',type:'Substantiv, feminin',meaning:'جمع؛ تجميع؛ مجموعة',gender:'die'},
'personenbezogener':{lemma:'personenbezogen',type:'Adjektiv, flektiert',meaning:'مرتبط بشخص محدد؛ متعلق ببيانات شخصية'},
'zentralen':{lemma:'zentral',type:'Adjektiv, flektiert',meaning:'محوري؛ أساسي'},
'Bestandteil':{lemma:'der Bestandteil',type:'Substantiv, maskulin',meaning:'عنصر؛ مكوّن',gender:'der',plural:'die Bestandteile'},
'Standortinformationen':{lemma:'die Standortinformation',type:'Substantiv, feminin (Plural)',meaning:'بيانات الموقع الجغرافي',gender:'die',plural:'die Standortinformationen'},
'Suchanfragen':{lemma:'die Suchanfrage',type:'Substantiv, feminin (Plural)',meaning:'استعلامات البحث؛ طلبات البحث',gender:'die',plural:'die Suchanfragen'},
'Kaufentscheidungen':{lemma:'die Kaufentscheidung',type:'Substantiv, feminin (Plural)',meaning:'قرارات الشراء',gender:'die',plural:'die Kaufentscheidungen'},
'Nutzungszeiten':{lemma:'die Nutzungszeit',type:'Substantiv, feminin (Plural)',meaning:'أوقات الاستخدام؛ مدد الاستخدام',gender:'die',plural:'die Nutzungszeiten'},
'detaillierten':{lemma:'detailliert',type:'Adjektiv, flektiert',meaning:'مفصل؛ دقيق التفاصيل'},
'Profilen':{lemma:'das Profil',type:'Substantiv, neutrum (Dativ Plural)',meaning:'الملفات التعريفية؛ السمات الشخصية',gender:'das',plural:'die Profile'},
'Angaben':{lemma:'die Angabe',type:'Substantiv, feminin (Plural)',meaning:'البيانات؛ المعلومات المذكورة',gender:'die',plural:'die Angaben'},
'harmlos':{lemma:'harmlos',type:'Adjektiv',meaning:'غير ضار؛ بريء'},
'wirken':{lemma:'wirken',type:'Verb',meaning:'يبدو؛ يؤثر؛ يعمل',infinitive:'wirken',praeteritum:'wirkte',perfekt:'hat gewirkt',partizip:'gewirkt'},
'Kombination':{lemma:'die Kombination',type:'Substantiv, feminin',meaning:'مزيج؛ دمج؛ تركيبة',gender:'die'},
'Rückschlüsse':{lemma:'der Rückschluss',type:'Substantiv, maskulin (Plural)',meaning:'استنتاجات؛ استدلالات',gender:'der',plural:'die Rückschlüsse'},
'Interessen':{lemma:'das Interesse',type:'Substantiv, neutrum (Plural)',meaning:'الاهتمامات؛ المصالح',gender:'das',plural:'die Interessen'},
'Gewohnheiten':{lemma:'die Gewohnheit',type:'Substantiv, feminin (Plural)',meaning:'العادات',gender:'die',plural:'die Gewohnheiten'},
'Lebensumstände':{lemma:'der Lebensumstand',type:'Substantiv, maskulin (Plural)',meaning:'الظروف المعيشية؛ ظروف الحياة',gender:'der',plural:'die Lebensumstände'},
'undurchsichtig':{lemma:'undurchsichtig',type:'Adjektiv',meaning:'غامض؛ غير شفاف'},
'gespeichert':{lemma:'speichern',type:'Partizip II',meaning:'مخزّن؛ تم حفظه',infinitive:'speichern',praeteritum:'speicherte',perfekt:'hat gespeichert',partizip:'gespeichert'},
'geteilt':{lemma:'teilen',type:'Partizip II',meaning:'مُشارك؛ مقسّم',infinitive:'teilen',praeteritum:'teilte',perfekt:'hat geteilt',partizip:'geteilt'},
'aufbewahrt':{lemma:'aufbewahren',type:'Partizip II',meaning:'محتفَظ به؛ مخزّن',infinitive:'aufbewahren',praeteritum:'bewahrte auf',perfekt:'hat aufbewahrt',partizip:'aufbewahrt'},
'Einwilligung':{lemma:'die Einwilligung',type:'Substantiv, feminin',meaning:'الموافقة؛ الإذن',gender:'die'},
'formal':{lemma:'formal',type:'Adjektiv/Adverb',meaning:'شكلي؛ رسمي'},
'eingeholt':{lemma:'einholen',type:'Partizip II',meaning:'تم الحصول عليه؛ جرى طلبه',infinitive:'einholen',praeteritum:'holte ein',perfekt:'hat eingeholt',partizip:'eingeholt'},
'umfangreiche':{lemma:'umfangreich',type:'Adjektiv, flektiert',meaning:'موسّع؛ ضخم؛ شامل'},
'Nutzungsbedingungen':{lemma:'die Nutzungsbedingung',type:'Substantiv, feminin (Plural)',meaning:'شروط الاستخدام',gender:'die',plural:'die Nutzungsbedingungen'},
'erschweren':{lemma:'erschweren',type:'Verb',meaning:'يجعل الأمر أكثر صعوبة؛ يعرقل',infinitive:'erschweren',praeteritum:'erschwerte',perfekt:'hat erschwert',partizip:'erschwert'},
'informierte':{lemma:'informiert',type:'Adjektiv, flektiert',meaning:'مستنير؛ على علم'},
'Dienst':{lemma:'der Dienst',type:'Substantiv, maskulin',meaning:'خدمة؛ مرفق',gender:'der',plural:'die Dienste'},
'realistische':{lemma:'realistisch',type:'Adjektiv, flektiert',meaning:'واقعي'},
'Möglichkeit':{lemma:'die Möglichkeit',type:'Substantiv, feminin',meaning:'إمكانية؛ فرصة',gender:'die',plural:'die Möglichkeiten'},
'Datenerhebung':{lemma:'die Datenerhebung',type:'Substantiv, feminin',meaning:'جمع البيانات؛ عملية تحصيل البيانات',gender:'die'},
'abzulehnen':{lemma:'ablehnen',type:'zu-Infinitiv',meaning:'رفض؛ الامتناع عن قبول',infinitive:'ablehnen',praeteritum:'lehnte ab',perfekt:'hat abgelehnt',partizip:'abgelehnt'},
'individueller':{lemma:'individuell',type:'Adjektiv, flektiert',meaning:'فردي؛ شخصي'},
'Vorsicht':{lemma:'die Vorsicht',type:'Substantiv, feminin',meaning:'الحذر؛ الاحتياط',gender:'die'},
'Machtverhältnisse':{lemma:'das Machtverhältnis',type:'Substantiv, neutrum (Plural)',meaning:'علاقات القوة؛ موازين السلطة',gender:'das',plural:'die Machtverhältnisse'},
'Öffentlichkeit':{lemma:'die Öffentlichkeit',type:'Substantiv, feminin',meaning:'الجمهور؛ المجال العام',gender:'die'},
'Vorstellung':{lemma:'die Vorstellung',type:'Substantiv, feminin',meaning:'التصور؛ الفكرة؛ العرض',gender:'die',plural:'die Vorstellungen'},
'gleichermaßen':{lemma:'gleichermaßen',type:'Adverb',meaning:'بالقدر نفسه؛ على حد سواء'},
'verdeckt':{lemma:'verdecken',type:'Verb/Partizip II',meaning:'يخفي؛ يحجب',infinitive:'verdecken',praeteritum:'verdeckte',perfekt:'hat verdeckt',partizip:'verdeckt'},
'erhebliche':{lemma:'erheblich',type:'Adjektiv, flektiert',meaning:'كبيرة؛ ملحوظة؛ جسيمة'},
'Unterschiede':{lemma:'der Unterschied',type:'Substantiv, maskulin (Plural)',meaning:'الاختلافات؛ الفروق',gender:'der',plural:'die Unterschiede'},
'vergleichbare':{lemma:'vergleichbar',type:'Adjektiv, flektiert',meaning:'قابل للمقارنة؛ متشابه'},
'Kompetenzen':{lemma:'die Kompetenz',type:'Substantiv, feminin (Plural)',meaning:'الكفاءات؛ القدرات',gender:'die',plural:'die Kompetenzen'},
'zeitlichen':{lemma:'zeitlich',type:'Adjektiv, flektiert',meaning:'زمني؛ متعلق بالوقت'},
'Ressourcen':{lemma:'die Ressource',type:'Substantiv, feminin (Plural)',meaning:'الموارد؛ الإمكانات',gender:'die',plural:'die Ressourcen'},
'einordnen':{lemma:'einordnen',type:'Verb',meaning:'يصنّف؛ يضع في سياقه؛ يقيّم',infinitive:'einordnen',praeteritum:'ordnete ein',perfekt:'hat eingeordnet',partizip:'eingeordnet'},
'anfälliger':{lemma:'anfällig',type:'Adjektiv, Komparativ',meaning:'أكثر عرضة؛ أكثر قابلية للتأثر'},
'Desinformation':{lemma:'die Desinformation',type:'Substantiv, feminin',meaning:'المعلومات المضللة؛ التضليل الإعلامي',gender:'die'},
'betrügerische':{lemma:'betrügerisch',type:'Adjektiv, flektiert',meaning:'احتيالي؛ مخادع'},
'zunehmend':{lemma:'zunehmend',type:'Adverb/Adjektiv',meaning:'بشكل متزايد؛ متزايد'},
'Standard':{lemma:'der Standard',type:'Substantiv, maskulin',meaning:'المعيار؛ الوضع المعتاد',gender:'der'},
'verschwinden':{lemma:'verschwinden',type:'Verb',meaning:'يختفي؛ يزول',infinitive:'verschwinden',praeteritum:'verschwand',perfekt:'ist verschwunden',partizip:'verschwunden'},
'Behinderungen':{lemma:'die Behinderung',type:'Substantiv, feminin (Plural)',meaning:'الإعاقات؛ الإعاقة',gender:'die',plural:'die Behinderungen'},
'geringen':{lemma:'gering',type:'Adjektiv, flektiert',meaning:'قليل؛ منخفض'},
'eingeschränktem':{lemma:'eingeschränkt',type:'Adjektiv, flektiert',meaning:'محدود؛ مقيّد'},
'Barriere':{lemma:'die Barriere',type:'Substantiv, feminin',meaning:'حاجز؛ عائق',gender:'die',plural:'die Barrieren'},
'Spaltung':{lemma:'die Spaltung',type:'Substantiv, feminin',meaning:'انقسام؛ فجوة',gender:'die'},
'verläuft':{lemma:'verlaufen',type:'Verb, Präsens',meaning:'يمتد؛ يسير؛ يتخذ مسارًا',infinitive:'verlaufen',praeteritum:'verlief',perfekt:'ist verlaufen',partizip:'verlaufen'},
'selbstständig':{lemma:'selbstständig',type:'Adjektiv/Adverb',meaning:'بشكل مستقل؛ مستقل'},
'gerechte':{lemma:'gerecht',type:'Adjektiv, flektiert',meaning:'عادل؛ منصف'},
'Ausgangsbedingungen':{lemma:'die Ausgangsbedingung',type:'Substantiv, feminin (Plural)',meaning:'الظروف الأولية؛ نقطة الانطلاق',gender:'die',plural:'die Ausgangsbedingungen'},
'berücksichtigen':{lemma:'berücksichtigen',type:'Verb',meaning:'يراعي؛ يأخذ في الاعتبار',infinitive:'berücksichtigen',praeteritum:'berücksichtigte',perfekt:'hat berücksichtigt',partizip:'berücksichtigt'},
'einheitlichen':{lemma:'einheitlich',type:'Adjektiv, flektiert',meaning:'موحد؛ متجانس'},
'Nutzerschaft':{lemma:'die Nutzerschaft',type:'Substantiv, feminin',meaning:'مجتمع المستخدمين؛ قاعدة المستخدمين',gender:'die'},
'beschriebenen':{lemma:'beschrieben',type:'Partizip II/Adjektiv',meaning:'الموصوف؛ المذكور',infinitive:'beschreiben',praeteritum:'beschrieb',perfekt:'hat beschrieben',partizip:'beschrieben'},
'grundsätzlich':{lemma:'grundsätzlich',type:'Adjektiv/Adverb',meaning:'من حيث المبدأ؛ بشكل أساسي'},
'Vielmehr':{lemma:'vielmehr',type:'Adverb',meaning:'بل؛ بالأحرى'},
'nachvollziehbare':{lemma:'nachvollziehbar',type:'Adjektiv, flektiert',meaning:'واضح؛ يمكن تتبعه وفهمه'},
'Plattformunternehmen':{lemma:'das Plattformunternehmen',type:'Substantiv, neutrum',meaning:'الشركة المشغلة لمنصة رقمية',gender:'das'},
'transparenter':{lemma:'transparent',type:'Adjektiv, Komparativ',meaning:'أكثر شفافية'},
'Kriterien':{lemma:'das Kriterium',type:'Substantiv, neutrum (Plural)',meaning:'المعايير؛ الشروط',gender:'das',plural:'die Kriterien'},
'empfohlen':{lemma:'empfehlen',type:'Partizip II',meaning:'موصى به؛ تم اقتراحه',infinitive:'empfehlen',praeteritum:'empfahl',perfekt:'hat empfohlen',partizip:'empfohlen'},
'Datenverarbeitungen':{lemma:'die Datenverarbeitung',type:'Substantiv, feminin (Plural)',meaning:'عمليات معالجة البيانات',gender:'die',plural:'die Datenverarbeitungen'},
'wirksame':{lemma:'wirksam',type:'Adjektiv, flektiert',meaning:'فعّال؛ مؤثر'},
'Aufsicht':{lemma:'die Aufsicht',type:'Substantiv, feminin',meaning:'الرقابة؛ الإشراف',gender:'die'},
'eingreift':{lemma:'eingreifen',type:'Verb, Präsens',meaning:'يتدخل؛ يتخذ إجراءً',infinitive:'eingreifen',praeteritum:'griff ein',perfekt:'hat eingegriffen',partizip:'eingegriffen'},
'Schaden':{lemma:'der Schaden',type:'Substantiv, maskulin',meaning:'الضرر؛ الأذى',gender:'der',plural:'die Schäden'},
'eingetreten':{lemma:'eintreten',type:'Partizip II',meaning:'وقع؛ حدث؛ دخل',infinitive:'eintreten',praeteritum:'trat ein',perfekt:'ist eingetreten',partizip:'eingetreten'},
'beitragen':{lemma:'beitragen zu',type:'Verb',meaning:'يساهم في؛ يسهم بـ',infinitive:'beitragen',praeteritum:'trug bei',perfekt:'hat beigetragen',partizip:'beigetragen'},
'indem':{lemma:'indem',type:'Konjunktion',meaning:'من خلال أن؛ وذلك بأن'},
'Bedienung':{lemma:'die Bedienung',type:'Substantiv, feminin',meaning:'التشغيل؛ الاستخدام؛ التعامل مع الجهاز',gender:'die'},
'Geräten':{lemma:'das Gerät',type:'Substantiv, neutrum (Dativ Plural)',meaning:'الأجهزة؛ المعدات',gender:'das',plural:'die Geräte'},
'reduzieren':{lemma:'reduzieren',type:'Verb',meaning:'يقلل؛ يخفّض',infinitive:'reduzieren',praeteritum:'reduzierte',perfekt:'hat reduziert',partizip:'reduziert'},
'Quellenkritik':{lemma:'die Quellenkritik',type:'Substantiv, feminin',meaning:'النقد والتحقق من المصادر',gender:'die'},
'bewussten':{lemma:'bewusst',type:'Adjektiv, flektiert',meaning:'واعٍ؛ متعمد'},
'vermitteln':{lemma:'vermitteln',type:'Verb',meaning:'ينقل؛ يعلّم؛ يوسّط',infinitive:'vermitteln',praeteritum:'vermittelte',perfekt:'hat vermittelt',partizip:'vermittelt'},
'Benachrichtigungen':{lemma:'die Benachrichtigung',type:'Substantiv, feminin (Plural)',meaning:'الإشعارات؛ التنبيهات',gender:'die',plural:'die Benachrichtigungen'},
'einschränken':{lemma:'einschränken',type:'Verb',meaning:'يقيّد؛ يحدّ من',infinitive:'einschränken',praeteritum:'schränkte ein',perfekt:'hat eingeschränkt',partizip:'eingeschränkt'},
'Quellen':{lemma:'die Quelle',type:'Substantiv, feminin (Plural)',meaning:'المصادر؛ المنابع',gender:'die',plural:'die Quellen'},
'vergleichen':{lemma:'vergleichen',type:'Verb',meaning:'يقارن؛ يوازن',infinitive:'vergleichen',praeteritum:'verglich',perfekt:'hat verglichen',partizip:'verglichen'},
'strukturellen':{lemma:'strukturell',type:'Adjektiv, flektiert',meaning:'بنيوي؛ هيكلي'},
'Anreize':{lemma:'der Anreiz',type:'Substantiv, maskulin (Plural)',meaning:'الحوافز؛ الدوافع',gender:'der',plural:'die Anreize'},
'unverändert':{lemma:'unverändert',type:'Adjektiv/Adverb',meaning:'دون تغيير؛ كما هو'},
'demokratische':{lemma:'demokratisch',type:'Adjektiv, flektiert',meaning:'ديمقراطي'},
'entsteht':{lemma:'entstehen',type:'Verb, Präsens',meaning:'ينشأ؛ يتكوّن',infinitive:'entstehen',praeteritum:'entstand',perfekt:'ist entstanden',partizip:'entstanden'},
'unternehmerische':{lemma:'unternehmerisch',type:'Adjektiv, flektiert',meaning:'متعلق بالشركات/ريادة الأعمال'},
'verbindliche':{lemma:'verbindlich',type:'Adjektiv, flektiert',meaning:'ملزم؛ مُلزِم'},
'ineinandergreifen':{lemma:'ineinandergreifen',type:'Verb',meaning:'يتداخل ويتكامل؛ يعمل في ترابط',infinitive:'ineinandergreifen',praeteritum:'griff ineinander',perfekt:'hat ineinandergegriffen',partizip:'ineinandergegriffen'},
/* Article 3 */
'gesamter':{lemma:'gesamt',type:'Adjektiv, flektiert',meaning:'كامل؛ بأكمله'},
'Beruf':{lemma:'der Beruf',type:'Substantiv, maskulin',meaning:'المهنة؛ الوظيفة',gender:'der',plural:'die Berufe'},
'verschwindet':{lemma:'verschwinden',type:'Verb, Präsens',meaning:'يختفي؛ يزول',infinitive:'verschwinden',praeteritum:'verschwand',perfekt:'ist verschwunden',partizip:'verschwunden'},
'Häufiger':{lemma:'häufig',type:'Adverb, Komparativ',meaning:'في أغلب الأحيان؛ بشكل أكثر تكرارًا'},
'automatisiert':{lemma:'automatisieren',type:'Verb/Partizip II',meaning:'يؤتمت؛ يحوّل إلى نظام آلي',infinitive:'automatisieren',praeteritum:'automatisierte',perfekt:'hat automatisiert',partizip:'automatisiert'},
'Bedeutung':{lemma:'die Bedeutung',type:'Substantiv, feminin',meaning:'الأهمية؛ المعنى',gender:'die',plural:'die Bedeutungen'},
'Software':{lemma:'die Software',type:'Substantiv, feminin',meaning:'البرمجيات؛ البرامج',gender:'die'},
'Routinen':{lemma:'die Routine',type:'Substantiv, feminin (Plural)',meaning:'المهام الروتينية؛ الإجراءات المعتادة',gender:'die',plural:'die Routinen'},
'Buchhaltung':{lemma:'die Buchhaltung',type:'Substantiv, feminin',meaning:'المحاسبة؛ مسك الدفاتر',gender:'die'},
'Produktionsabläufe':{lemma:'der Produktionsablauf',type:'Substantiv, maskulin (Plural)',meaning:'سير عمليات الإنتاج؛ مراحل الإنتاج',gender:'der',plural:'die Produktionsabläufe'},
'überwachen':{lemma:'überwachen',type:'Verb',meaning:'يراقب؛ يشرف على',infinitive:'überwachen',praeteritum:'überwachte',perfekt:'hat überwacht',partizip:'überwacht'},
'Datenmengen':{lemma:'die Datenmenge',type:'Substantiv, feminin (Plural)',meaning:'كميات البيانات',gender:'die',plural:'die Datenmengen'},
'auswerten':{lemma:'auswerten',type:'Verb',meaning:'يحلل؛ يقيّم النتائج',infinitive:'auswerten',praeteritum:'wertete aus',perfekt:'hat ausgewertet',partizip:'ausgewertet'},
'Anforderungsprofile':{lemma:'das Anforderungsprofil',type:'Substantiv, neutrum (Plural)',meaning:'ملفات متطلبات الوظائف؛ الكفاءات المطلوبة',gender:'das',plural:'die Anforderungsprofile'},
'Beschäftigte':{lemma:'der/die Beschäftigte',type:'substantiviertes Adjektiv',meaning:'العاملون؛ الموظفون'},
'repetitive':{lemma:'repetitiv',type:'Adjektiv, flektiert',meaning:'متكرر؛ روتيني'},
'Arbeitsschritte':{lemma:'der Arbeitsschritt',type:'Substantiv, maskulin (Plural)',meaning:'خطوات العمل؛ مراحل تنفيذ المهمة',gender:'der',plural:'die Arbeitsschritte'},
'ausführen':{lemma:'ausführen',type:'Verb',meaning:'ينفّذ؛ يؤدي',infinitive:'ausführen',praeteritum:'führte aus',perfekt:'hat ausgeführt',partizip:'ausgeführt'},
'Ergebnisse':{lemma:'das Ergebnis',type:'Substantiv, neutrum (Plural)',meaning:'النتائج',gender:'das',plural:'die Ergebnisse'},
'beurteilen':{lemma:'beurteilen',type:'Verb',meaning:'يقيّم؛ يحكم على',infinitive:'beurteilen',praeteritum:'beurteilte',perfekt:'hat beurteilt',partizip:'beurteilt'},
'Ausnahmen':{lemma:'die Ausnahme',type:'Substantiv, feminin (Plural)',meaning:'الاستثناءات',gender:'die',plural:'die Ausnahmen'},
'erkennen':{lemma:'erkennen',type:'Verb',meaning:'يتعرف على؛ يدرك؛ يميّز',infinitive:'erkennen',praeteritum:'erkannte',perfekt:'hat erkannt',partizip:'erkannt'},
'Systemen':{lemma:'das System',type:'Substantiv, neutrum (Dativ Plural)',meaning:'الأنظمة؛ النظم',gender:'das',plural:'die Systeme'},
'zusammenarbeiten':{lemma:'zusammenarbeiten',type:'Verb',meaning:'يتعاون؛ يعمل معًا',infinitive:'zusammenarbeiten',praeteritum:'arbeitete zusammen',perfekt:'hat zusammengearbeitet',partizip:'zusammengearbeitet'},
'verbreitete':{lemma:'verbreitet',type:'Adjektiv, flektiert',meaning:'شائع؛ منتشر'},
'Gegenüberstellung':{lemma:'die Gegenüberstellung',type:'Substantiv, feminin',meaning:'المقارنة المباشرة؛ وضع شيئين في مواجهة بعضهما',gender:'die'},
'Maschine':{lemma:'die Maschine',type:'Substantiv, feminin',meaning:'الآلة؛ الماكينة',gender:'die',plural:'die Maschinen'},
'greift':{lemma:'greifen',type:'Verb, Präsens',meaning:'يمسك؛ يتناول؛ ينطبق (في تعبير zu kurz greifen)',infinitive:'greifen',praeteritum:'griff',perfekt:'hat gegriffen',partizip:'gegriffen'},
'vollständigen':{lemma:'vollständig',type:'Adjektiv, flektiert',meaning:'كامل؛ تام'},
'Ersatz':{lemma:'der Ersatz',type:'Substantiv, maskulin',meaning:'بديل؛ إحلال',gender:'der'},
'menschlicher':{lemma:'menschlich',type:'Adjektiv, flektiert',meaning:'بشري؛ إنساني'},
'Arbeit':{lemma:'die Arbeit',type:'Substantiv, feminin',meaning:'العمل؛ الوظيفة',gender:'die'},
'Neuverteilung':{lemma:'die Neuverteilung',type:'Substantiv, feminin',meaning:'إعادة التوزيع',gender:'die'},
'Aufgaben':{lemma:'die Aufgabe',type:'Substantiv, feminin (Plural)',meaning:'المهام؛ الواجبات',gender:'die',plural:'die Aufgaben'},
'Berufsgruppen':{lemma:'die Berufsgruppe',type:'Substantiv, feminin (Plural)',meaning:'الفئات المهنية؛ المجموعات الوظيفية',gender:'die',plural:'die Berufsgruppen'},
'qualifizierte':{lemma:'qualifiziert',type:'Adjektiv, flektiert',meaning:'مؤهل؛ ذو كفاءة'},
'ergänzt':{lemma:'ergänzen',type:'Verb/Partizip II',meaning:'يكمّل؛ يضيف إلى',infinitive:'ergänzen',praeteritum:'ergänzte',perfekt:'hat ergänzt',partizip:'ergänzt'},
'standardisierten':{lemma:'standardisiert',type:'Adjektiv, flektiert',meaning:'موحّد؛ نمطي؛ قياسي'},
'Anpassungsdruck':{lemma:'der Anpassungsdruck',type:'Substantiv, maskulin',meaning:'ضغط التكيف؛ الضغط للتأقلم',gender:'der'},
'festen':{lemma:'fest',type:'Adjektiv, flektiert',meaning:'ثابت؛ محدد'},
'Büroarbeitsplatz':{lemma:'der Büroarbeitsplatz',type:'Substantiv, maskulin',meaning:'مكان العمل المكتبي؛ المكتب',gender:'der'},
'tätig':{lemma:'tätig',type:'Adjektiv',meaning:'عامل؛ نشط؛ يمارس عملًا'},
'Homeoffice':{lemma:'das Homeoffice',type:'Substantiv, neutrum',meaning:'العمل من المنزل',gender:'das'},
'hybride':{lemma:'hybrid',type:'Adjektiv, flektiert',meaning:'هجين؛ يجمع بين نمطين'},
'Arbeitsmodelle':{lemma:'das Arbeitsmodell',type:'Substantiv, neutrum (Plural)',meaning:'نماذج العمل',gender:'das',plural:'die Arbeitsmodelle'},
'Pendelwege':{lemma:'der Pendelweg',type:'Substantiv, maskulin (Plural)',meaning:'مسافات التنقل اليومية إلى العمل',gender:'der',plural:'die Pendelwege'},
'Vereinbarkeit':{lemma:'die Vereinbarkeit',type:'Substantiv, feminin',meaning:'إمكانية التوفيق بين أمرين',gender:'die'},
'Verpflichtungen':{lemma:'die Verpflichtung',type:'Substantiv, feminin (Plural)',meaning:'الالتزامات؛ الواجبات',gender:'die',plural:'die Verpflichtungen'},
'Flexibilität':{lemma:'die Flexibilität',type:'Substantiv, feminin',meaning:'المرونة',gender:'die'},
'voraus':{lemma:'voraussetzen',type:'Verbpartikel eines trennbaren Verbs',meaning:'يفترض مسبقًا؛ يشترط؛ يتطلب كشرط',infinitive:'voraussetzen',praesens:'er/sie/es setzt voraus',praesensConjugation:'ich setze voraus · du setzt voraus · er/sie/es setzt voraus · wir setzen voraus · ihr setzt voraus · sie/Sie setzen voraus',praeteritum:'setzte voraus',perfekt:'hat vorausgesetzt',partizip:'vorausgesetzt',note:'في الجملة الرئيسية تنفصل البادئة voraus عن الفعل: setzt etwas voraus.'},
'voraussetzt':{lemma:'voraussetzen',type:'Verb, Präsens',meaning:'يفترض مسبقًا؛ يتطلب',infinitive:'voraussetzen',praeteritum:'setzte voraus',perfekt:'hat vorausgesetzt',partizip:'vorausgesetzt'},
'Arbeitsprozesse':{lemma:'der Arbeitsprozess',type:'Substantiv, maskulin (Plural)',meaning:'عمليات العمل؛ سير العمل',gender:'der',plural:'die Arbeitsprozesse'},
'abgestimmt':{lemma:'abstimmen',type:'Partizip II',meaning:'منسّق؛ متوافق عليه',infinitive:'abstimmen',praeteritum:'stimmte ab',perfekt:'hat abgestimmt',partizip:'abgestimmt'},
'Teams':{lemma:'das Team',type:'Substantiv, neutrum (Plural)',meaning:'فرق العمل',gender:'das',plural:'die Teams'},
'Kommunikationswege':{lemma:'der Kommunikationsweg',type:'Substantiv, maskulin (Plural)',meaning:'قنوات التواصل؛ طرق الاتصال',gender:'der',plural:'die Kommunikationswege'},
'Vereinbarungen':{lemma:'die Vereinbarung',type:'Substantiv, feminin (Plural)',meaning:'الاتفاقات؛ الترتيبات',gender:'die',plural:'die Vereinbarungen'},
'räumliche':{lemma:'räumlich',type:'Adjektiv, flektiert',meaning:'مكاني؛ متعلق بالمكان'},
'Trennung':{lemma:'die Trennung',type:'Substantiv, feminin',meaning:'الانفصال؛ الفصل',gender:'die'},
'paradoxerweise':{lemma:'paradoxerweise',type:'Adverb',meaning:'على نحو مفارق؛ ومن المفارقات'},
'Entgrenzung':{lemma:'die Entgrenzung',type:'Substantiv, feminin',meaning:'تلاشي الحدود؛ إزالة القيود',gender:'die'},
'erreichbar':{lemma:'erreichbar',type:'Adjektiv',meaning:'يمكن الوصول إليه؛ متاح للتواصل'},
'erlebt':{lemma:'erleben',type:'Verb, Präsens/Partizip II',meaning:'يعيش تجربة؛ يختبر',infinitive:'erleben',praeteritum:'erlebte',perfekt:'hat erlebt',partizip:'erlebt'},
'möglicherweise':{lemma:'möglicherweise',type:'Adverb',meaning:'ربما؛ من المحتمل'},
'geschützte':{lemma:'geschützt',type:'Adjektiv, flektiert',meaning:'محمي؛ مصون'},
'Unterbrechung':{lemma:'die Unterbrechung',type:'Substantiv, feminin',meaning:'انقطاع؛ توقف مؤقت',gender:'die'},
'informelle':{lemma:'informell',type:'Adjektiv, flektiert',meaning:'غير رسمي؛ عفوي'},
'Gespräche':{lemma:'das Gespräch',type:'Substantiv, neutrum (Plural)',meaning:'المحادثات؛ النقاشات',gender:'das',plural:'die Gespräche'},
'spontane':{lemma:'spontan',type:'Adjektiv, flektiert',meaning:'عفوي؛ تلقائي'},
'Lerngelegenheiten':{lemma:'die Lerngelegenheit',type:'Substantiv, feminin (Plural)',meaning:'فرص التعلم',gender:'die',plural:'die Lerngelegenheiten'},
'Flexibles':{lemma:'flexibel',type:'Adjektiv, substantiviert',meaning:'العمل المرن؛ المرونة'},
'Arbeiten':{lemma:'arbeiten',type:'Verb / substantivierter Infinitiv',meaning:'العمل؛ يشتغل',infinitive:'arbeiten',praeteritum:'arbeitete',perfekt:'hat gearbeitet',partizip:'gearbeitet'},
'gleichbedeutend':{lemma:'gleichbedeutend',type:'Adjektiv',meaning:'مرادف؛ يعادل في المعنى'},
'Selbstbestimmung':{lemma:'die Selbstbestimmung',type:'Substantiv, feminin',meaning:'تقرير المصير؛ الاستقلالية في اتخاذ القرار',gender:'die'},
'entfaltet':{lemma:'entfalten',type:'Verb/Partizip II',meaning:'يُظهر؛ يحقق؛ يطوّر',infinitive:'entfalten',praeteritum:'entfaltete',perfekt:'hat entfaltet',partizip:'entfaltet'},
'Nutzen':{lemma:'der Nutzen',type:'Substantiv, maskulin',meaning:'الفائدة؛ المنفعة',gender:'der'},
 'nutzen':{lemma:'nutzen',type:'Verb, Infinitiv',meaning:'يستخدم؛ يستفيد من',infinitive:'nutzen',praeteritum:'nutzte',perfekt:'hat genutzt',partizip:'genutzt',example:'Wir sollten die vorhandenen Möglichkeiten sinnvoll nutzen.',exampleTranslation:'ينبغي لنا استخدام الإمكانات المتاحة بطريقة مفيدة.'},
'Einfluss':{lemma:'der Einfluss',type:'Substantiv, maskulin',meaning:'التأثير؛ النفوذ',gender:'der'},
'Arbeitszeiten':{lemma:'die Arbeitszeit',type:'Substantiv, feminin (Plural)',meaning:'ساعات العمل؛ أوقات العمل',gender:'die',plural:'die Arbeitszeiten'},
'Führungskräfte':{lemma:'die Führungskraft',type:'Substantiv, feminin (Plural)',meaning:'المديرون؛ القيادات الإدارية',gender:'die',plural:'die Führungskräfte'},
'Anwesenheit':{lemma:'die Anwesenheit',type:'Substantiv, feminin',meaning:'الحضور؛ التواجد',gender:'die'},
'technologischen':{lemma:'technologisch',type:'Adjektiv, flektiert',meaning:'تكنولوجي؛ تقني'},
'Schritt':{lemma:'der Schritt',type:'Substantiv, maskulin',meaning:'خطوة؛ مرحلة',gender:'der',plural:'die Schritte'},
'Weiterbildung':{lemma:'die Weiterbildung',type:'Substantiv, feminin',meaning:'التعليم المستمر؛ التدريب المهني الإضافي',gender:'die'},
'unangemessen':{lemma:'unangemessen',type:'Adjektiv',meaning:'غير مناسب؛ غير ملائم'},
'übertragen':{lemma:'übertragen',type:'Verb',meaning:'ينقل؛ يُحمّل شخصًا مسؤولية',infinitive:'übertragen',praeteritum:'übertrug',perfekt:'hat übertragen',partizip:'übertragen'},
'entscheiden':{lemma:'entscheiden',type:'Verb',meaning:'يقرر؛ يحسم',infinitive:'entscheiden',praeteritum:'entschied',perfekt:'hat entschieden',partizip:'entschieden'},
'künftig':{lemma:'künftig',type:'Adjektiv/Adverb',meaning:'مستقبلي؛ في المستقبل'},
'gebraucht':{lemma:'gebrauchen',type:'Partizip II',meaning:'مطلوب؛ مستخدم',infinitive:'gebrauchen',praeteritum:'gebrauchte',perfekt:'hat gebraucht',partizip:'gebraucht'},
'Lernzeiten':{lemma:'die Lernzeit',type:'Substantiv, feminin (Plural)',meaning:'أوقات التعلم؛ ساعات التدريب',gender:'die',plural:'die Lernzeiten'},
'Beratung':{lemma:'die Beratung',type:'Substantiv, feminin',meaning:'الاستشارة؛ المشورة',gender:'die'},
'zugängliche':{lemma:'zugänglich',type:'Adjektiv, flektiert',meaning:'متاح؛ سهل الوصول إليه'},
'Weiterbildungsangebote':{lemma:'das Weiterbildungsangebot',type:'Substantiv, neutrum (Plural)',meaning:'برامج التعليم المستمر؛ فرص التدريب',gender:'das',plural:'die Weiterbildungsangebote'},
'Staat':{lemma:'der Staat',type:'Substantiv, maskulin',meaning:'الدولة',gender:'der',plural:'die Staaten'},
'gefordert':{lemma:'fordern',type:'Partizip II/Adjektiv',meaning:'مطلوب منه؛ مُطالَب',infinitive:'fordern',praeteritum:'forderte',perfekt:'hat gefordert',partizip:'gefordert'},
'Übergänge':{lemma:'der Übergang',type:'Substantiv, maskulin (Plural)',meaning:'مراحل الانتقال؛ التحولات',gender:'der',plural:'die Übergänge'},
'Tätigkeitsfeldern':{lemma:'das Tätigkeitsfeld',type:'Substantiv, neutrum (Dativ Plural)',meaning:'مجالات العمل؛ الميادين المهنية',gender:'das',plural:'die Tätigkeitsfelder'},
'Qualifikationen':{lemma:'die Qualifikation',type:'Substantiv, feminin (Plural)',meaning:'المؤهلات؛ الكفاءات',gender:'die',plural:'die Qualifikationen'},
'verlieren':{lemma:'verlieren',type:'Verb',meaning:'يفقد؛ يخسر',infinitive:'verlieren',praeteritum:'verlor',perfekt:'hat verloren',partizip:'verloren'},
'frühzeitig':{lemma:'frühzeitig',type:'Adverb/Adjektiv',meaning:'في وقت مبكر؛ مبكرًا'},
'ansetzen':{lemma:'ansetzen',type:'Verb',meaning:'يبدأ؛ يشرع؛ يتخذ إجراء',infinitive:'ansetzen',praeteritum:'setzte an',perfekt:'hat angesetzt',partizip:'angesetzt'},
'vorhandene':{lemma:'vorhanden',type:'Adjektiv',meaning:'موجود؛ متاح'},
'Kommunikationsfähigkeit':{lemma:'die Kommunikationsfähigkeit',type:'Substantiv, feminin',meaning:'القدرة على التواصل',gender:'die'},
'Kreativität':{lemma:'die Kreativität',type:'Substantiv, feminin',meaning:'الإبداع؛ القدرة الإبداعية',gender:'die'},
'Fähigkeit':{lemma:'die Fähigkeit',type:'Substantiv, feminin',meaning:'القدرة؛ المهارة',gender:'die',plural:'die Fähigkeiten'},
'komplexe':{lemma:'komplex',type:'Adjektiv, flektiert',meaning:'معقد؛ مركب'},
'Situationen':{lemma:'die Situation',type:'Substantiv, feminin (Plural)',meaning:'المواقف؛ الحالات',gender:'die',plural:'die Situationen'},
'einzuschätzen':{lemma:'einschätzen',type:'zu-Infinitiv',meaning:'يقيّم؛ يقدّر؛ يحكم على',infinitive:'einschätzen',praeteritum:'schätzte ein',perfekt:'hat eingeschätzt',partizip:'eingeschätzt'},
'bedeutsam':{lemma:'bedeutsam',type:'Adjektiv',meaning:'ذو أهمية؛ مؤثر'},
'automatisieren':{lemma:'automatisieren',type:'Verb',meaning:'يؤتمت؛ يحوّل إلى آلي',infinitive:'automatisieren',praeteritum:'automatisierte',perfekt:'hat automatisiert',partizip:'automatisiert'},
'Produktivität':{lemma:'die Produktivität',type:'Substantiv, feminin',meaning:'الإنتاجية',gender:'die'},
'zusätzlichen':{lemma:'zusätzlich',type:'Adjektiv, flektiert',meaning:'إضافي؛ زائد'},
'verteilt':{lemma:'verteilen',type:'Verb/Partizip II',meaning:'يوزّع؛ يتم توزيعه',infinitive:'verteilen',praeteritum:'verteilte',perfekt:'hat verteilt',partizip:'verteilt'},
'Qualität':{lemma:'die Qualität',type:'Substantiv, feminin',meaning:'الجودة؛ النوعية',gender:'die'},
'eingesetzt':{lemma:'einsetzen',type:'Partizip II',meaning:'يُستخدم؛ يتم توظيفه',infinitive:'einsetzen',praeteritum:'setzte ein',perfekt:'hat eingesetzt',partizip:'eingesetzt'},
'Leistung':{lemma:'die Leistung',type:'Substantiv, feminin',meaning:'الأداء؛ الإنجاز',gender:'die',plural:'die Leistungen'},
'lückenlos':{lemma:'lückenlos',type:'Adjektiv/Adverb',meaning:'بلا انقطاع؛ بصورة شاملة ومستمرة'},
'messen':{lemma:'messen',type:'Verb',meaning:'يقيس؛ يقيّم',infinitive:'messen',praeteritum:'maß',perfekt:'hat gemessen',partizip:'gemessen'},
'Arbeitsdruck':{lemma:'der Arbeitsdruck',type:'Substantiv, maskulin',meaning:'ضغط العمل',gender:'der'},
'dagegen':{lemma:'dagegen',type:'Adverb',meaning:'في المقابل؛ على النقيض'},
'körperlich':{lemma:'körperlich',type:'Adjektiv/Adverb',meaning:'بدني؛ جسدي'},
'belastende':{lemma:'belastend',type:'Adjektiv, flektiert',meaning:'مُرهق؛ يسبب ضغطًا أو عبئًا'},
'monotone':{lemma:'monoton',type:'Adjektiv, flektiert',meaning:'رتيب؛ ممل ومتكرر'},
'Arbeitsbedingungen':{lemma:'die Arbeitsbedingung',type:'Substantiv, feminin (Plural)',meaning:'ظروف العمل',gender:'die',plural:'die Arbeitsbedingungen'},
'spürbar':{lemma:'spürbar',type:'Adjektiv/Adverb',meaning:'ملحوظ؛ محسوس'},
'transparente':{lemma:'transparent',type:'Adjektiv, flektiert',meaning:'شفاف؛ واضح'},
'Einsatz':{lemma:'der Einsatz',type:'Substantiv, maskulin',meaning:'الاستخدام؛ التوظيف؛ التدخل',gender:'der'},
'algorithmischer':{lemma:'algorithmisch',type:'Adjektiv, flektiert',meaning:'خوارزمي؛ متعلق بالخوارزميات'},
'Steuerung':{lemma:'die Steuerung',type:'Substantiv, feminin',meaning:'التحكم؛ الإدارة؛ التوجيه',gender:'die'},
'Beteiligungsmöglichkeiten':{lemma:'die Beteiligungsmöglichkeit',type:'Substantiv, feminin (Plural)',meaning:'إمكانيات المشاركة؛ فرص إبداء الرأي',gender:'die',plural:'die Beteiligungsmöglichkeiten'},
'sorgfältigen':{lemma:'sorgfältig',type:'Adjektiv, flektiert',meaning:'دقيق؛ متأنٍ؛ بعناية'},
'Leistungsdaten':{lemma:'das Leistungsdatum',type:'Substantiv, neutrum (Plural)',meaning:'بيانات الأداء؛ معلومات الإنتاجية',gender:'das',plural:'die Leistungsdaten'},
'Schicksal':{lemma:'das Schicksal',type:'Substantiv, neutrum',meaning:'المصير؛ القدر',gender:'das'},
'politischen':{lemma:'politisch',type:'Adjektiv, flektiert',meaning:'سياسي'},
'Entscheidungen':{lemma:'die Entscheidung',type:'Substantiv, feminin (Plural)',meaning:'القرارات',gender:'die',plural:'die Entscheidungen'},
'betrieblichen':{lemma:'betrieblich',type:'Adjektiv, flektiert',meaning:'متعلق بالمؤسسة أو مكان العمل'},
'Aushandlungsprozessen':{lemma:'der Aushandlungsprozess',type:'Substantiv, maskulin (Dativ Plural)',meaning:'عمليات التفاوض والتوافق',gender:'der',plural:'die Aushandlungsprozesse'},
'erfolgreiche':{lemma:'erfolgreich',type:'Adjektiv, flektiert',meaning:'ناجح'},
'Transformation':{lemma:'die Transformation',type:'Substantiv, feminin',meaning:'التحول؛ التغيير البنيوي',gender:'die'},
'misst':{lemma:'messen',type:'Verb, Präsens',meaning:'يقيس؛ يُقيّم',infinitive:'messen',praeteritum:'maß',perfekt:'hat gemessen',partizip:'gemessen'},
'Sicherheit':{lemma:'die Sicherheit',type:'Substantiv, feminin',meaning:'الأمان؛ السلامة؛ الأمن',gender:'die'},
'Teilhabe':{lemma:'die Teilhabe',type:'Substantiv, feminin',meaning:'المشاركة؛ الإسهام في المجتمع',gender:'die'},
'Würde':{lemma:'die Würde',type:'Substantiv, feminin',meaning:'الكرامة',gender:'die'},
'arbeitenden':{lemma:'arbeitend',type:'Partizip I, flektiert',meaning:'العاملون؛ الذين يعملون'},
'Anforderungsprofil':{lemma:'das Anforderungsprofil',type:'Substantiv, neutrum',meaning:'متطلبات الوظيفة؛ ملف الكفاءات المطلوبة',gender:'das'},
'standardisiert':{lemma:'standardisieren',type:'Partizip II/Adjektiv',meaning:'موحّد؛ قياسي',infinitive:'standardisieren',praeteritum:'standardisierte',perfekt:'hat standardisiert',partizip:'standardisiert'},
'Voreinstellungen':{lemma:'die Voreinstellung',type:'Substantiv, feminin (Plural)',meaning:'الإعدادات الافتراضية',gender:'die',plural:'die Voreinstellungen'},
'Anlaufstelle':{lemma:'die Anlaufstelle',type:'Substantiv, feminin',meaning:'جهة اتصال أو مركز يمكن اللجوء إليه',gender:'die',plural:'die Anlaufstellen'},
'Schnittstellen':{lemma:'die Schnittstelle',type:'Substantiv, feminin (Plural)',meaning:'واجهات ربط بين الأنظمة',gender:'die',plural:'die Schnittstellen'},
'Meinungsbildung':{lemma:'die Meinungsbildung',type:'Substantiv, feminin',meaning:'تشكيل الرأي العام أو تكوين الرأي',gender:'die'},
'Tatsachengrundlage':{lemma:'die Tatsachengrundlage',type:'Substantiv, feminin',meaning:'القاعدة المشتركة القائمة على الحقائق',gender:'die'},
'Verhältnismäßigkeit':{lemma:'die Verhältnismäßigkeit',type:'Substantiv, feminin',meaning:'التناسب وعدم الإفراط',gender:'die'},
'Beschwerdewege':{lemma:'der Beschwerdeweg',type:'Substantiv, maskulin (Plural)',meaning:'قنوات تقديم الشكاوى والتظلّم',gender:'der',plural:'die Beschwerdewege'},
'Interessenvertretungen':{lemma:'die Interessenvertretung',type:'Substantiv, feminin (Plural)',meaning:'الجهات الممثلة لمصالح العاملين',gender:'die',plural:'die Interessenvertretungen'},
'Kennzahlen':{lemma:'die Kennzahl',type:'Substantiv, feminin (Plural)',meaning:'المؤشرات الرقمية أو مقاييس الأداء',gender:'die',plural:'die Kennzahlen'},
'Arbeitsverdichtung':{lemma:'die Arbeitsverdichtung',type:'Substantiv, feminin',meaning:'تكثيف العمل وزيادة عبئه ضمن الوقت نفسه',gender:'die'},
'Produktivitätsgewinne':{lemma:'der Produktivitätsgewinn',type:'Substantiv, maskulin (Plural)',meaning:'مكاسب أو زيادات في الإنتاجية',gender:'der',plural:'die Produktivitätsgewinne'},
'Mitbestimmung':{lemma:'die Mitbestimmung',type:'Substantiv, feminin',meaning:'المشاركة في اتخاذ القرار',gender:'die'}
};


const articleExtra:Record<string,Entry>={
'Kontakt':{lemma:'der Kontakt',type:'Substantiv, maskulin',meaning:'التواصل؛ الاتصال؛ العلاقة',gender:'der',plural:'die Kontakte'},
'Freunden':{lemma:'der Freund',type:'Substantiv, maskulin (Dativ Plural)',meaning:'الأصدقاء',gender:'der',plural:'die Freunde'},
'Vieles':{lemma:'viel',type:'Indefinitpronomen, substantiviert',meaning:'أشياء كثيرة؛ الكثير'},
'inzwischen':{lemma:'inzwischen',type:'Adverb',meaning:'في الوقت الحالي؛ في هذه الأثناء'},
'innerhalb':{lemma:'innerhalb',type:'Präposition + Genitiv',meaning:'داخل؛ في غضون'},
'online':{lemma:'online',type:'Adverb/Adjektiv',meaning:'عبر الإنترنت؛ متصل بالشبكة'},
'häufig':{lemma:'häufig',type:'Adjektiv/Adverb',meaning:'متكرر؛ غالبًا'},
'Verlagerung':{lemma:'die Verlagerung',type:'Substantiv, feminin',meaning:'النقل؛ التحويل؛ انتقال النشاط',gender:'die'},
'neue':{lemma:'neu',type:'Adjektiv, flektiert',meaning:'جديد'},
'schnell':{lemma:'schnell',type:'Adjektiv/Adverb',meaning:'سريع؛ بسرعة'},
'deutlich':{lemma:'deutlich',type:'Adjektiv/Adverb',meaning:'واضح؛ بوضوح'},
'zeigt':{lemma:'zeigen',type:'Verb, Präsens',meaning:'يُظهر؛ يوضّح',infinitive:'zeigen',praeteritum:'zeigte',perfekt:'hat gezeigt',partizip:'gezeigt'},
'Wandel':{lemma:'der Wandel',type:'Substantiv, maskulin',meaning:'التحول؛ التغير',gender:'der'},
'kaum':{lemma:'kaum',type:'Adverb',meaning:'بالكاد؛ نادرًا'},
'kämen':{lemma:'kommen',type:'Verb, Konjunktiv II',meaning:'كانوا سيأتون؛ قد تحدث (حسب السياق)',infinitive:'kommen',praeteritum:'kam',perfekt:'ist gekommen',partizip:'gekommen'},
'Zeit':{lemma:'die Zeit',type:'Substantiv, feminin',meaning:'الوقت؛ الزمن',gender:'die'},
'ebenso':{lemma:'ebenso',type:'Adverb',meaning:'كذلك؛ بالقدر نفسه'},
'allein':{lemma:'allein',type:'Adverb/Adjektiv',meaning:'وحده؛ فقط'},
'Möglichkeiten':{lemma:'die Möglichkeit',type:'Substantiv, feminin (Plural)',meaning:'الإمكانيات؛ الفرص',gender:'die',plural:'die Möglichkeiten'},
'digitaler':{lemma:'digital',type:'Adjektiv, flektiert',meaning:'رقمي؛ رقمية'},
'Neben':{lemma:'neben',type:'Wechselpräposition',meaning:'بجانب؛ إلى جانب'},
'technischen':{lemma:'technisch',type:'Adjektiv, flektiert',meaning:'تقني؛ تكنولوجي'},
'spielen':{lemma:'spielen',type:'Verb',meaning:'يلعب؛ يؤدي دورًا',infinitive:'spielen',praeteritum:'spielte',perfekt:'hat gespielt',partizip:'gespielt'},
'seit':{lemma:'seit',type:'Präposition + Dativ / Konjunktion',meaning:'منذ؛ منذ أن'},
'Land':{lemma:'das Land',type:'Substantiv, neutrum',meaning:'بلد؛ دولة؛ أرض',gender:'das',plural:'die Länder'},
'leben':{lemma:'leben',type:'Verb',meaning:'يعيش؛ يحيا',infinitive:'leben',praeteritum:'lebte',perfekt:'hat gelebt',partizip:'gelebt'},
'stehen':{lemma:'stehen',type:'Verb',meaning:'يقف؛ يكون في وضع؛ يواجه',infinitive:'stehen',praeteritum:'stand',perfekt:'hat gestanden',partizip:'gestanden'},
'fast':{lemma:'fast',type:'Adverb',meaning:'تقريبًا؛ شبه'},
'besteht':{lemma:'bestehen',type:'Verb, Präsens',meaning:'يوجد؛ يتكوّن؛ يستمر',infinitive:'bestehen',praeteritum:'bestand',perfekt:'hat bestanden',partizip:'bestanden'},
'Form':{lemma:'die Form',type:'Substantiv, feminin',meaning:'شكل؛ صورة؛ صيغة',gender:'die',plural:'die Formen'},
'sozialer':{lemma:'sozial',type:'Adjektiv, flektiert',meaning:'اجتماعي'},
'fragen':{lemma:'fragen',type:'Verb',meaning:'يسأل؛ يطرح سؤالًا',infinitive:'fragen',praeteritum:'fragte',perfekt:'hat gefragt',partizip:'gefragt'},
'technisch':{lemma:'technisch',type:'Adjektiv/Adverb',meaning:'تقني؛ من الناحية التقنية'},
'möglich':{lemma:'möglich',type:'Adjektiv',meaning:'ممكن'},
'ihnen':{lemma:'sie',type:'Personalpronomen, Dativ Plural',meaning:'لهم؛ إليهم؛ لهن'},
'Geräte':{lemma:'das Gerät',type:'Substantiv, neutrum (Plural)',meaning:'الأجهزة؛ المعدات',gender:'das',plural:'die Geräte'},
'Verfügung':{lemma:'die Verfügung',type:'Substantiv, feminin',meaning:'التصرف؛ الإتاحة؛ تحت تصرف',gender:'die'},
'Dazu':{lemma:'dazu',type:'Adverb',meaning:'إلى ذلك؛ بالإضافة إلى ذلك'},
'einmalige':{lemma:'einmalig',type:'Adjektiv, flektiert',meaning:'لمرة واحدة؛ فريد'},
'Aufgabe':{lemma:'die Aufgabe',type:'Substantiv, feminin',meaning:'مهمة؛ واجب',gender:'die',plural:'die Aufgaben'},
'zieht':{lemma:'ziehen',type:'Verb, Präsens',meaning:'يسحب؛ يمتد؛ يستمر (sich ziehen)',infinitive:'ziehen',praeteritum:'zog',perfekt:'hat gezogen',partizip:'gezogen'},
'tut':{lemma:'tun',type:'Verb, Präsens',meaning:'يفعل؛ يقوم بـ',infinitive:'tun',praeteritum:'tat',perfekt:'hat getan',partizip:'getan'},
'welchen':{lemma:'welcher',type:'Frage-/Relativpronomen, flektiert',meaning:'أيّ؛ الذي'},
'dort':{lemma:'dort',type:'Adverb',meaning:'هناك؛ في ذلك المكان'},
'praktische':{lemma:'praktisch',type:'Adjektiv, flektiert',meaning:'عملي؛ تطبيقي'},
'wiederum':{lemma:'wiederum',type:'Adverb',meaning:'من ناحية أخرى؛ بدوره'},
'grundlegende':{lemma:'grundlegend',type:'Adjektiv, flektiert',meaning:'أساسي؛ جوهري'},
'statt':{lemma:'statt',type:'Präposition / Konjunktion',meaning:'بدلًا من؛ عوضًا عن'},
'bestehende':{lemma:'bestehend',type:'Partizip I / Adjektiv',meaning:'قائم؛ موجود بالفعل'},
'Erleichterung':{lemma:'die Erleichterung',type:'Substantiv, feminin',meaning:'التسهيل؛ التخفيف؛ الارتياح',gender:'die'},
'neuer':{lemma:'neu',type:'Adjektiv, flektiert',meaning:'جديد'},
'Selbstverständlichkeit':{lemma:'die Selbstverständlichkeit',type:'Substantiv, feminin',meaning:'أمر مُسلّم به؛ شيء بديهي',gender:'die'},
'bloßer':{lemma:'bloß',type:'Adjektiv, flektiert',meaning:'مجرد؛ محض'},
'Gerätenutzung':{lemma:'die Gerätenutzung',type:'Substantiv, feminin',meaning:'استخدام الأجهزة',gender:'die'},
'gesellschaftliche':{lemma:'gesellschaftlich',type:'Adjektiv, flektiert',meaning:'مجتمعي؛ اجتماعي'},
'Gestaltungsaufgabe':{lemma:'die Gestaltungsaufgabe',type:'Substantiv, feminin',meaning:'مهمة التخطيط والتشكيل؛ مسؤولية التصميم',gender:'die'},
'zahlreiche':{lemma:'zahlreich',type:'Adjektiv, flektiert',meaning:'عديدة؛ كثيرة'},
'Abläufe':{lemma:'der Ablauf',type:'Substantiv, maskulin (Plural)',meaning:'الإجراءات؛ سير العمليات',gender:'der',plural:'die Abläufe'},
'zugleich':{lemma:'zugleich',type:'Adverb',meaning:'في الوقت نفسه؛ وفي ذات الوقت'},
'lernen':{lemma:'lernen',type:'Verb',meaning:'يتعلم؛ يدرس',infinitive:'lernen',praeteritum:'lernte',perfekt:'hat gelernt',partizip:'gelernt'},
'kommunizieren':{lemma:'kommunizieren',type:'Verb',meaning:'يتواصل؛ يتخاطب',infinitive:'kommunizieren',praeteritum:'kommunizierte',perfekt:'hat kommuniziert',partizip:'kommuniziert'},
'gesellschaftlichen':{lemma:'gesellschaftlich',type:'Adjektiv, flektiert',meaning:'مجتمعي؛ اجتماعي'},
'Leben':{lemma:'das Leben',type:'Substantiv, neutrum',meaning:'الحياة؛ المعيشة',gender:'das'},
'darauf':{lemma:'darauf',type:'Pronominaladverb',meaning:'على ذلك؛ إلى ذلك'},
'Aufmerksamkeit':{lemma:'die Aufmerksamkeit',type:'Substantiv, feminin',meaning:'الانتباه؛ جذب الانتباه',gender:'die'},
'ersten':{lemma:'erst',type:'Adjektiv/Adverb, flektiert',meaning:'الأول؛ في البداية'},
'Blick':{lemma:'der Blick',type:'Substantiv, maskulin',meaning:'النظرة؛ المظهر؛ الانطباع',gender:'der'},
'erheblichen':{lemma:'erheblich',type:'Adjektiv, flektiert',meaning:'كبير؛ ملحوظ؛ جسيم'},
'Teil':{lemma:'der Teil',type:'Substantiv, maskulin',meaning:'جزء؛ قسم',gender:'der',plural:'die Teile'},
'eigenen':{lemma:'eigen',type:'Adjektiv, flektiert',meaning:'الخاص؛ الشخصي'},
'Plattform':{lemma:'die Plattform',type:'Substantiv, feminin',meaning:'المنصة؛ منصة رقمية',gender:'die',plural:'die Plattformen'},
'verbringen':{lemma:'verbringen',type:'Verb',meaning:'يقضي (وقتًا)',infinitive:'verbringen',praeteritum:'verbrachte',perfekt:'hat verbracht',partizip:'verbracht'},
'danach':{lemma:'danach',type:'Adverb',meaning:'بعد ذلك؛ وفقًا لذلك'},
'Einzelnen':{lemma:'der Einzelne',type:'substantiviertes Adjektiv',meaning:'الفرد؛ الأشخاص كلٌّ على حدة'},
'bestimmte':{lemma:'bestimmt',type:'Adjektiv, flektiert',meaning:'محدد؛ معين'},
'Wirtschaft':{lemma:'die Wirtschaft',type:'Substantiv, feminin',meaning:'الاقتصاد؛ قطاع الأعمال',gender:'die'},
'geworden':{lemma:'werden',type:'Partizip II',meaning:'أصبح؛ صار',infinitive:'werden',praeteritum:'wurde',perfekt:'ist geworden',partizip:'geworden'},
'zusammengeführt':{lemma:'zusammenführen',type:'Partizip II',meaning:'تم جمعه؛ جرى دمجه',infinitive:'zusammenführen',praeteritum:'führte zusammen',perfekt:'hat zusammengeführt',partizip:'zusammengeführt'},
'Selbst':{lemma:'selbst',type:'Adverb/Partikel',meaning:'حتى؛ بنفسه؛ ذاتُه'},
'einzelne':{lemma:'einzeln',type:'Adjektiv, flektiert',meaning:'منفرد؛ فردي؛ بعض'},
'oft':{lemma:'oft',type:'Adverb',meaning:'غالبًا؛ كثيرًا'},
'bleibt':{lemma:'bleiben',type:'Verb, Präsens',meaning:'يبقى؛ يظل',infinitive:'bleiben',praeteritum:'blieb',perfekt:'ist geblieben',partizip:'geblieben'},
'wem':{lemma:'wer',type:'Frage-/Relativpronomen, Dativ',meaning:'لمن؛ مَن (في حالة Dativ)'},
'lange':{lemma:'lang',type:'Adjektiv/Adverb',meaning:'طويل؛ لفترة طويلة'},
'zwar':{lemma:'zwar',type:'Adverb/Partikel',meaning:'صحيح أن؛ بالفعل (غالبًا مع aber)'},
'Entscheidung':{lemma:'die Entscheidung',type:'Substantiv, feminin',meaning:'القرار؛ عملية اتخاذ القرار',gender:'die',plural:'die Entscheidungen'},
'verwenden':{lemma:'verwenden',type:'Verb',meaning:'يستخدم؛ يستعمل',infinitive:'verwenden',praeteritum:'verwendete',perfekt:'hat verwendet',partizip:'verwendet'},
'möchte':{lemma:'mögen',type:'Modalverb, Konjunktiv II',meaning:'يرغب؛ يودّ',infinitive:'mögen',praeteritum:'mochte',perfekt:'hat gemocht',partizip:'gemocht'},
'fairer':{lemma:'fair',type:'Adjektiv, Komparativ',meaning:'أكثر عدلًا؛ أكثر إنصافًا'},
'Internet':{lemma:'das Internet',type:'Substantiv, neutrum',meaning:'الإنترنت',gender:'das'},
'stehe':{lemma:'stehen',type:'Verb, Konjunktiv I',meaning:'يكون قائمًا؛ يقف (صيغة نقل الكلام)',infinitive:'stehen',praeteritum:'stand',perfekt:'hat gestanden',partizip:'gestanden'},
'allen':{lemma:'alle',type:'Indefinitpronomen, Dativ Plural',meaning:'للجميع؛ كل الناس'},
'offen':{lemma:'offen',type:'Adjektiv',meaning:'مفتوح؛ متاح'},
'verfügen':{lemma:'verfügen über',type:'Verb',meaning:'يمتلك؛ يتوفر لديه',infinitive:'verfügen',praeteritum:'verfügte',perfekt:'hat verfügt',partizip:'verfügt'},
'weder':{lemma:'weder',type:'Konjunktion',meaning:'لا هذا ولا ذاك؛ لا ... ولا'},
'dieselben':{lemma:'derselbe',type:'Demonstrativpronomen, flektiert',meaning:'نفس؛ ذات'},
'Hinzu':{lemma:'hinzu',type:'Adverb',meaning:'إضافةً إلى ذلك؛ علاوة على ذلك'},
'kommt':{lemma:'kommen',type:'Verb, Präsens',meaning:'يأتي؛ يحدث؛ يأتي بالإضافة',infinitive:'kommen',praeteritum:'kam',perfekt:'ist gekommen',partizip:'gekommen'},
'dies':{lemma:'dies',type:'Demonstrativpronomen',meaning:'هذا؛ ذلك'},
'darstellen':{lemma:'darstellen',type:'Verb',meaning:'يمثل؛ يعرض؛ يشكّل',infinitive:'darstellen',praeteritum:'stellte dar',perfekt:'hat dargestellt',partizip:'dargestellt'},
'darin':{lemma:'darin',type:'Pronominaladverb',meaning:'في ذلك؛ في هذا الأمر'},
'sicher':{lemma:'sicher',type:'Adjektiv/Adverb',meaning:'آمن؛ متأكد؛ بأمان'},
'jemand':{lemma:'jemand',type:'Indefinitpronomen',meaning:'شخص ما؛ أحد'},
'Gesellschaft':{lemma:'die Gesellschaft',type:'Substantiv, feminin',meaning:'المجتمع؛ الشركة',gender:'die',plural:'die Gesellschaften'},
'unterschiedlichen':{lemma:'unterschiedlich',type:'Adjektiv, flektiert',meaning:'مختلف؛ متفاوت'},
'auszugehen':{lemma:'ausgehen von',type:'zu-Infinitiv',meaning:'الانطلاق من افتراض؛ يفترض',infinitive:'ausgehen',praeteritum:'ging aus',perfekt:'ist ausgegangen',partizip:'ausgegangen'},
'Probleme':{lemma:'das Problem',type:'Substantiv, neutrum (Plural)',meaning:'المشكلات؛ المشاكل',gender:'das',plural:'die Probleme'},
'sprechen':{lemma:'sprechen',type:'Verb',meaning:'يتحدث؛ يدل على؛ يتكلم',infinitive:'sprechen',praeteritum:'sprach',perfekt:'hat gesprochen',partizip:'gesprochen'},
'darum':{lemma:'darum',type:'Adverb',meaning:'حول ذلك؛ الأمر يتعلق بـ'},
'Nutzung':{lemma:'die Nutzung',type:'Substantiv, feminin',meaning:'الاستخدام؛ الاستعمال',gender:'die'},
'braucht':{lemma:'brauchen',type:'Verb, Präsens',meaning:'يحتاج؛ يتطلب',infinitive:'brauchen',praeteritum:'brauchte',perfekt:'hat gebraucht',partizip:'gebraucht'},
'dann':{lemma:'dann',type:'Adverb',meaning:'حينئذ؛ عندها؛ ثم'},
'eigene':{lemma:'eigen',type:'Adjektiv, flektiert',meaning:'خاص؛ شخصي'},
'Grenzen':{lemma:'die Grenze',type:'Substantiv, feminin (Plural)',meaning:'الحدود؛ القيود',gender:'die',plural:'die Grenzen'},
'setzen':{lemma:'setzen',type:'Verb',meaning:'يضع؛ يحدد؛ يفرض',infinitive:'setzen',praeteritum:'setzte',perfekt:'hat gesetzt',partizip:'gesetzt'},
'etwa':{lemma:'etwa',type:'Adverb',meaning:'مثلًا؛ نحو؛ تقريبًا'},
'individuellen':{lemma:'individuell',type:'Adjektiv, flektiert',meaning:'فردي؛ شخصي'},
'Strategien':{lemma:'die Strategie',type:'Substantiv, feminin (Plural)',meaning:'الاستراتيجيات؛ الخطط',gender:'die',plural:'die Strategien'},
'reichen':{lemma:'reichen',type:'Verb',meaning:'يكفي؛ يمتد؛ يناول',infinitive:'reichen',praeteritum:'reichte',perfekt:'hat gereicht',partizip:'gereicht'},
'Ressource':{lemma:'die Ressource',type:'Substantiv, feminin',meaning:'مورد؛ مورد اقتصادي أو بشري',gender:'die'},
'Verlust':{lemma:'der Verlust',type:'Substantiv, maskulin',meaning:'الفقدان؛ الخسارة',gender:'der'},
'Kontrolle':{lemma:'die Kontrolle',type:'Substantiv, feminin',meaning:'الرقابة؛ السيطرة؛ التحكم',gender:'die'},
'Ungleichheit':{lemma:'die Ungleichheit',type:'Substantiv, feminin',meaning:'عدم المساواة؛ التفاوت',gender:'die'},
'versprechen':{lemma:'versprechen',type:'Verb',meaning:'يَعِد؛ يتعهد',infinitive:'versprechen',praeteritum:'versprach',perfekt:'hat versprochen',partizip:'versprochen'},
'Vernetzung':{lemma:'die Vernetzung',type:'Substantiv, feminin',meaning:'الترابط؛ التشبيك؛ الاتصال الشبكي',gender:'die'},
'Effizienz':{lemma:'die Effizienz',type:'Substantiv, feminin',meaning:'الكفاءة؛ الفاعلية',gender:'die'},
'Strukturen':{lemma:'die Struktur',type:'Substantiv, feminin (Plural)',meaning:'الهياكل؛ البُنى',gender:'die',plural:'die Strukturen'},
'Formen':{lemma:'die Form',type:'Substantiv, feminin (Plural)',meaning:'الأشكال؛ الصور',gender:'die',plural:'die Formen'},
'hervorbringen':{lemma:'hervorbringen',type:'Verb',meaning:'ينتج؛ يُفضي إلى؛ يُحدث',infinitive:'hervorbringen',praeteritum:'brachte hervor',perfekt:'hat hervorgebracht',partizip:'hervorgebracht'},
'führt':{lemma:'führen zu',type:'Verb, Präsens',meaning:'يؤدي إلى؛ يقود إلى',infinitive:'führen',praeteritum:'führte',perfekt:'hat geführt',partizip:'geführt'},
'selten':{lemma:'selten',type:'Adjektiv/Adverb',meaning:'نادر؛ نادرًا'},
'andere':{lemma:'andere',type:'Indefinitpronomen/Adjektiv',meaning:'آخر؛ آخرون؛ أخرى'},
'gewinnen':{lemma:'gewinnen',type:'Verb',meaning:'يكسب؛ يكتسب؛ يفوز',infinitive:'gewinnen',praeteritum:'gewann',perfekt:'hat gewonnen',partizip:'gewonnen'},
'neu':{lemma:'neu',type:'Adjektiv/Adverb',meaning:'جديد؛ حديثًا'},
'große':{lemma:'groß',type:'Adjektiv, flektiert',meaning:'كبير؛ ضخمة'},
'kurz':{lemma:'kurz',type:'Adjektiv/Adverb',meaning:'قصير؛ باختصار'},
'vielen':{lemma:'viel',type:'Indefinitpronomen/Adjektiv, flektiert',meaning:'كثير؛ العديد من'},
'hoch':{lemma:'hoch',type:'Adjektiv/Adverb',meaning:'عالٍ؛ مرتفع؛ بدرجة كبيرة'},
'stark':{lemma:'stark',type:'Adjektiv/Adverb',meaning:'قوي؛ شديد'},
'ermöglicht':{lemma:'ermöglichen',type:'Verb, Präsens',meaning:'يتيح؛ يمكّن',infinitive:'ermöglichen',praeteritum:'ermöglichte',perfekt:'hat ermöglicht',partizip:'ermöglicht'},
'Beschäftigten':{lemma:'der/die Beschäftigte',type:'substantiviertes Adjektiv, Plural',meaning:'العاملون؛ الموظفون'},
'klare':{lemma:'klar',type:'Adjektiv, flektiert',meaning:'واضح؛ صريح'},
'Fehlen':{lemma:'fehlen',type:'Verb / substantivierter Infinitiv',meaning:'يغيب؛ ينقص؛ غياب',infinitive:'fehlen',praeteritum:'fehlte',perfekt:'hat gefehlt',partizip:'gefehlt'},
'jederzeit':{lemma:'jederzeit',type:'Adverb',meaning:'في أي وقت؛ دائمًا'},
'Büro':{lemma:'das Büro',type:'Substantiv, neutrum',meaning:'المكتب؛ مقر العمل',gender:'das',plural:'die Büros'},
'seltener':{lemma:'selten',type:'Adverb, Komparativ',meaning:'بشكل أقل تكرارًا؛ نادرًا أكثر'},
'automatisch':{lemma:'automatisch',type:'Adjektiv/Adverb',meaning:'تلقائي؛ آليًا'},
'größerer':{lemma:'groß',type:'Adjektiv, Komparativ flektiert',meaning:'أكبر'},
'bewerten':{lemma:'bewerten',type:'Verb',meaning:'يقيّم؛ يثمن',infinitive:'bewerten',praeteritum:'bewertete',perfekt:'hat bewertet',partizip:'bewertet'},
'halten':{lemma:'halten',type:'Verb',meaning:'يمسك؛ يحافظ؛ يواكب (Schritt halten)',infinitive:'halten',praeteritum:'hielt',perfekt:'hat gehalten',partizip:'gehalten'},
'gewinnt':{lemma:'gewinnen',type:'Verb, Präsens',meaning:'يكتسب؛ يزداد أهمية',infinitive:'gewinnen',praeteritum:'gewann',perfekt:'hat gewonnen',partizip:'gewonnen'},
'berufliche':{lemma:'beruflich',type:'Adjektiv, flektiert',meaning:'مهني؛ متعلق بالعمل'},
'darüber':{lemma:'darüber',type:'Pronominaladverb',meaning:'حول ذلك؛ بشأنه'},
'unterstützen':{lemma:'unterstützen',type:'Verb',meaning:'يدعم؛ يساند',infinitive:'unterstützen',praeteritum:'unterstützte',perfekt:'hat unterstützt',partizip:'unterstützt'},
'erreichen':{lemma:'erreichen',type:'Verb',meaning:'يصل إلى؛ يبلغ؛ يتمكن من الوصول إلى',infinitive:'erreichen',praeteritum:'erreichte',perfekt:'hat erreicht',partizip:'erreicht'},
'deren':{lemma:'dessen/deren',type:'Relativpronomen, Genitiv',meaning:'الذين/اللواتي؛ الخاص بهم/بهن'},
'bisherige':{lemma:'bisherig',type:'Adjektiv, flektiert',meaning:'السابق؛ حتى الآن'},
'Wert':{lemma:'der Wert',type:'Substantiv, maskulin',meaning:'القيمة؛ الأهمية',gender:'der',plural:'die Werte'},
'wichtig':{lemma:'wichtig',type:'Adjektiv',meaning:'مهم؛ ذو أهمية'},
'einsetzt':{lemma:'einsetzen',type:'Verb, Präsens',meaning:'يبدأ؛ يُستخدم؛ يتدخل',infinitive:'einsetzen',praeteritum:'setzte ein',perfekt:'hat eingesetzt',partizip:'eingesetzt'},
'Arbeitsplätze':{lemma:'der Arbeitsplatz',type:'Substantiv, maskulin (Plural)',meaning:'أماكن العمل؛ الوظائف',gender:'der',plural:'die Arbeitsplätze'},
'wegfallen':{lemma:'wegfallen',type:'Verb',meaning:'يُلغى؛ يختفي؛ يسقط',infinitive:'wegfallen',praeteritum:'fiel weg',perfekt:'ist weggefallen',partizip:'weggefallen'},
'technischem':{lemma:'technisch',type:'Adjektiv, flektiert',meaning:'تقني؛ تكنولوجي'},
'Wissen':{lemma:'das Wissen',type:'Substantiv, neutrum',meaning:'المعرفة؛ العلم',gender:'das'},
'ebenfalls':{lemma:'ebenfalls',type:'Adverb',meaning:'كذلك؛ أيضًا'},
'Weiteres':{lemma:'weiter',type:'Pronomen/Adjektiv, substantiviert',meaning:'المزيد؛ أمر آخر'},
'hängt':{lemma:'abhängen von',type:'Verb, Präsens',meaning:'يتوقف على؛ يعتمد على',infinitive:'abhängen',praeteritum:'hing ab',perfekt:'hat abgehangen',partizip:'abgehangen'},
'davon':{lemma:'davon',type:'Pronominaladverb',meaning:'عن ذلك؛ من ذلك؛ بذلك'},
'ab':{lemma:'ab',type:'Präposition/Verbpartikel',meaning:'من؛ ابتداءً من؛ جزء من الأفعال المنفصلة'},
'steigt':{lemma:'steigen',type:'Verb, Präsens',meaning:'يرتفع؛ يزداد',infinitive:'steigen',praeteritum:'stieg',perfekt:'ist gestiegen',partizip:'gestiegen'},
'verbessert':{lemma:'verbessern',type:'Verb/Partizip II',meaning:'يحسّن؛ يتحسن',infinitive:'verbessern',praeteritum:'verbesserte',perfekt:'hat verbessert',partizip:'verbessert'},
'Systeme':{lemma:'das System',type:'Substantiv, neutrum (Plural)',meaning:'الأنظمة؛ النظم',gender:'das',plural:'die Systeme'},
'Handlungsspielraum':{lemma:'der Handlungsspielraum',type:'Substantiv, maskulin',meaning:'هامش حرية التصرف؛ مساحة الاستقلالية',gender:'der'},
'Zukunft':{lemma:'die Zukunft',type:'Substantiv, feminin',meaning:'المستقبل',gender:'die'},
'technisches':{lemma:'technisch',type:'Adjektiv, flektiert',meaning:'تقني؛ تكنولوجي'},
'Freiheit':{lemma:'die Freiheit',type:'Substantiv, feminin',meaning:'الحرية',gender:'die'},
'Qualifizierung':{lemma:'die Qualifizierung',type:'Substantiv, feminin',meaning:'التأهيل؛ اكتساب الكفاءات',gender:'die'},
'gemeinsame':{lemma:'gemeinsam',type:'Adjektiv, flektiert',meaning:'مشترك؛ جماعي'},
'zusammendenken':{lemma:'zusammendenken',type:'Verb',meaning:'يربط بين فكرتين؛ يفكر فيهما معًا',infinitive:'zusammendenken',praeteritum:'dachte zusammen',perfekt:'hat zusammengedacht',partizip:'zusammengedacht'},
'Automatisierung':{lemma:'die Automatisierung',type:'Substantiv, feminin',meaning:'الأتمتة؛ التشغيل الآلي',gender:'die'},
'künstliche':{lemma:'künstlich',type:'Adjektiv, flektiert',meaning:'اصطناعي'},
'Intelligenz':{lemma:'die Intelligenz',type:'Substantiv, feminin',meaning:'الذكاء',gender:'die'},
'ortsunabhängige':{lemma:'ortsunabhängig',type:'Adjektiv, flektiert',meaning:'غير مرتبط بمكان محدد؛ من أي مكان'},
'Zusammenarbeit':{lemma:'die Zusammenarbeit',type:'Substantiv, feminin',meaning:'التعاون؛ العمل المشترك',gender:'die'},
'Arbeitswelt':{lemma:'die Arbeitswelt',type:'Substantiv, feminin',meaning:'عالم العمل؛ بيئة العمل',gender:'die'},
'tiefgreifend':{lemma:'tiefgreifend',type:'Adjektiv/Adverb',meaning:'جذري؛ عميق التأثير'},
'Chancen':{lemma:'die Chance',type:'Substantiv, feminin (Plural)',meaning:'الفرص؛ الإمكانيات',gender:'die',plural:'die Chancen'}
};


const articleFinal:Record<string,Entry>={
'technische':{lemma:'technisch',type:'Adjektiv, flektiert',meaning:'تقني؛ تكنولوجي'},
'Sprachkenntnissen':{lemma:'die Sprachkenntnis',type:'Substantiv, feminin (Dativ Plural)',meaning:'المهارات اللغوية؛ المعرفة باللغة',gender:'die',plural:'die Sprachkenntnisse'},
'zusätzliche':{lemma:'zusätzlich',type:'Adjektiv, flektiert',meaning:'إضافي؛ زائد'},
'vermeintlich':{lemma:'vermeintlich',type:'Adjektiv/Adverb',meaning:'مزعوم؛ مفترض ظاهريًا'},
'stattfinden':{lemma:'stattfinden',type:'Verb',meaning:'يحدث؛ يُقام؛ يجري',infinitive:'stattfinden',praeteritum:'fand statt',perfekt:'hat stattgefunden',partizip:'stattgefunden'},
'Medienkompetenz':{lemma:'die Medienkompetenz',type:'Substantiv, feminin',meaning:'الكفاءة الإعلامية؛ القدرة على التعامل النقدي مع وسائل الإعلام',gender:'die'},
'bleiben':{lemma:'bleiben',type:'Verb',meaning:'يبقى؛ يظل',infinitive:'bleiben',praeteritum:'blieb',perfekt:'ist geblieben',partizip:'geblieben'},
'wirtschaftliche':{lemma:'wirtschaftlich',type:'Adjektiv, flektiert',meaning:'اقتصادي؛ متعلق بالاقتصاد'},
'gesellschaftlicher':{lemma:'gesellschaftlich',type:'Adjektiv, flektiert',meaning:'مجتمعي؛ اجتماعي'},
'Bereichen':{lemma:'der Bereich',type:'Substantiv, maskulin (Dativ Plural)',meaning:'المجالات؛ القطاعات',gender:'der',plural:'die Bereiche'},
'privaten':{lemma:'privat',type:'Adjektiv, flektiert',meaning:'خاص؛ شخصي'},
'setzt':{lemma:'setzen',type:'Verb, Präsens',meaning:'يضع؛ يحدد؛ يفرض',infinitive:'setzen',praeteritum:'setzte',perfekt:'hat gesetzt',partizip:'gesetzt'},
'verbessern':{lemma:'verbessern',type:'Verb',meaning:'يحسّن؛ يطوّر',infinitive:'verbessern',praeteritum:'verbesserte',perfekt:'hat verbessert',partizip:'verbessert'},
'gute':{lemma:'gut',type:'Adjektiv, flektiert',meaning:'جيد؛ حسن'}
};

const functionWords:Record<string,Entry>={
'ob':{lemma:'ob',type:'Konjunktion',meaning:'ما إذا؛ هل (في السؤال غير المباشر)'},
'was':{lemma:'was',type:'Frage-/Relativpronomen',meaning:'ماذا؛ ما الذي'},
'früher':{lemma:'früh',type:'Adverb, Komparativ',meaning:'سابقًا؛ في وقت أبكر'},
'Wegen':{lemma:'wegen',type:'Präposition + Genitiv',meaning:'بسبب؛ نظرًا لـ'},
'lässt':{lemma:'lassen',type:'Verb, Präsens',meaning:'يترك؛ يسمح؛ يجعل (في تركيب lassen sich)',infinitive:'lassen',praeteritum:'ließ',perfekt:'hat gelassen',partizip:'gelassen'},
'sich':{lemma:'sich',type:'Reflexivpronomen',meaning:'نفسه؛ نفسها؛ أنفسهم (ضمير انعكاسي)'},
'weniger':{lemma:'wenig',type:'Adverb/Pronomen, Komparativ',meaning:'أقل؛ عدد أقل'},
'Diese':{lemma:'dieser',type:'Demonstrativpronomen/Artikel',meaning:'هذه؛ هذا؛ هؤلاء'},
'wird':{lemma:'werden',type:'Verb, Präsens',meaning:'يصبح؛ يتم (للمبني للمجهول)',infinitive:'werden',praeteritum:'wurde',perfekt:'ist geworden',partizip:'geworden'},
'als':{lemma:'als',type:'Konjunktion/Präposition',meaning:'باعتباره؛ من؛ عندما (حسب السياق)'},
'sie':{lemma:'sie',type:'Personalpronomen',meaning:'هي؛ هم؛ هن (حسب السياق)'},
'viele':{lemma:'viel',type:'Indefinitpronomen/Adjektiv',meaning:'كثير؛ العديد من'},
'wäre':{lemma:'sein',type:'Verb, Konjunktiv II',meaning:'سيكون؛ لكان',infinitive:'sein',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
'es':{lemma:'es',type:'Personalpronomen',meaning:'هو/هي لغير العاقل؛ ضمير شكلي'},
'Denn':{lemma:'denn',type:'Konjunktion',meaning:'لأن؛ إذ إن'},
'Wer':{lemma:'wer',type:'Indefinit-/Relativpronomen',meaning:'مَن؛ أي شخص'},
'keinen':{lemma:'kein',type:'Negativartikel, flektiert',meaning:'لا؛ ليس لديه أيّ'},
'über':{lemma:'über',type:'Wechselpräposition',meaning:'فوق؛ عبر؛ بشأن؛ أكثر من'},
'Aus':{lemma:'aus',type:'Präposition + Dativ',meaning:'من؛ خارج؛ بسبب'},
'einer':{lemma:'ein',type:'Indefinitartikel/Pronomen, feminin Dativ/Genitiv',meaning:'واحدة؛ من واحدة؛ أداة نكرة مؤنثة حسب الحالة'},
'kann':{lemma:'können',type:'Modalverb, Präsens',meaning:'يستطيع؛ يمكن',infinitive:'können',praeteritum:'konnte',perfekt:'hat gekonnt',partizip:'gekonnt'},
'wenn':{lemma:'wenn',type:'Konjunktion',meaning:'إذا؛ عندما'},
'nach':{lemma:'nach',type:'Präposition + Dativ',meaning:'بعد؛ إلى؛ وفقًا لـ'},
'dafür':{lemma:'dafür',type:'Pronominaladverb',meaning:'لذلك؛ في المقابل؛ من أجل ذلك'},
'welche':{lemma:'welcher',type:'Frage-/Relativpronomen',meaning:'أيّ؛ التي؛ الذين'},
'im':{lemma:'in dem',type:'Präposition + Artikel, Dativ',meaning:'في الـ'},
'ihr':{lemma:'ihr',type:'Possessivartikel/Personalpronomen',meaning:'لها؛ خاصتها؛ أنتم (حسب السياق)'},
'jedoch':{lemma:'jedoch',type:'Adverb/Konjunktion',meaning:'لكن؛ غير أن؛ مع ذلك'},
'eine':{lemma:'ein',type:'Indefinitartikel, feminin',meaning:'أداة نكرة للمؤنث؛ واحدة'},
'Gerade':{lemma:'gerade',type:'Adverb/Partikel',meaning:'بالذات؛ تحديدًا؛ للتو'},
'erst':{lemma:'erst',type:'Adverb/Partikel',meaning:'فقط؛ للتو؛ ليس قبل'},
'einem':{lemma:'ein',type:'Indefinitartikel, Dativ',meaning:'أداة نكرة في حالة Dativ'},
'vor':{lemma:'vor',type:'Wechselpräposition',meaning:'أمام؛ قبل؛ منذ'},
'dass':{lemma:'dass',type:'Konjunktion',meaning:'أنّ؛ بأنّ'},
'aus':{lemma:'aus',type:'Präposition + Dativ',meaning:'من؛ خارج؛ بسبب'},
'zur':{lemma:'zu der',type:'Präposition + Artikel, Dativ',meaning:'إلى الـ؛ من أجل الـ'},
'Eine':{lemma:'ein',type:'Indefinitartikel, feminin',meaning:'أداة نكرة للمؤنث؛ واحدة'},
'deshalb':{lemma:'deshalb',type:'Adverb',meaning:'لذلك؛ ولهذا السبب'},
'nur':{lemma:'nur',type:'Adverb/Partikel',meaning:'فقط؛ لا غير'},
'sondern':{lemma:'sondern',type:'Konjunktion',meaning:'بل؛ وإنما (بعد النفي)'},
'wer':{lemma:'wer',type:'Indefinit-/Relativpronomen',meaning:'مَن؛ أي شخص'},
'an':{lemma:'an',type:'Wechselpräposition',meaning:'على؛ عند؛ إلى؛ بشأن'},
'Damit':{lemma:'damit',type:'Konjunktion/Adverb',meaning:'لكي؛ بذلك؛ مع ذلك'},
'reicht':{lemma:'reichen',type:'Verb, Präsens',meaning:'يكفي؛ يمتد؛ يناول',infinitive:'reichen',praeteritum:'reichte',perfekt:'hat gereicht',partizip:'gereicht'},
'sollte':{lemma:'sollen',type:'Modalverb, Präteritum/Konjunktiv II',meaning:'ينبغي؛ كان من المفترض',infinitive:'sollen',praeteritum:'sollte',perfekt:'hat gesollt',partizip:'gesollt'},
'sein':{lemma:'sein',type:'Verb, Infinitiv',meaning:'يكون؛ يوجد',infinitive:'sein',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
'daher':{lemma:'daher',type:'Adverb',meaning:'لذلك؛ ومن هنا؛ من ذلك المكان'},
'keine':{lemma:'kein',type:'Negativartikel, feminin/Plural',meaning:'لا؛ ليس هناك أيّ'},
'durch':{lemma:'durch',type:'Präposition + Akkusativ',meaning:'من خلال؛ عبر؛ بسبب'},
'alle':{lemma:'alle',type:'Indefinitpronomen/Artikel',meaning:'كل؛ جميع'},
'längst':{lemma:'längst',type:'Adverb',meaning:'منذ وقت طويل؛ بالفعل منذ زمن'},
'unter':{lemma:'unter',type:'Wechselpräposition',meaning:'تحت؛ بين؛ ضمن'},
'dieser':{lemma:'dieser',type:'Demonstrativartikel/Pronomen',meaning:'هذا؛ هذه؛ هؤلاء'},
'sollten':{lemma:'sollen',type:'Modalverb, Präteritum/Konjunktiv II Plural',meaning:'ينبغي؛ كان من المفترض',infinitive:'sollen',praeteritum:'sollte',perfekt:'hat gesollt',partizip:'gesollt'},
'wo':{lemma:'wo',type:'Frage-/Relativadverb',meaning:'أين؛ حيث'},
'müssen':{lemma:'müssen',type:'Modalverb',meaning:'يجب؛ يتعين',infinitive:'müssen',praeteritum:'musste',perfekt:'hat gemusst',partizip:'gemusst'},
'wie':{lemma:'wie',type:'Frage-/Vergleichspartikel',meaning:'كيف؛ مثل؛ كما'},
'bei':{lemma:'bei',type:'Präposition + Dativ',meaning:'عند؛ لدى؛ في حالة'},
'wir':{lemma:'wir',type:'Personalpronomen',meaning:'نحن'},
'am':{lemma:'an dem',type:'Präposition + Artikel, Dativ',meaning:'على الـ؛ عند الـ'},
'mehr':{lemma:'viel',type:'Adverb/Pronomen, Komparativ',meaning:'أكثر؛ المزيد'},
'bloß':{lemma:'bloß',type:'Adverb/Adjektiv',meaning:'فقط؛ مجرد؛ محض'},
'Viele':{lemma:'viel',type:'Indefinitpronomen, substantiviert',meaning:'الكثيرون؛ أناس كثيرون'},
'ihrer':{lemma:'ihr',type:'Possessivartikel/Pronomen, Genitiv/Dativ',meaning:'لهم/لهن؛ الخاص بهم/بهن'},
'viel':{lemma:'viel',type:'Indefinitpronomen/Adverb',meaning:'كثير؛ الكثير'},
'machen':{lemma:'machen',type:'Verb',meaning:'يفعل؛ يصنع؛ يجعل',infinitive:'machen',praeteritum:'machte',perfekt:'hat gemacht',partizip:'gemacht'},
'Was':{lemma:'was',type:'Frage-/Relativpronomen',meaning:'ماذا؛ ما الذي'},
'ein':{lemma:'ein',type:'Indefinitartikel, maskulin/neutrum',meaning:'أداة نكرة للمذكر أو المحايد'},
'einen':{lemma:'ein',type:'Indefinitartikel, Akkusativ maskulin',meaning:'أداة نكرة للمذكر في Akkusativ'},
'Dadurch':{lemma:'dadurch',type:'Adverb',meaning:'وبذلك؛ نتيجة لذلك؛ من خلال ذلك'},
'ins':{lemma:'in das',type:'Präposition + Artikel, Akkusativ',meaning:'إلى الـ؛ داخل الـ'},
'während':{lemma:'während',type:'Präposition + Genitiv / Konjunktion',meaning:'أثناء؛ بينما'},
'so':{lemma:'so',type:'Adverb/Partikel',meaning:'هكذا؛ بهذا الشكل؛ إلى هذا الحد'},
'ihre':{lemma:'ihr',type:'Possessivartikel, feminin/Plural',meaning:'خاصتها؛ خاصتهم؛ الخاصة بهم'},
'dabei':{lemma:'dabei',type:'Adverb',meaning:'في ذلك؛ أثناء ذلك؛ في الوقت نفسه'},
'doch':{lemma:'doch',type:'Adverb/Partikel',meaning:'لكن؛ مع ذلك؛ بلى'},
'zudem':{lemma:'zudem',type:'Adverb',meaning:'علاوة على ذلك؛ بالإضافة إلى ذلك'},
'immer':{lemma:'immer',type:'Adverb',meaning:'دائمًا؛ باستمرار'},
'zum':{lemma:'zu dem',type:'Präposition + Artikel, Dativ',meaning:'إلى الـ؛ بالنسبة إلى'},
'ohne':{lemma:'ohne',type:'Präposition + Akkusativ',meaning:'بدون؛ من دون'},
'diese':{lemma:'dieser',type:'Demonstrativartikel/Pronomen',meaning:'هذه؛ هؤلاء؛ هذا'},
'geht':{lemma:'gehen',type:'Verb, Präsens',meaning:'يذهب؛ يسير؛ يتعلق الأمر بـ',infinitive:'gehen',praeteritum:'ging',perfekt:'ist gegangen',partizip:'gegangen'},
'bereits':{lemma:'bereits',type:'Adverb',meaning:'بالفعل؛ مسبقًا'},
'Solche':{lemma:'solch',type:'Demonstrativartikel/Pronomen',meaning:'مثل هذه؛ من هذا النوع'},
'Doch':{lemma:'doch',type:'Adverb/Konjunktion',meaning:'لكن؛ غير أن؛ بلى'},
'heute':{lemma:'heute',type:'Adverb',meaning:'اليوم؛ في الوقت الحاضر'},
'morgen':{lemma:'morgen',type:'Adverb',meaning:'غدًا؛ في اليوم التالي'},
'allem':{lemma:'all',type:'Indefinitpronomen, Dativ',meaning:'كل شيء؛ الجميع'},
'alles':{lemma:'all',type:'Indefinitpronomen',meaning:'كل شيء؛ الجميع'},
'kein':{lemma:'kein',type:'Negativartikel',meaning:'لا؛ ليس أيّ'},
'seinen':{lemma:'sein',type:'Possessivartikel, flektiert',meaning:'الخاص به؛ ملكه'},
'haben':{lemma:'haben',type:'Verb',meaning:'يمتلك؛ لديه؛ فعل مساعد',infinitive:'haben',praeteritum:'hatte',perfekt:'hat gehabt',partizip:'gehabt'},
'Sie':{lemma:'sie/Sie',type:'Personalpronomen, 3. Person Plural / Höflichkeitsform',meaning:'هم/هن؛ حضرتك/حضراتكم'},
'lassen':{lemma:'lassen',type:'Verb',meaning:'يترك؛ يسمح؛ يجعل',infinitive:'lassen',praeteritum:'ließ',perfekt:'hat gelassen',partizip:'gelassen'},
'Wenn':{lemma:'wenn',type:'Konjunktion',meaning:'إذا؛ عندما'},

};

const functionWordsFinal:Record<string,Entry>={
'Besonders':{lemma:'besonders',type:'Adverb',meaning:'بشكل خاص؛ على وجه الخصوص'},
'noch':{lemma:'noch',type:'Adverb/Partikel',meaning:'ما زال؛ لا يزال؛ إضافي؛ حتى الآن'},
'somit':{lemma:'somit',type:'Adverb',meaning:'وبالتالي؛ ومن ثمّ'},
'um':{lemma:'um',type:'Präposition + Akkusativ / Konjunktion',meaning:'حول؛ عند؛ لكي (حسب السياق)'},
'vom':{lemma:'von dem',type:'Präposition + Artikel, Dativ',meaning:'من الـ؛ عن الـ'}
};

const sitewideEntries: Record<string, Entry> = {
 'obwohl':{lemma:'obwohl',type:'Konjunktion',meaning:'على الرغم من أن؛ رغم أن'},
 'weil':{lemma:'weil',type:'Konjunktion',meaning:'لأن؛ بسبب أن'},
 'des':{lemma:'der / das',type:'bestimmter Artikel, Genitiv',meaning:'أداة تعريف للمذكر أو المحايد في Genitiv؛ يتحدد معناها حسب التركيب'},
 'daraus':{lemma:'daraus',type:'Pronominaladverb',meaning:'من ذلك؛ بناءً على ذلك؛ نتيجة لذلك'},
 'denen':{lemma:'der / die / das',type:'Relativpronomen, Dativ Plural',meaning:'الذين / اللواتي / التي؛ بحسب الاسم الذي يعود عليه الضمير'},
 'vielmehr':{lemma:'vielmehr',type:'Adverb',meaning:'بل بالأحرى؛ وإنما'},
 'hingegen':{lemma:'hingegen',type:'Adverb',meaning:'في المقابل؛ على النقيض'},
 'dennoch':{lemma:'dennoch',type:'Adverb',meaning:'ومع ذلك؛ رغم ذلك'},
 'allerdings':{lemma:'allerdings',type:'Adverb',meaning:'لكن؛ غير أن؛ بالفعل حسب السياق'},
 'zugleich':{lemma:'zugleich',type:'Adverb',meaning:'في الوقت نفسه؛ في آن واحد'},
 'bislang':{lemma:'bislang',type:'Adverb',meaning:'حتى الآن؛ إلى وقتنا هذا'},
 'zwangsläufig':{lemma:'zwangsläufig',type:'Adjektiv/Adverb',meaning:'حتمي؛ بالضرورة؛ بصورة لا مفر منها'},
 'langfristig':{lemma:'langfristig',type:'Adjektiv/Adverb',meaning:'طويل الأمد؛ على المدى الطويل'},
 'kurzfristig':{lemma:'kurzfristig',type:'Adjektiv/Adverb',meaning:'قصير الأمد؛ على المدى القصير'},
 'dauerhaft':{lemma:'dauerhaft',type:'Adjektiv/Adverb',meaning:'دائم؛ مستمر؛ على نحو طويل الأمد'},
 'unterschiedliche':{lemma:'unterschiedlich',type:'Adjektiv, flektiert',meaning:'مختلف؛ متنوع؛ متباين'},
 'verlässliche':{lemma:'verlässlich',type:'Adjektiv, flektiert',meaning:'موثوق؛ يمكن الاعتماد عليه'},
 'unabhängige':{lemma:'unabhängig',type:'Adjektiv, flektiert',meaning:'مستقل؛ غير تابع'},
 'kulturelle':{lemma:'kulturell',type:'Adjektiv, flektiert',meaning:'ثقافي؛ متعلق بالثقافة'},
 'ökologische':{lemma:'ökologisch',type:'Adjektiv, flektiert',meaning:'بيئي؛ متعلق بالبيئة'},
 'politische':{lemma:'politisch',type:'Adjektiv, flektiert',meaning:'سياسي؛ متعلق بالسياسة'},
 'finanzielle':{lemma:'finanziell',type:'Adjektiv, flektiert',meaning:'مالي؛ متعلق بالمال أو التمويل'},
 'regionale':{lemma:'regional',type:'Adjektiv, flektiert',meaning:'إقليمي؛ محلي'},
 'kommunale':{lemma:'kommunal',type:'Adjektiv, flektiert',meaning:'بلدي؛ تابع للبلدية'},
 'strukturelle':{lemma:'strukturell',type:'Adjektiv, flektiert',meaning:'بنيوي؛ متعلق بالبنية أو الهيكل'},
 'altersgerechte':{lemma:'altersgerecht',type:'Adjektiv, flektiert',meaning:'ملائم للعمر؛ مناسب للمرحلة العمرية'},
 'niedrigschwellige':{lemma:'niedrigschwellig',type:'Adjektiv, flektiert',meaning:'سهل الوصول؛ لا يتطلب شروطًا أو عوائق كبيرة'},
 'ethische':{lemma:'ethisch',type:'Adjektiv, flektiert',meaning:'أخلاقي؛ متعلق بالأخلاق'},
 'fehlende':{lemma:'fehlend',type:'Adjektiv / Partizip I',meaning:'مفقود؛ غير متوفر؛ غائب'},
 'betroffene':{lemma:'betroffen',type:'Adjektiv / substantiviertes Adjektiv',meaning:'متأثر؛ معنيّ بالأمر؛ الشخص أو الفئة المتضررة'},
 'faire':{lemma:'fair',type:'Adjektiv, flektiert',meaning:'عادل؛ منصف؛ نزيه'},
 'lokale':{lemma:'lokal',type:'Adjektiv, flektiert',meaning:'محلي؛ خاص بالمكان'},
 'private':{lemma:'privat',type:'Adjektiv, flektiert',meaning:'خاص؛ شخصي؛ غير عام'},
 'offene':{lemma:'offen',type:'Adjektiv, flektiert',meaning:'مفتوح؛ منفتح؛ غير محسوم حسب السياق'},
 'gezielte':{lemma:'gezielt',type:'Adjektiv / Partizip II',meaning:'موجّه؛ متعمّد؛ محدد الهدف'},
 'sichere':{lemma:'sicher',type:'Adjektiv, flektiert',meaning:'آمن؛ مضمون؛ مؤكّد حسب السياق'},
 'ungleiche':{lemma:'ungleich',type:'Adjektiv, flektiert',meaning:'غير متساوٍ؛ متفاوت'},
 'professionelle':{lemma:'professionell',type:'Adjektiv, flektiert',meaning:'مهني؛ احترافي'},
 'psychische':{lemma:'psychisch',type:'Adjektiv, flektiert',meaning:'نفسي؛ متعلق بالحالة النفسية'},
 'zentrale':{lemma:'zentral',type:'Adjektiv, flektiert',meaning:'محوري؛ أساسي؛ مركزي'},
 'tatsächliche':{lemma:'tatsächlich',type:'Adjektiv, flektiert',meaning:'فعلي؛ حقيقي؛ واقعي'},
 'ausreichende':{lemma:'ausreichend',type:'Adjektiv, flektiert',meaning:'كافٍ؛ وافٍ'},
 'problematisch':{lemma:'problematisch',type:'Adjektiv',meaning:'إشكالي؛ يثير مشكلات'},
 'realistisch':{lemma:'realistisch',type:'Adjektiv',meaning:'واقعي؛ قابل للتحقق'},
 'maßgeblich':{lemma:'maßgeblich',type:'Adjektiv/Adverb',meaning:'جوهري؛ حاسم؛ بدرجة كبيرة'},
 'sozial':{lemma:'sozial',type:'Adjektiv',meaning:'اجتماعي؛ متعلق بالمجتمع'},
 'besser':{lemma:'gut',type:'Adjektiv, Komparativ',meaning:'أفضل؛ بصورة أحسن'},
 'später':{lemma:'spät',type:'Adverb/Adjektiv, Komparativ',meaning:'لاحقًا؛ في وقت متأخر'},
 'schwer':{lemma:'schwer',type:'Adjektiv/Adverb',meaning:'صعب؛ ثقيل؛ بدرجة كبيرة حسب السياق'},
 'wenig':{lemma:'wenig',type:'Indefinitpronomen/Adverb',meaning:'قليل؛ قليلًا'},
 'jede':{lemma:'jeder',type:'Indefinitpronomen, flektiert',meaning:'كل؛ كل واحدة/واحد حسب الاسم'},
 'Vertrauen':{lemma:'das Vertrauen',type:'Substantiv, neutrum',meaning:'الثقة؛ الاطمئنان',gender:'das',plural:'kein üblicher Plural'},
 'verantwortung':{lemma:'die Verantwortung',type:'Substantiv, feminin',meaning:'المسؤولية؛ تحمّل تبعات الأفعال والقرارات',gender:'die',plural:'die Verantwortungen (selten; meist Singular)'},
 'zugang':{lemma:'der Zugang',type:'Substantiv, maskulin',meaning:'الوصول؛ إمكانية الدخول أو الاستفادة من خدمة',gender:'der',plural:'die Zugänge'},
 'infrastruktur':{lemma:'die Infrastruktur',type:'Substantiv, feminin',meaning:'البنية التحتية؛ المرافق والأنظمة الأساسية',gender:'die',plural:'die Infrastrukturen'},
 'mobilität':{lemma:'die Mobilität',type:'Substantiv, feminin',meaning:'التنقل؛ القدرة على الحركة والانتقال',gender:'die',plural:'Mobilitäten (selten; meist Singular)'},
 'gesundheit':{lemma:'die Gesundheit',type:'Substantiv, feminin',meaning:'الصحة؛ الحالة الصحية',gender:'die',plural:'kein üblicher Plural'},
 'zugehörigkeit':{lemma:'die Zugehörigkeit',type:'Substantiv, feminin',meaning:'الانتماء؛ الشعور بالانتساب إلى جماعة أو مجتمع',gender:'die',plural:'die Zugehörigkeiten'},
 'beteiligung':{lemma:'die Beteiligung',type:'Substantiv, feminin',meaning:'المشاركة؛ الإسهام؛ المساهمة',gender:'die',plural:'die Beteiligungen'},
 'förderung':{lemma:'die Förderung',type:'Substantiv, feminin',meaning:'الدعم؛ التشجيع؛ التمويل أو الرعاية',gender:'die',plural:'die Förderungen'},
 'orientierung':{lemma:'die Orientierung',type:'Substantiv, feminin',meaning:'التوجيه؛ الاستدلال؛ تحديد الاتجاه',gender:'die',plural:'die Orientierungen'},
 'anerkennung':{lemma:'die Anerkennung',type:'Substantiv, feminin',meaning:'الاعتراف؛ التقدير؛ الإقرار',gender:'die',plural:'die Anerkennungen'},
 'beschäftigung':{lemma:'die Beschäftigung',type:'Substantiv, feminin',meaning:'العمل؛ التوظيف؛ الانشغال بنشاط',gender:'die',plural:'die Beschäftigungen'},
 'identität':{lemma:'die Identität',type:'Substantiv, feminin',meaning:'الهوية؛ ما يميز الشخص أو الجماعة',gender:'die',plural:'die Identitäten'},
 'sichtbarkeit':{lemma:'die Sichtbarkeit',type:'Substantiv, feminin',meaning:'الظهور؛ إمكانية الرؤية أو الحضور في المجال العام',gender:'die',plural:'die Sichtbarkeiten (selten)'},
 'schutz':{lemma:'der Schutz',type:'Substantiv, maskulin',meaning:'الحماية؛ الوقاية',gender:'der',plural:'kein üblicher Plural'},
 'institutionen':{lemma:'die Institution',type:'Substantiv, feminin (Plural)',meaning:'المؤسسات؛ الهيئات الرسمية أو الاجتماعية',gender:'die',plural:'die Institutionen'},
 'Kosten':{lemma:'die Kosten',type:'Substantiv, feminin, Plural',meaning:'التكاليف؛ المصروفات؛ النفقات',gender:'die',plural:'nur Plural'},
 'belastungen':{lemma:'die Belastung',type:'Substantiv, feminin (Plural)',meaning:'الأعباء؛ الضغوط؛ التكاليف التي يتحملها شخص أو جهة',gender:'die',plural:'die Belastungen'},
 'perspektiven':{lemma:'die Perspektive',type:'Substantiv, feminin (Plural)',meaning:'وجهات النظر؛ الآفاق المستقبلية',gender:'die',plural:'die Perspektiven'},
 'verfahren':{lemma:'das Verfahren',type:'Substantiv, neutrum',meaning:'إجراء؛ عملية أو أسلوب رسمي',gender:'das',plural:'die Verfahren'},
 'beziehungen':{lemma:'die Beziehung',type:'Substantiv, feminin (Plural)',meaning:'العلاقات؛ الروابط',gender:'die',plural:'die Beziehungen'},
 'kinder':{lemma:'das Kind',type:'Substantiv, neutrum (Plural)',meaning:'الأطفال؛ الصغار',gender:'das',plural:'die Kinder'},
 'kultur':{lemma:'die Kultur',type:'Substantiv, feminin',meaning:'الثقافة؛ الفنون والعادات والقيم',gender:'die',plural:'die Kulturen'},
 'haushalte':{lemma:'der Haushalt',type:'Substantiv, maskulin (Plural)',meaning:'الأسر المعيشية؛ ميزانيات المنازل',gender:'der',plural:'die Haushalte'},
 'person':{lemma:'die Person',type:'Substantiv, feminin',meaning:'شخص؛ فرد',gender:'die',plural:'die Personen'},
 'standards':{lemma:'der Standard',type:'Substantiv, maskulin (Plural)',meaning:'المعايير؛ المستويات القياسية',gender:'der',plural:'die Standards'},
 'anforderungen':{lemma:'die Anforderung',type:'Substantiv, feminin (Plural)',meaning:'المتطلبات؛ الشروط المطلوبة',gender:'die',plural:'die Anforderungen'},
 'transparenz':{lemma:'die Transparenz',type:'Substantiv, feminin',meaning:'الشفافية؛ الوضوح في الإجراءات والمعلومات',gender:'die',plural:'kein üblicher Plural'},
 'wohnraum':{lemma:'der Wohnraum',type:'Substantiv, maskulin',meaning:'المساكن؛ المساحة السكنية المتاحة',gender:'der',plural:'die Wohnräume'},
 'finanzierung':{lemma:'die Finanzierung',type:'Substantiv, feminin',meaning:'التمويل؛ تدبير الأموال اللازمة',gender:'die',plural:'die Finanzierungen'},
 'investitionen':{lemma:'die Investition',type:'Substantiv, feminin (Plural)',meaning:'الاستثمارات؛ الأموال التي تُوظف لتحقيق عائد أو هدف',gender:'die',plural:'die Investitionen'},
 'werbung':{lemma:'die Werbung',type:'Substantiv, feminin',meaning:'الإعلان؛ الترويج التجاري',gender:'die',plural:'die Werbungen (selten; meist Singular)'},
 'gestaltung':{lemma:'die Gestaltung',type:'Substantiv, feminin',meaning:'التصميم؛ التشكيل؛ طريقة التنظيم',gender:'die',plural:'die Gestaltungen'},
 'überlastung':{lemma:'die Überlastung',type:'Substantiv, feminin',meaning:'الإرهاق؛ الحمل الزائد؛ الضغط المفرط',gender:'die',plural:'die Überlastungen'},
 'forschung':{lemma:'die Forschung',type:'Substantiv, feminin',meaning:'البحث العلمي؛ الدراسات والأنشطة البحثية',gender:'die',plural:'Forschungen (selten; meist Singular)'},
 'prüfung':{lemma:'die Prüfung',type:'Substantiv, feminin',meaning:'الاختبار؛ الفحص؛ التقييم',gender:'die',plural:'die Prüfungen'},
 'verteilung':{lemma:'die Verteilung',type:'Substantiv, feminin',meaning:'التوزيع؛ تقسيم الموارد أو الأعباء',gender:'die',plural:'die Verteilungen'},
 'absicherung':{lemma:'die Absicherung',type:'Substantiv, feminin',meaning:'التأمين؛ توفير الحماية أو الضمان',gender:'die',plural:'die Absicherungen'},
 'begleitung':{lemma:'die Begleitung',type:'Substantiv, feminin',meaning:'المرافقة؛ الدعم والمتابعة',gender:'die',plural:'die Begleitungen'},
 'sicherung':{lemma:'die Sicherung',type:'Substantiv, feminin',meaning:'التأمين؛ الحماية؛ وسيلة الأمان',gender:'die',plural:'die Sicherungen'},
 'voraussetzung':{lemma:'die Voraussetzung',type:'Substantiv, feminin',meaning:'شرط مسبق؛ متطلب أساسي',gender:'die',plural:'die Voraussetzungen'},
 'wertschöpfung':{lemma:'die Wertschöpfung',type:'Substantiv, feminin',meaning:'خلق القيمة الاقتصادية؛ القيمة المضافة',gender:'die',plural:'Wertschöpfungen (selten; meist Singular)'},
 'produktion':{lemma:'die Produktion',type:'Substantiv, feminin',meaning:'الإنتاج؛ عملية تصنيع السلع أو تقديم الخدمات',gender:'die',plural:'die Produktionen'},
 'integration':{lemma:'die Integration',type:'Substantiv, feminin',meaning:'الاندماج؛ الإدماج داخل المجتمع أو النظام',gender:'die',plural:'die Integrationen'},
 'konzentration':{lemma:'die Konzentration',type:'Substantiv, feminin',meaning:'التركيز؛ تجميع الانتباه أو الموارد',gender:'die',plural:'die Konzentrationen'},
 'prävention':{lemma:'die Prävention',type:'Substantiv, feminin',meaning:'الوقاية؛ الإجراءات الاستباقية لمنع الضرر أو المرض',gender:'die',plural:'Präventionen (selten; meist Singular)'},
 'beeinflussen':{lemma:'beeinflussen',type:'Verb, Infinitiv',meaning:'يؤثر في؛ يغيّر اتجاه أو سلوك شيء',infinitive:'beeinflussen',praeteritum:'beeinflusste',perfekt:'hat beeinflusst',partizip:'beeinflusst'},
 'verstärken':{lemma:'verstärken',type:'Verb, Infinitiv',meaning:'يعزّز؛ يزيد القوة أو الشدة',infinitive:'verstärken',praeteritum:'verstärkte',perfekt:'hat verstärkt',partizip:'verstärkt'},
 'stärken':{lemma:'stärken',type:'Verb, Infinitiv',meaning:'يقوّي؛ يعزّز',infinitive:'stärken',praeteritum:'stärkte',perfekt:'hat gestärkt',partizip:'gestärkt'},
 'schaffen':{lemma:'schaffen',type:'Verb, Infinitiv',meaning:'ينشئ؛ يخلق؛ ينجز أو يتمكن من شيء حسب السياق',infinitive:'schaffen',praeteritum:'schuf / schaffte',perfekt:'hat geschaffen / hat geschafft',partizip:'geschaffen / geschafft'},
 'beeinträchtigen':{lemma:'beeinträchtigen',type:'Verb, Infinitiv',meaning:'يضرّ بـ؛ يؤثر سلبًا في؛ يعيق',infinitive:'beeinträchtigen',praeteritum:'beeinträchtigte',perfekt:'hat beeinträchtigt',partizip:'beeinträchtigt'},
 'ersetzen':{lemma:'ersetzen',type:'Verb, Infinitiv',meaning:'يستبدل؛ يحلّ محل شيء آخر',infinitive:'ersetzen',praeteritum:'ersetzte',perfekt:'hat ersetzt',partizip:'ersetzt'},
 'eröffnen':{lemma:'eröffnen',type:'Verb, Infinitiv',meaning:'يفتتح؛ يتيح فرصة أو احتمالًا جديدًا',infinitive:'eröffnen',praeteritum:'eröffnete',perfekt:'hat eröffnet',partizip:'eröffnet'},
 'erzeugen':{lemma:'erzeugen',type:'Verb, Infinitiv',meaning:'ينتج؛ يولّد؛ يسبب',infinitive:'erzeugen',praeteritum:'erzeugte',perfekt:'hat erzeugt',partizip:'erzeugt'},
 'erfüllen':{lemma:'erfüllen',type:'Verb, Infinitiv',meaning:'يحقق؛ يفي بـ؛ يلبّي شرطًا أو توقعًا',infinitive:'erfüllen',praeteritum:'erfüllte',perfekt:'hat erfüllt',partizip:'erfüllt'},
 'verlangen':{lemma:'verlangen',type:'Verb, Infinitiv',meaning:'يطلب؛ يتطلب؛ يشترط',infinitive:'verlangen',praeteritum:'verlangte',perfekt:'hat verlangt',partizip:'verlangt'},
 'verfügen':{lemma:'verfügen über',type:'Verb, Infinitiv',meaning:'يمتلك؛ لديه تحت تصرفه؛ يتوفر له',infinitive:'verfügen',praeteritum:'verfügte',perfekt:'hat verfügt',partizip:'verfügt'},
 'berücksichtigen':{lemma:'berücksichtigen',type:'Verb, Infinitiv',meaning:'يراعي؛ يأخذ في الحسبان',infinitive:'berücksichtigen',praeteritum:'berücksichtigte',perfekt:'hat berücksichtigt',partizip:'berücksichtigt'},
 'betreffen':{lemma:'betreffen',type:'Verb, Infinitiv',meaning:'يتعلق بـ؛ يخصّ؛ يؤثر في',infinitive:'betreffen',praeteritum:'betraf',perfekt:'hat betroffen',partizip:'betroffen'},
 'verbinden':{lemma:'verbinden',type:'Verb, Infinitiv',meaning:'يربط؛ يصل؛ يجمع بين',infinitive:'verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'},
 'verwechseln':{lemma:'verwechseln',type:'Verb, Infinitiv',meaning:'يخلط بين شيئين؛ يظن أحدهما الآخر',infinitive:'verwechseln',praeteritum:'verwechselte',perfekt:'hat verwechselt',partizip:'verwechselt'},
 'bewältigen':{lemma:'bewältigen',type:'Verb, Infinitiv',meaning:'يتغلب على؛ يتعامل بنجاح مع مهمة أو أزمة',infinitive:'bewältigen',praeteritum:'bewältigte',perfekt:'hat bewältigt',partizip:'bewältigt'},
 'erschließen':{lemma:'erschließen',type:'Verb, Infinitiv',meaning:'يفتح مجالًا أو إمكانية؛ يستنتج أو يستكشف',infinitive:'erschließen',praeteritum:'erschloss',perfekt:'hat erschlossen',partizip:'erschlossen'},
 'sichern':{lemma:'sichern',type:'Verb, Infinitiv',meaning:'يؤمّن؛ يضمن؛ يحمي',infinitive:'sichern',praeteritum:'sicherte',perfekt:'hat gesichert',partizip:'gesichert'}
};


Object.assign(sitewideEntries, {
  'erhält': {lemma:'erhalten',type:'Verb, 3. Person Singular Präsens',meaning:'يتلقى؛ يستلم؛ يحصل على؛ يحافظ على حسب السياق',infinitive:'erhalten',praesens:'er/sie/es erhält',praesensConjugation:'ich erhalte · du erhältst · er/sie/es erhält · wir erhalten · ihr erhaltet · sie/Sie erhalten',praeteritum:'erhielt',perfekt:'hat erhalten',partizip:'erhalten'},
  'erhältst': {lemma:'erhalten',type:'Verb, 2. Person Singular Präsens',meaning:'تتلقى؛ تستلم؛ تحصل على',infinitive:'erhalten',praesens:'du erhältst',praesensConjugation:'ich erhalte · du erhältst · er/sie/es erhält · wir erhalten · ihr erhaltet · sie/Sie erhalten',praeteritum:'erhielt',perfekt:'hat erhalten',partizip:'erhalten'},
  'betroffen': {lemma:'betreffen',type:'Partizip II / Adjektiv',meaning:'متأثر؛ معنيّ بالأمر؛ متضرر حسب السياق',infinitive:'betreffen',praesens:'er/sie/es betrifft',praesensConjugation:'ich betreffe · du betriffst · er/sie/es betrifft · wir betreffen · ihr betrefft · sie/Sie betreffen',praeteritum:'betraf',perfekt:'hat betroffen',partizip:'betroffen'},
  'berücksichtigt': {lemma:'berücksichtigen',type:'Verb, Präsens / Partizip II',meaning:'يراعي؛ يأخذ في الحسبان',infinitive:'berücksichtigen',praesens:'er/sie/es berücksichtigt',praesensConjugation:'ich berücksichtige · du berücksichtigst · er/sie/es berücksichtigt · wir berücksichtigen · ihr berücksichtigt · sie/Sie berücksichtigen',praeteritum:'berücksichtigte',perfekt:'hat berücksichtigt',partizip:'berücksichtigt'},
  'verlangt': {lemma:'verlangen',type:'Verb, Präsens / Partizip II',meaning:'يطلب؛ يتطلب؛ يشترط',infinitive:'verlangen',praesens:'er/sie/es verlangt',praesensConjugation:'ich verlange · du verlangst · er/sie/es verlangt · wir verlangen · ihr verlangt · sie/Sie verlangen',praeteritum:'verlangte',perfekt:'hat verlangt',partizip:'verlangt'},
  'verfügt': {lemma:'verfügen über',type:'Verb, 3. Person Singular Präsens',meaning:'يمتلك؛ لديه تحت تصرفه؛ يتوفر له',infinitive:'verfügen',praesens:'er/sie/es verfügt',praesensConjugation:'ich verfüge · du verfügst · er/sie/es verfügt · wir verfügen · ihr verfügt · sie/Sie verfügen',praeteritum:'verfügte',perfekt:'hat verfügt',partizip:'verfügt'},
  'verbindet': {lemma:'verbinden',type:'Verb, 3. Person Singular Präsens',meaning:'يربط؛ يصل؛ يجمع بين',infinitive:'verbinden',praesens:'er/sie/es verbindet',praesensConjugation:'ich verbinde · du verbindest · er/sie/es verbindet · wir verbinden · ihr verbindet · sie/Sie verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'},
  'schafft': {lemma:'schaffen',type:'Verb, 3. Person Singular Präsens',meaning:'ينشئ؛ يخلق؛ ينجز؛ يتمكن من شيء حسب السياق',infinitive:'schaffen',praesens:'er/sie/es schafft',praesensConjugation:'ich schaffe · du schaffst · er/sie/es schafft · wir schaffen · ihr schafft · sie/Sie schaffen',praeteritum:'schuf / schaffte',perfekt:'hat geschaffen / hat geschafft',partizip:'geschaffen / geschafft'},
  'trägt': {lemma:'tragen',type:'Verb, 3. Person Singular Präsens',meaning:'يحمل؛ يرتدي؛ يتحمل؛ يساهم في حسب السياق',infinitive:'tragen',praesens:'er/sie/es trägt',praesensConjugation:'ich trage · du trägst · er/sie/es trägt · wir tragen · ihr tragt · sie/Sie tragen',praeteritum:'trug',perfekt:'hat getragen',partizip:'getragen'},
  'wächst': {lemma:'wachsen',type:'Verb, 3. Person Singular Präsens',meaning:'ينمو؛ يزداد؛ يتسع',infinitive:'wachsen',praesens:'er/sie/es wächst',praesensConjugation:'ich wachse · du wächst · er/sie/es wächst · wir wachsen · ihr wachst · sie/Sie wachsen',praeteritum:'wuchs',perfekt:'ist gewachsen',partizip:'gewachsen'},
  'gilt': {lemma:'gelten',type:'Verb, 3. Person Singular Präsens',meaning:'يسري؛ يُعدّ؛ ينطبق؛ يكون صالحًا',infinitive:'gelten',praesens:'er/sie/es gilt',praesensConjugation:'ich gelte · du giltst · er/sie/es gilt · wir gelten · ihr geltet · sie/Sie gelten',praeteritum:'galt',perfekt:'hat gegolten',partizip:'gegolten'},
  'findet': {lemma:'finden',type:'Verb, 3. Person Singular Präsens',meaning:'يجد؛ يعثر على؛ يرى أو يعتبر حسب السياق',infinitive:'finden',praesens:'er/sie/es findet',praesensConjugation:'ich finde · du findest · er/sie/es findet · wir finden · ihr findet · sie/Sie finden',praeteritum:'fand',perfekt:'hat gefunden',partizip:'gefunden'},
  'stellt': {lemma:'stellen',type:'Verb, 3. Person Singular Präsens',meaning:'يضع؛ يطرح؛ يشكّل حسب السياق',infinitive:'stellen',praesens:'er/sie/es stellt',praesensConjugation:'ich stelle · du stellst · er/sie/es stellt · wir stellen · ihr stellt · sie/Sie stellen',praeteritum:'stellte',perfekt:'hat gestellt',partizip:'gestellt'},
  'beteiligt': {lemma:'sich beteiligen',type:'Partizip II / Adjektiv',meaning:'يشارك؛ يُشرك؛ مشارك حسب التركيب',infinitive:'beteiligen',praesens:'er/sie/es beteiligt sich',praesensConjugation:'ich beteilige mich · du beteiligst dich · er/sie/es beteiligt sich · wir beteiligen uns · ihr beteiligt euch · sie/Sie beteiligen sich',praeteritum:'beteiligte sich',perfekt:'hat sich beteiligt',partizip:'beteiligt'},
  'dargestellt': {lemma:'darstellen',type:'Partizip II',meaning:'يعرض؛ يصوّر؛ يوضح؛ يمثّل',infinitive:'darstellen',praesens:'er/sie/es stellt dar',praesensConjugation:'ich stelle dar · du stellst dar · er/sie/es stellt dar · wir stellen dar · ihr stellt dar · sie/Sie stellen dar',praeteritum:'stellte dar',perfekt:'hat dargestellt',partizip:'dargestellt'}
});

const irregularVerbForms: Record<string, string> = {
 'erhält':'erhalten','erhielt':'erhalten','erhielten':'erhalten','behält':'behalten','behielt':'behalten',
 'enthält':'enthalten','enthielt':'enthalten','verhält':'verhalten','verhielt':'verhalten',
 'fällt':'fallen','fiel':'fallen','fielen':'fallen','hält':'halten','hielt':'halten','läuft':'laufen','lief':'laufen',
 'schläft':'schlafen','schlief':'schlafen','trägt':'tragen','trug':'tragen','spricht':'sprechen','sprach':'sprechen',
 'nimmt':'nehmen','nahm':'nehmen','gibt':'geben','gab':'geben','sieht':'sehen','sah':'sehen','liest':'lesen','las':'lesen',
 'isst':'essen','aß':'essen','weiß':'wissen','wusste':'wissen','kann':'können','konnte':'können','muss':'müssen',
 'musste':'müssen','darf':'dürfen','durfte':'dürfen','will':'wollen','wollte':'wollen','ist':'sein','war':'sein',
 'sind':'sein','hat':'haben','hatte':'haben','wird':'werden','wurde':'werden','betrifft':'betreffen',
 'berücksichtigt':'berücksichtigen','verlangt':'verlangen','verfügt':'verfügen','verbindet':'verbinden','schafft':'schaffen',
 'wächst':'wachsen','gilt':'gelten','findet':'finden','stellt':'stellen','eröffnet':'eröffnen','erzeugt':'erzeugen',
 'erfüllt':'erfüllen','beteiligt':'beteiligen','beeinträchtigt':'beeinträchtigen','verwechselt':'verwechseln',
 'reduziert':'reduzieren','organisiert':'organisieren','bewertet':'bewerten','erreicht':'erreichen','bedeutet':'bedeuten',
 'beeinflusst':'beeinflussen','erweitert':'erweitern','berührt':'berühren','verändert':'verändern','geprägt':'prägen',
 'getroffen':'treffen','gehalten':'halten','geschaffen':'schaffen','betroffen':'betreffen','gearbeitet':'arbeiten','gemacht':'machen','gezeigt':'zeigen','gekommen':'kommen','verbunden':'verbinden','geworden':'werden','ausgebaut':'ausbauen','ausgeprägt':'ausprägen','belohnt':'belohnen','erschöpft':'erschöpfen','gespeichert':'speichern','verstanden':'verstehen','verteilt':'verteilen','verletzt':'verletzen','gebunden':'binden','begründet':'begründen','ausgegeben':'ausgeben','übertragen':'übertragen','entstanden':'entstehen','abgestimmt':'abstimmen','ausgetauscht':'austauschen','bereitgestellt':'bereitstellen','ausgewertet':'auswerten','eingetreten':'eintreten','gewonnen':'gewinnen','eingesetzt':'einsetzen','übernommen':'übernehmen','eingeordnet':'einordnen','verschwunden':'verschwinden','erlebt':'erleben','vermittelt':'vermitteln','verarbeitet':'verarbeiten','erhöht':'erhöhen','ausgelöst':'auslösen','aufbewahrt':'aufbewahren','geteilt':'teilen','erhoben':'erheben','verloren':'verlieren','gesprochen':'sprechen','gesehen':'sehen'
};
type VerbParadigm = { praesens?: string; conjugation?: string; praeteritum?: string; perfekt?: string; partizip?: string };
const verbParadigms: Record<string, VerbParadigm> = {
 erhalten:{praesens:'er/sie/es erhält',conjugation:'ich erhalte · du erhältst · er/sie/es erhält · wir erhalten · ihr erhaltet · sie/Sie erhalten',praeteritum:'erhielt',perfekt:'hat erhalten',partizip:'erhalten'},
 betreffen:{praesens:'er/sie/es betrifft',conjugation:'ich betreffe · du betriffst · er/sie/es betrifft · wir betreffen · ihr betrefft · sie/Sie betreffen',praeteritum:'betraf',perfekt:'hat betroffen',partizip:'betroffen'},
 berücksichtigen:{praesens:'er/sie/es berücksichtigt',conjugation:'ich berücksichtige · du berücksichtigst · er/sie/es berücksichtigt · wir berücksichtigen · ihr berücksichtigt · sie/Sie berücksichtigen',praeteritum:'berücksichtigte',perfekt:'hat berücksichtigt',partizip:'berücksichtigt'},
 verlangen:{praesens:'er/sie/es verlangt',conjugation:'ich verlange · du verlangst · er/sie/es verlangt · wir verlangen · ihr verlangt · sie/Sie verlangen',praeteritum:'verlangte',perfekt:'hat verlangt',partizip:'verlangt'},
 verfügen:{praesens:'er/sie/es verfügt',conjugation:'ich verfüge · du verfügst · er/sie/es verfügt · wir verfügen · ihr verfügt · sie/Sie verfügen',praeteritum:'verfügte',perfekt:'hat verfügt',partizip:'verfügt'},
 verbinden:{praesens:'er/sie/es verbindet',conjugation:'ich verbinde · du verbindest · er/sie/es verbindet · wir verbinden · ihr verbindet · sie/Sie verbinden',praeteritum:'verband',perfekt:'hat verbunden',partizip:'verbunden'},
 schaffen:{praesens:'er/sie/es schafft',conjugation:'ich schaffe · du schaffst · er/sie/es schafft · wir schaffen · ihr schafft · sie/Sie schaffen',praeteritum:'schuf / schaffte',perfekt:'hat geschaffen / hat geschafft',partizip:'geschaffen / geschafft'},
 tragen:{praesens:'er/sie/es trägt',conjugation:'ich trage · du trägst · er/sie/es trägt · wir tragen · ihr tragt · sie/Sie tragen',praeteritum:'trug',perfekt:'hat getragen',partizip:'getragen'},
 wachsen:{praesens:'er/sie/es wächst',conjugation:'ich wachse · du wächst · er/sie/es wächst · wir wachsen · ihr wachst · sie/Sie wachsen',praeteritum:'wuchs',perfekt:'ist gewachsen',partizip:'gewachsen'},
 gelten:{praesens:'er/sie/es gilt',conjugation:'ich gelte · du giltst · er/sie/es gilt · wir gelten · ihr geltet · sie/Sie gelten',praeteritum:'galt',perfekt:'hat gegolten',partizip:'gegolten'},
 finden:{praesens:'er/sie/es findet',conjugation:'ich finde · du findest · er/sie/es findet · wir finden · ihr findet · sie/Sie finden',praeteritum:'fand',perfekt:'hat gefunden',partizip:'gefunden'},
 stellen:{praesens:'er/sie/es stellt',conjugation:'ich stelle · du stellst · er/sie/es stellt · wir stellen · ihr stellt · sie/Sie stellen',praeteritum:'stellte',perfekt:'hat gestellt',partizip:'gestellt'},
 eröffnen:{praesens:'er/sie/es eröffnet',conjugation:'ich eröffne · du eröffnest · er/sie/es eröffnet · wir eröffnen · ihr eröffnet · sie/Sie eröffnen',praeteritum:'eröffnete',perfekt:'hat eröffnet',partizip:'eröffnet'},
 erzeugen:{praesens:'er/sie/es erzeugt',conjugation:'ich erzeuge · du erzeugst · er/sie/es erzeugt · wir erzeugen · ihr erzeugt · sie/Sie erzeugen',praeteritum:'erzeugte',perfekt:'hat erzeugt',partizip:'erzeugt'},
 erfüllen:{praesens:'er/sie/es erfüllt',conjugation:'ich erfülle · du erfüllst · er/sie/es erfüllt · wir erfüllen · ihr erfüllt · sie/Sie erfüllen',praeteritum:'erfüllte',perfekt:'hat erfüllt',partizip:'erfüllt'},
 beteiligen:{praesens:'er/sie/es beteiligt',conjugation:'ich beteilige · du beteiligst · er/sie/es beteiligt · wir beteiligen · ihr beteiligt · sie/Sie beteiligen',praeteritum:'beteiligte',perfekt:'hat beteiligt',partizip:'beteiligt'},
 beeinträchtigen:{praesens:'er/sie/es beeinträchtigt',conjugation:'ich beeinträchtige · du beeinträchtigst · er/sie/es beeinträchtigt · wir beeinträchtigen · ihr beeinträchtigt · sie/Sie beeinträchtigen',praeteritum:'beeinträchtigte',perfekt:'hat beeinträchtigt',partizip:'beeinträchtigt'},
 verwechseln:{praesens:'er/sie/es verwechselt',conjugation:'ich verwechsle · du verwechselst · er/sie/es verwechselt · wir verwechseln · ihr verwechselt · sie/Sie verwechseln',praeteritum:'verwechselte',perfekt:'hat verwechselt',partizip:'verwechselt'},
 reduzieren:{praesens:'er/sie/es reduziert',conjugation:'ich reduziere · du reduzierst · er/sie/es reduziert · wir reduzieren · ihr reduziert · sie/Sie reduzieren',praeteritum:'reduzierte',perfekt:'hat reduziert',partizip:'reduziert'},
 organisieren:{praesens:'er/sie/es organisiert',conjugation:'ich organisiere · du organisierst · er/sie/es organisiert · wir organisieren · ihr organisiert · sie/Sie organisieren',praeteritum:'organisierte',perfekt:'hat organisiert',partizip:'organisiert'},
 bewerten:{praesens:'er/sie/es bewertet',conjugation:'ich bewerte · du bewertest · er/sie/es bewertet · wir bewerten · ihr bewertet · sie/Sie bewerten',praeteritum:'bewertete',perfekt:'hat bewertet',partizip:'bewertet'},
 erreichen:{praesens:'er/sie/es erreicht',conjugation:'ich erreiche · du erreichst · er/sie/es erreicht · wir erreichen · ihr erreicht · sie/Sie erreichen',praeteritum:'erreichte',perfekt:'hat erreicht',partizip:'erreicht'},

 bedeuten:{praesens:'er/sie/es bedeutet',conjugation:'ich bedeute · du bedeutest · er/sie/es bedeutet · wir bedeuten · ihr bedeutet · sie/Sie bedeuten',praeteritum:'bedeutete',perfekt:'hat bedeutet',partizip:'bedeutet'},
 sein:{praesens:'er/sie/es ist',conjugation:'ich bin · du bist · er/sie/es ist · wir sind · ihr seid · sie/Sie sind',praeteritum:'war',perfekt:'ist gewesen',partizip:'gewesen'},
 haben:{praesens:'er/sie/es hat',conjugation:'ich habe · du hast · er/sie/es hat · wir haben · ihr habt · sie/Sie haben',praeteritum:'hatte',perfekt:'hat gehabt',partizip:'gehabt'},
 werden:{praesens:'er/sie/es wird',conjugation:'ich werde · du wirst · er/sie/es wird · wir werden · ihr werdet · sie/Sie werden',praeteritum:'wurde',perfekt:'ist geworden',partizip:'geworden'},
 können:{praesens:'er/sie/es kann',conjugation:'ich kann · du kannst · er/sie/es kann · wir können · ihr könnt · sie/Sie können',praeteritum:'konnte',perfekt:'hat gekonnt',partizip:'gekonnt'},
 müssen:{praesens:'er/sie/es muss',conjugation:'ich muss · du musst · er/sie/es muss · wir müssen · ihr müsst · sie/Sie müssen',praeteritum:'musste',perfekt:'hat gemusst',partizip:'gemusst'},
 dürfen:{praesens:'er/sie/es darf',conjugation:'ich darf · du darfst · er/sie/es darf · wir dürfen · ihr dürft · sie/Sie dürfen',praeteritum:'durfte',perfekt:'hat gedurft',partizip:'gedurft'},
 wollen:{praesens:'er/sie/es will',conjugation:'ich will · du willst · er/sie/es will · wir wollen · ihr wollt · sie/Sie wollen',praeteritum:'wollte',perfekt:'hat gewollt',partizip:'gewollt'},
 sollen:{praesens:'er/sie/es soll',conjugation:'ich soll · du sollst · er/sie/es soll · wir sollen · ihr sollt · sie/Sie sollen',praeteritum:'sollte',perfekt:'hat gesollt',partizip:'gesollt'},
 gehen:{praesens:'er/sie/es geht',conjugation:'ich gehe · du gehst · er/sie/es geht · wir gehen · ihr geht · sie/Sie gehen',praeteritum:'ging',perfekt:'ist gegangen',partizip:'gegangen'},
 kommen:{praesens:'er/sie/es kommt',conjugation:'ich komme · du kommst · er/sie/es kommt · wir kommen · ihr kommt · sie/Sie kommen',praeteritum:'kam',perfekt:'ist gekommen',partizip:'gekommen'},
 bleiben:{praesens:'er/sie/es bleibt',conjugation:'ich bleibe · du bleibst · er/sie/es bleibt · wir bleiben · ihr bleibt · sie/Sie bleiben',praeteritum:'blieb',perfekt:'ist geblieben',partizip:'geblieben'},
 stehen:{praesens:'er/sie/es steht',conjugation:'ich stehe · du stehst · er/sie/es steht · wir stehen · ihr steht · sie/Sie stehen',praeteritum:'stand',perfekt:'hat gestanden',partizip:'gestanden'},
 ziehen:{praesens:'er/sie/es zieht',conjugation:'ich ziehe · du ziehst · er/sie/es zieht · wir ziehen · ihr zieht · sie/Sie ziehen',praeteritum:'zog',perfekt:'hat gezogen',partizip:'gezogen'},
 tun:{praesens:'er/sie/es tut',conjugation:'ich tue · du tust · er/sie/es tut · wir tun · ihr tut · sie/Sie tun',praeteritum:'tat',perfekt:'hat getan',partizip:'getan'},
 sprechen:{praesens:'er/sie/es spricht',conjugation:'ich spreche · du sprichst · er/sie/es spricht · wir sprechen · ihr sprecht · sie/Sie sprechen',praeteritum:'sprach',perfekt:'hat gesprochen',partizip:'gesprochen'},
 nehmen:{praesens:'er/sie/es nimmt',conjugation:'ich nehme · du nimmst · er/sie/es nimmt · wir nehmen · ihr nehmt · sie/Sie nehmen',praeteritum:'nahm',perfekt:'hat genommen',partizip:'genommen'},
 geben:{praesens:'er/sie/es gibt',conjugation:'ich gebe · du gibst · er/sie/es gibt · wir geben · ihr gebt · sie/Sie geben',praeteritum:'gab',perfekt:'hat gegeben',partizip:'gegeben'},
 sehen:{praesens:'er/sie/es sieht',conjugation:'ich sehe · du siehst · er/sie/es sieht · wir sehen · ihr seht · sie/Sie sehen',praeteritum:'sah',perfekt:'hat gesehen',partizip:'gesehen'},
 lesen:{praesens:'er/sie/es liest',conjugation:'ich lese · du liest · er/sie/es liest · wir lesen · ihr lest · sie/Sie lesen',praeteritum:'las',perfekt:'hat gelesen',partizip:'gelesen'},
 essen:{praesens:'er/sie/es isst',conjugation:'ich esse · du isst · er/sie/es isst · wir essen · ihr esst · sie/Sie essen',praeteritum:'aß',perfekt:'hat gegessen',partizip:'gegessen'},
 wissen:{praesens:'er/sie/es weiß',conjugation:'ich weiß · du weißt · er/sie/es weiß · wir wissen · ihr wisst · sie/Sie wissen',praeteritum:'wusste',perfekt:'hat gewusst',partizip:'gewusst'},
 fallen:{praesens:'er/sie/es fällt',conjugation:'ich falle · du fällst · er/sie/es fällt · wir fallen · ihr fallt · sie/Sie fallen',praeteritum:'fiel',perfekt:'ist gefallen',partizip:'gefallen'},
 halten:{praesens:'er/sie/es hält',conjugation:'ich halte · du hältst · er/sie/es hält · wir halten · ihr haltet · sie/Sie halten',praeteritum:'hielt',perfekt:'hat gehalten',partizip:'gehalten'},
 laufen:{praesens:'er/sie/es läuft',conjugation:'ich laufe · du läufst · er/sie/es läuft · wir laufen · ihr lauft · sie/Sie laufen',praeteritum:'lief',perfekt:'ist gelaufen',partizip:'gelaufen'},
 schlafen:{praesens:'er/sie/es schläft',conjugation:'ich schlafe · du schläfst · er/sie/es schläft · wir schlafen · ihr schlaft · sie/Sie schlafen',praeteritum:'schlief',perfekt:'hat geschlafen',partizip:'geschlafen'},
 treffen:{praesens:'er/sie/es trifft',conjugation:'ich treffe · du triffst · er/sie/es trifft · wir treffen · ihr trefft · sie/Sie treffen',praeteritum:'traf',perfekt:'hat getroffen',partizip:'getroffen'},
 schreiben:{praesens:'er/sie/es schreibt',conjugation:'ich schreibe · du schreibst · er/sie/es schreibt · wir schreiben · ihr schreibt · sie/Sie schreiben',praeteritum:'schrieb',perfekt:'hat geschrieben',partizip:'geschrieben'},
 entscheiden:{praesens:'er/sie/es entscheidet',conjugation:'ich entscheide · du entscheidest · er/sie/es entscheidet · wir entscheiden · ihr entscheidet · sie/Sie entscheiden',praeteritum:'entschied',perfekt:'hat entschieden',partizip:'entschieden'},
 entstehen:{praesens:'er/sie/es entsteht',conjugation:'ich entstehe · du entstehst · er/sie/es entsteht · wir entstehen · ihr entsteht · sie/Sie entstehen',praeteritum:'entstand',perfekt:'ist entstanden',partizip:'entstanden'},
 bestehen:{praesens:'er/sie/es besteht',conjugation:'ich bestehe · du bestehst · er/sie/es besteht · wir bestehen · ihr besteht · sie/Sie bestehen',praeteritum:'bestand',perfekt:'hat bestanden',partizip:'bestanden'},
 messen:{praesens:'er/sie/es misst',conjugation:'ich messe · du misst · er/sie/es misst · wir messen · ihr messt · sie/Sie messen',praeteritum:'maß',perfekt:'hat gemessen',partizip:'gemessen'},
 steigen:{praesens:'er/sie/es steigt',conjugation:'ich steige · du steigst · er/sie/es steigt · wir steigen · ihr steigt · sie/Sie steigen',praeteritum:'stieg',perfekt:'ist gestiegen',partizip:'gestiegen'},
 erscheinen:{praesens:'er/sie/es erscheint',conjugation:'ich erscheine · du erscheinst · er/sie/es erscheint · wir erscheinen · ihr erscheint · sie/Sie erscheinen',praeteritum:'erschien',perfekt:'ist erschienen',partizip:'erschienen'},
 verschwinden:{praesens:'er/sie/es verschwindet',conjugation:'ich verschwinde · du verschwindest · er/sie/es verschwindet · wir verschwinden · ihr verschwindet · sie/Sie verschwinden',praeteritum:'verschwand',perfekt:'ist verschwunden',partizip:'verschwunden'},
 geraten:{praesens:'er/sie/es gerät',conjugation:'ich gerate · du gerätst · er/sie/es gerät · wir geraten · ihr geratet · sie/Sie geraten',praeteritum:'geriet',perfekt:'ist geraten',partizip:'geraten'},
 binden:{praesens:'er/sie/es bindet',conjugation:'ich binde · du bindest · er/sie/es bindet · wir binden · ihr bindet · sie/Sie binden',praeteritum:'band',perfekt:'hat gebunden',partizip:'gebunden'},
 gewinnen:{praesens:'er/sie/es gewinnt',conjugation:'ich gewinne · du gewinnst · er/sie/es gewinnt · wir gewinnen · ihr gewinnt · sie/Sie gewinnen',praeteritum:'gewann',perfekt:'hat gewonnen',partizip:'gewonnen'},
 bringen:{praesens:'er/sie/es bringt',conjugation:'ich bringe · du bringst · er/sie/es bringt · wir bringen · ihr bringt · sie/Sie bringen',praeteritum:'brachte',perfekt:'hat gebracht',partizip:'gebracht'},
 denken:{praesens:'er/sie/es denkt',conjugation:'ich denke · du denkst · er/sie/es denkt · wir denken · ihr denkt · sie/Sie denken',praeteritum:'dachte',perfekt:'hat gedacht',partizip:'gedacht'}
};

function fallback(word:string):Entry{
 const low=word.toLocaleLowerCase('de');
 if(functionWordsFinal[word])return functionWordsFinal[word];
 if(functionWords[word])return functionWords[word];
 if(articleFinal[word])return articleFinal[word];
 if(articleExtra[word])return articleExtra[word];
 if(articleEntries[word])return articleEntries[word];
 const finalFunctionKey=Object.keys(functionWordsFinal).find(key=>key.toLocaleLowerCase('de')===low);
 if(finalFunctionKey)return functionWordsFinal[finalFunctionKey];
 const functionKey=Object.keys(functionWords).find(key=>key.toLocaleLowerCase('de')===low);
 if(functionKey)return functionWords[functionKey];
 const finalKey=Object.keys(articleFinal).find(key=>key.toLocaleLowerCase('de')===low);
 if(finalKey)return articleFinal[finalKey];
 const extraKey=Object.keys(articleExtra).find(key=>key.toLocaleLowerCase('de')===low);
 if(extraKey)return articleExtra[extraKey];
 const articleKey=Object.keys(articleEntries).find(key=>key.toLocaleLowerCase('de')===low);
 if(articleKey)return articleEntries[articleKey];
 if(sitewideEntries[word])return sitewideEntries[word];
 if(sitewideEntries[low])return sitewideEntries[low];
 if(lexicon[low])return lexicon[low];
 if(lexicon[word])return lexicon[word];
 const caseInsensitiveKey=Object.keys(lexicon).find(key=>key.toLocaleLowerCase('de')===low);
 if(caseInsensitiveKey)return lexicon[caseInsensitiveKey];
 if(/ismus$/.test(low))return{lemma:low,type:'Vermutlich Substantiv, maskulin',meaning:'اسم غالبًا يدل على مذهب أو تيار فكري؛ يجب تأكيد المعنى بحسب السياق.',gender:'der'};
 if(/(ung|heit|keit|schaft|tion|tät)$/.test(low))return{lemma:low,type:'Vermutlich Substantiv, feminin',meaning:'اسم مؤنث غالبًا يدل على عملية أو حالة أو مفهوم؛ الترجمة الدقيقة تُجلب بحسب الكلمة.',gender:'die'};
 if(/(chen|lein|ment)$/.test(low))return{lemma:low,type:'Vermutlich Substantiv, neutrum',meaning:'اسم محايد غالبًا؛ المعنى الدقيق يُحدد بحسب الكلمة والسياق.',gender:'das'};
 if(/(lich|ig|isch|bar|sam|los|voll)$/.test(low))return{lemma:low,type:'Vermutlich Adjektiv',meaning:'صفة غالبًا؛ معناها الدقيق يتحدد بحسب سياق الجملة.'};
 return{lemma:low,type:'Noch nicht eindeutig bestimmt',meaning:'لم يُضف المعنى المعجمي لهذه الكلمة بعد. يمكن تحديد نوعها بدقة أكبر من خلال السياق وتحليل الجملة.',note:'لن نخمن المعنى أو التصريف عندما لا تتوفر بيانات موثوقة.'};
}

type ArticleVocabularyItem = { word: string; type: string; meaning: string; example?: string; translation?: string; plural?: string; genitive?: string; verbForms?: string; preposition?: string; case?: string; collocations?: string[] };
type CachedTranslation = { meaning: string; savedAt: number };
const WORD_TRANSLATION_CACHE_KEY = 'c1-mastery-word-translations-de-ar-v1';

function findArticleEntry(word: string, vocabulary?: readonly ArticleVocabularyItem[]): Entry | null {
  const dictionaryForm = getDictionaryForm(word);
  const target = dictionaryForm.toLocaleLowerCase('de');
  const match = vocabulary?.find(item => {
    const rawParts = item.word.trim().split(/\s+/);
    const lexicalParts = rawParts.filter(part => !['der', 'die', 'das'].includes(part.toLocaleLowerCase('de')));
    // Multi-word entries describe phrases/compounds. Do not assign their grammatical
    // category to an unrelated modifier inside the phrase (e.g. "kulturelle" in
    // "das kulturelle Erbe").
    if (lexicalParts.length > 1) {
      const head = lexicalParts[lexicalParts.length - 1];
      return head.toLocaleLowerCase('de') === target;
    }
    const key = lexicalParts[0]?.toLocaleLowerCase('de');
    if (!key) return false;
    // German noun capitalization is meaningful: lowercase "nutzen" is a verb,
    // while uppercase "Nutzen" is the noun.
    if (item.type.includes('Substantiv') && word[0] === word[0]?.toLocaleLowerCase('de') && word[0] !== word[0]?.toLocaleUpperCase('de')) return false;
    return target === key || (key.length >= 7 && target.startsWith(key) && ['e', 'en', 'n', 's', 'r'].includes(target.slice(key.length)));
  });
  return match ? {
    lemma: match.word,
    type: match.type,
    meaning: match.meaning,
    example: match.example,
    exampleTranslation: match.translation,
    plural: match.plural,
    genitive: match.genitive,
    preposition: match.preposition,
    case: match.case,
    collocations: match.collocations,
    praesensConjugation: match.verbForms
  } : null;
}

const germanIrregularForms: Record<string, string> = {
  'erhält': 'erhalten', 'erhielt': 'erhalten', 'erhielten': 'erhalten',
  'behält': 'behalten', 'behielt': 'behalten',
  'enthält': 'enthalten', 'enthielt': 'enthalten',
  'verhält': 'verhalten', 'verhielt': 'verhalten',
  'fällt': 'fallen', 'fiel': 'fallen', 'fielen': 'fallen',
  'hält': 'halten', 'hielt': 'halten',
  'läuft': 'laufen', 'lief': 'laufen',
  'schläft': 'schlafen', 'schlief': 'schlafen',
  'trägt': 'tragen', 'trug': 'tragen',
  'spricht': 'sprechen', 'sprach': 'sprechen',
  'nimmt': 'nehmen', 'nahm': 'nehmen',
  'gibt': 'geben', 'gab': 'geben',
  'sieht': 'sehen', 'sah': 'sehen',
  'liest': 'lesen', 'las': 'lesen',
  'isst': 'essen', 'aß': 'essen',
  'weiß': 'wissen', 'wusste': 'wissen',
  'kann': 'können', 'konnte': 'können',
  'muss': 'müssen', 'musste': 'müssen',
  'darf': 'dürfen', 'durfte': 'dürfen',
  'will': 'wollen', 'wollte': 'wollen',
  'ist': 'sein', 'war': 'sein', 'sind': 'sein',
  'hat': 'haben', 'hatte': 'haben',
  'wird': 'werden', 'wurde': 'werden',
};
function getDictionaryForm(word: string): string {
  const lower = word.toLocaleLowerCase('de');
  return irregularVerbForms[lower] || word;
}


const noPluralNouns = new Set([
 'der Datenschutz','das Urteilsvermögen','das Ermessen','das Hintertreffen','die Vorsicht',
 'die Öffentlichkeit','die Quellenkritik','die Software','der Anpassungsdruck','die Selbstbestimmung',
 'der Nutzen','die Anwesenheit','die Kreativität','die Produktivität','der Arbeitsdruck',
 'die Verhältnismäßigkeit','die Mitbestimmung','die Teilhabe','das Internet','das Wissen','die Transparenz',
 'das Miteinander','die Gesundheit','die Altersarmut','die Angehörigenpflege','der Artenschutz',
 'die Kaufkraft','die Wertschöpfung','das kulturelle Erbe'
]);
const nounPluralOverrides: Record<string, string> = {
 'das Leistungsgefälle':'die Leistungsgefälle',
 'der Echokammereffekt':'die Echokammereffekte',
 'die Fürsorgepflicht':'die Fürsorgepflichten',
 'die Rechenschaftspflicht':'die Rechenschaftspflichten',
 'die Daseinsvorsorge':'kein üblicher Plural',
 'die Kreislaufwirtschaft':'die Kreislaufwirtschaften',
 'die Transformationslast':'die Transformationslasten',
 'die Ambiguitätstoleranz':'die Ambiguitätstoleranzen',
 'die Flächenkonkurrenz':'die Flächenkonkurrenzen',
 'die Sorgeinfrastruktur':'die Sorgeinfrastrukturen',
 'der Sprachwandel':'kein üblicher Plural',
 'die Standortkonkurrenz':'die Standortkonkurrenzen',
 'die Leistungsnorm':'die Leistungsnormen',
 'die Körpernorm':'die Körpernormen',
 'die Evidenzlage':'die Evidenzlagen',
 'die Forschungsethik':'kein üblicher Plural',
 'die Mietbelastungsquote':'die Mietbelastungsquoten',
 'die Erinnerungskultur':'die Erinnerungskulturen',
 'die kulturelle Teilhabe':'kein üblicher Plural',
 'die Verdrängungsdynamik':'die Verdrängungsdynamiken',
 'die Kaufkraft':'kein üblicher Plural',
 'die Bewegungsarmut':'kein üblicher Plural',
 'die Angehörigenpflege':'kein üblicher Plural',
 'die Altersarmut':'kein üblicher Plural',
 'die Mehrsprachigkeit':'die Mehrsprachigkeiten (selten)',
 'die Sprachprestigehierarchie':'die Sprachprestigehierarchien',
 'die Registerkompetenz':'die Registerkompetenzen',
 'die Erwerbsbiografie':'die Erwerbsbiografien',
 'die Wiedereingliederung':'die Wiedereingliederungen',
 'die Qualifikationsentwertung':'die Qualifikationsentwertungen',
 'die Automatisierungsdividende':'die Automatisierungsdividenden',
 'die Verantwortungsdiffusion':'die Verantwortungsdiffusionen',
 'die Lieferkettenresilienz':'die Lieferkettenresilienzen',
 'die Interdependenz':'die Interdependenzen',
 'die Handelsverflechtung':'die Handelsverflechtungen',
 'die Gesundheitskompetenz':'die Gesundheitskompetenzen',
 'die Präventionsorientierung':'die Präventionsorientierungen',
 'die Risikowahrnehmung':'die Risikowahrnehmungen',
 'die Gesundheitsdeterminante':'die Gesundheitsdeterminanten',
 'die Informationsasymmetrie':'die Informationsasymmetrien',
 'die Teilhabeschwelle':'die Teilhabeschwellen',
 'die Gewinnorientierung':'die Gewinnorientierungen',
 'die Marktkonzentration':'die Marktkonzentrationen',
 'die Erkenntnisgrenze':'die Erkenntnisgrenzen',
 'die Ergebnisoffenheit':'die Ergebnisoffenheiten (selten)',
 'die Nachverdichtung':'die Nachverdichtungen',
 'die Segregation':'die Segregationen',
 'die touristische Tragfähigkeit':'die touristischen Tragfähigkeiten',
 'die Saisonabhängigkeit':'die Saisonabhängigkeiten',
 'die Emissionsintensität':'die Emissionsintensitäten',
 'die Erhaltungszucht':'kein üblicher Plural',
 'die Lebensraumfragmentierung':'die Lebensraumfragmentierungen',
 'die Verhaltensbereicherung':'die Verhaltensbereicherungen',
 'der Einfluss':'die Einflüsse',
 'der Blick':'die Blicke',
 'das Schicksal':'die Schicksale',
 'der Verlust':'die Verluste',
 'der Wohnraum':'die Wohnräume',
 'der Feierabend':'die Feierabende',
 'der Internetzugang':'die Internetzugänge',
 'die Umgebung':'die Umgebungen',
 'die Zeit':'die Zeiten',
 'die Arbeit':'die Arbeiten',
 'das Leben':'die Leben',
 'die Technik':'die Techniken',
 'der Umgang':'die Umgänge',
 'das Einkommen':'die Einkommen',
 'die Funktionsweise':'die Funktionsweisen',
 'die Ressource':'die Ressourcen',
 'die Kontrolle':'die Kontrollen',
 'die Nutzung':'die Nutzungen',
 'die Sicherheit':'die Sicherheiten',
 'der Einsatz':'die Einsätze',
 'die Trennung':'die Trennungen',
 'die Erleichterung':'die Erleichterungen',
 'die Selbstverständlichkeit':'die Selbstverständlichkeiten',
 'der Weiterbildungsträger':'die Weiterbildungsträger',
 'das Verhalten':'die Verhaltensweisen (üblicher Ausdruck)',
 'die Verweildauer':'die Verweildauern',
 'der Standard':'die Standards',
 'das Plattformunternehmen':'die Plattformunternehmen',
 'die Aufsicht':'die Aufsichten',
 'der Ersatz':'meist ohne Plural; bei zählbaren Ersatzarten kontextabhängig',
 'der Wandel':'die Wandlungen',
 'der Handlungsspielraum':'die Handlungsspielräume',
 'die Zukunft':'die Zukünfte',
 'die Zusammenarbeit':'Zusammenarbeiten (selten; meist Singular)',
 'die Arbeitswelt':'die Arbeitswelten',
};
function getNounPlural(lemma: string, type: string): string {
  if (nounPluralOverrides[lemma]) return nounPluralOverrides[lemma];
  const core = lemma.replace(/^(der|die|das)\s+/i, '');
  if (noPluralNouns.has(lemma)) return 'kein üblicher Plural';
  if (/Plural/.test(type)) return 'Pluralform: siehe Wortform';
  if (/(ung|heit|keit|schaft|tion|tät|ik|enz|anz|ität)$/i.test(core)) return 'die ' + core + 'en';
  if (/profil$/i.test(core)) return 'die ' + core + 'e';
  if (/platz$/i.test(core)) return 'die ' + core.replace(/a(?=tz$)/i, 'ä') + 'e';
  if (/zeit$/i.test(core)) return 'die ' + core + 'en';
  if (/nis$/i.test(core)) return 'die ' + core.replace(/nis$/i, 'nisse');
  if (/(tum|um)$/i.test(core)) return 'Pluralform ist vom jeweiligen Wort abhängig und lässt sich hier nicht zuverlässig ableiten';
  return 'Pluralform im Einzelfall prüfen';
}

function makeRegularPresent(infinitive: string): string | null {
  if (!infinitive.endsWith('en') || infinitive.length < 4) return null;
  if (infinitive.endsWith('eln')) {
    const root = infinitive.slice(0, -3);
    const ich = root + 'le';
    const duErStem = root + 'el';
    return 'ich ' + ich + ' · du ' + duErStem + 'st · er/sie/es ' + duErStem + 't'
      + ' · wir ' + infinitive + ' · ihr ' + duErStem + 't · sie/Sie ' + infinitive;
  }
  const stem = infinitive.slice(0, -2);
  const needsE = (/[bcdfghjkpqstvwxyz][mn]$/i.test(stem)
    && !/nn$/i.test(stem)
    && !/^(lernen|wohnen|warnen|turnen)$/i.test(infinitive)) || /[dt]$/i.test(stem);
  const duEnding = needsE ? 'est' : /[sßxz]$/i.test(stem) ? 't' : 'st';
  const erEnding = needsE ? 'et' : 't';
  const ichForm = stem + 'e';
  const duForm = stem + duEnding;
  const erForm = stem + erEnding;
  return 'ich ' + ichForm + ' · du ' + duForm + ' · er/sie/es ' + erForm
    + ' · wir ' + infinitive + ' · ihr ' + erForm + ' · sie/Sie ' + infinitive;
}

function enrichEntry(entry: Entry, activeWord: string): Entry {
  const completed = { ...entry };
  if (completed.type.includes('Substantiv')) {
    if (!completed.gender) {
      if (completed.type.includes('maskulin')) completed.gender = 'der';
      else if (completed.type.includes('feminin')) completed.gender = 'die';
      else if (completed.type.includes('neutrum')) completed.gender = 'das';
    }
    if (!completed.plural) completed.plural = getNounPlural(completed.lemma, completed.type);
  }
  const infinitive = completed.infinitive || (completed.type.startsWith('Verb') ? completed.lemma : '');
  if (infinitive) {
    const paradigm = verbParadigms[infinitive];
    if (paradigm) {
      completed.infinitive = infinitive;
      completed.praesens = paradigm.praesens || completed.praesens;
      completed.praesensConjugation = paradigm.conjugation || completed.praesensConjugation;
      completed.praeteritum = paradigm.praeteritum || completed.praeteritum;
      completed.perfekt = paradigm.perfekt || completed.perfekt;
      completed.partizip = paradigm.partizip || completed.partizip;
    } else {
      const isRegularWeakVerb = Boolean(completed.praeteritum && /te$/.test(completed.praeteritum)
        && completed.partizip && /t$/.test(completed.partizip));
      const generatedPresent = isRegularWeakVerb ? makeRegularPresent(infinitive) : null;
      if (generatedPresent) completed.praesensConjugation = generatedPresent;
      if (completed.type.includes('Präsens') && !completed.praesens) completed.praesens = 'er/sie/es ' + activeWord;
    }
  }
  return completed;
}

function needsOnlineTranslation(entry: Entry): boolean {
  return entry.type === 'Noch nicht eindeutig bestimmt'
    || entry.type.startsWith('Vermutlich')
    || entry.meaning.startsWith('لم يُضف المعنى المعجمي')
    || entry.meaning.startsWith('المعنى التفصيلي لهذا الفعل');
}

function readTranslationCache(): Record<string, CachedTranslation> {
  try {
    const raw = localStorage.getItem(WORD_TRANSLATION_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function cleanTranslation(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]*>/g, '')
    .trim();
}

async function translateWordOnline(word: string, signal: AbortSignal): Promise<string> {
  const params = new URLSearchParams({ q: word, langpair: 'de|ar', mt: '1' });
  const response = await fetch('https://api.mymemory.translated.net/get?' + params.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal
  });
  if (!response.ok) throw new Error('Übersetzungsdienst nicht erreichbar');
  const data = await response.json();
  if (Number(data?.responseStatus) !== 200 || typeof data?.responseData?.translatedText !== 'string') {
    throw new Error(typeof data?.responseDetails === 'string' ? data.responseDetails : 'Keine Übersetzung gefunden');
  }
  const meaning = cleanTranslation(data.responseData.translatedText);
  if (!meaning || meaning.toLocaleLowerCase('de') === word.toLocaleLowerCase('de')) {
    throw new Error('Für dieses Wort wurde keine passende Übersetzung gefunden');
  }
  return meaning;
}

export function InteractiveSentence({
  text,
  translation,
  saved,
  onSave,
  vocabulary
}: {
  text: string;
  translation?: string;
  saved: string[];
  onSave: (w: string) => void;
  vocabulary?: readonly ArticleVocabularyItem[];
}) {
  const popoverId = useId();
  const translationId = useId();
  const [active, setActive] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [onlineMeaning, setOnlineMeaning] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isAiExplaining, setIsAiExplaining] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiController = useRef<AbortController | null>(null);
  const lookupController = useRef<AbortController | null>(null);

  useEffect(() => () => {
    aiController.current?.abort();
    aiController.current = null;
  }, []);

  const explainWordWithAi = async () => {
    if (!active || isAiExplaining) return;
    aiController.current?.abort();
    const controller = new AbortController();
    aiController.current = controller;
    setIsAiExplaining(true);
    setAiExplanation(null);
    setAiError(null);
    const dictionaryDetails = entry
      ? [
          `المدخل الأساسي: ${entry.lemma}` ,
          `نوع الكلمة: ${entry.type}` ,
          `المعنى المسجل: ${entry.meaning}` ,
          entry.gender ? `الجنس: ${entry.gender}` : '',
          entry.plural ? `الجمع: ${entry.plural}` : '',
          entry.genitive ? `Genitiv: ${entry.genitive}` : '',
          entry.preposition ? `حرف الجر: ${entry.preposition}` : '',
          entry.case ? `الحالة الإعرابية: ${entry.case}` : '',
          entry.collocations?.length ? `التراكيب الشائعة: ${entry.collocations.join('، ')}` : '',
          entry.infinitive ? `Infinitiv: ${entry.infinitive}` : '',
          entry.praesensConjugation ? `Präsens: ${entry.praesensConjugation}` : entry.praesens ? `Präsens: ${entry.praesens}` : '',
          entry.praeteritum ? `Präteritum: ${entry.praeteritum}` : '',
          entry.perfekt ? `Perfekt: ${entry.perfekt}` : '',
          entry.partizip ? `Partizip II: ${entry.partizip}` : '',
          entry.note ? `ملاحظة القاموس: ${entry.note}` : '',
        ].filter(Boolean).join('\n')
      : 'غير متاحة';
    try {
      const answer = await askAi({
        task: 'vocabulary',
        message: `اشرح الكلمة الألمانية «${active}» في سياقها. وضّح معناها الدقيق هنا، نوعها وصيغتها الأساسية، وأهم قاعدة أو تركيب مرتبط بها، ثم أعطني مثال C1 قصيرًا وترجمته العربية. لا تخمّن نوعًا أو صيغة أو استعمالًا غير مؤكد.`,
        context: `الجملة الأصلية: ${text}\nبيانات القاموس المحلية:\n${dictionaryDetails}\nلا تعتبر الحقول غير الموجودة بيانات مؤكدة.`,
        signal: controller.signal,
      });
      if (aiController.current === controller) setAiExplanation(answer);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (aiController.current === controller) setAiError(error instanceof Error ? error.message : 'تعذر الحصول على الشرح الآن.');
    } finally {
      if (aiController.current === controller) {
        aiController.current = null;
        setIsAiExplaining(false);
      }
    }
  };

  const localEntry = active ? (findArticleEntry(active, vocabulary) || fallback(active)) : null;
  const dictionaryForm = active ? getDictionaryForm(active) : '';
  const isConjugatedVerb = Boolean(active && dictionaryForm.toLocaleLowerCase('de') !== active.toLocaleLowerCase('de'));
  const rawEntry = localEntry && onlineMeaning
    ? {
        ...localEntry,
        lemma: isConjugatedVerb ? dictionaryForm : localEntry.lemma,
        type: isConjugatedVerb
          ? 'Verb · صيغة مصرّفة'
          : localEntry.type === 'Noch nicht eindeutig bestimmt' || localEntry.type.startsWith('Vermutlich')
            ? 'Automatische Übersetzung · Wortart noch nicht geprüft'
            : localEntry.type,
        meaning: onlineMeaning,
        note: 'ترجمة آلية للكلمة في صيغة المصدر؛ المعنى الأدق يتحدد من سياق الجملة.'
      }
    : localEntry && isConjugatedVerb
      ? { ...localEntry, lemma: dictionaryForm, type: 'Verb · صيغة مصرّفة', infinitive: dictionaryForm }
      : localEntry;
  const entry = rawEntry ? enrichEntry(rawEntry, active || '') : null;

  useEffect(() => {
    if (!active || !localEntry || !needsOnlineTranslation(localEntry)) {
      setOnlineMeaning(null);
      setIsLookingUp(false);
      setLookupError(null);
      return;
    }

    const dictionaryForm = getDictionaryForm(active);
    const cacheKey = dictionaryForm.toLocaleLowerCase('de');
    const cached = readTranslationCache()[cacheKey];
    if (cached?.meaning) {
      setOnlineMeaning(cached.meaning);
      setIsLookingUp(false);
      setLookupError(null);
      return;
    }

    const controller = new AbortController();
    lookupController.current = controller;
    let cancelled = false;
    setOnlineMeaning(null);
    setIsLookingUp(true);
    setLookupError(null);

    translateWordOnline(dictionaryForm, controller.signal)
      .then(meaning => {
        if (cancelled || lookupController.current !== controller) return;
        const cache = readTranslationCache();
        cache[cacheKey] = { meaning, savedAt: Date.now() };
        // Keep the most recent 2,000 lookups in local storage.
        const entries = Object.entries(cache).sort((a, b) => b[1].savedAt - a[1].savedAt).slice(0, 2000);
        try { localStorage.setItem(WORD_TRANSLATION_CACHE_KEY, JSON.stringify(Object.fromEntries(entries))); } catch { /* cache is optional */ }
        setOnlineMeaning(meaning);
        setIsLookingUp(false);
      })
      .catch(error => {
        if (cancelled || lookupController.current !== controller || error?.name === 'AbortError') return;
        setLookupError('لم نتمكن من جلب الترجمة الآن. جرّب مرة أخرى بعد قليل.');
        setIsLookingUp(false);
      });

    return () => {
      cancelled = true;
      if (lookupController.current === controller) lookupController.current = null;
      controller.abort();
    };
  }, [active, localEntry?.meaning, localEntry?.type]);

  const tokens = text.split(/([\p{L}ÄÖÜäöüß]+(?:[-'][\p{L}ÄÖÜäöüß]+)*)/gu);

  return (
    <div className="interactive-sentence">
      <p className="interactive-text" lang="de" dir="ltr">
        {tokens.map((part, index) =>
          /^[\p{L}ÄÖÜäöüß]+(?:[-'][\p{L}ÄÖÜäöüß]+)*$/u.test(part)
            ? <button type="button"
                key={index}
                className={'word-token ' + (saved.includes(part) ? 'word-saved' : '')}
                aria-label={`Wort ${part} analysieren`}
                aria-expanded={active === part}
                aria-controls={popoverId}
                onClick={() => {
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                  lookupController.current?.abort();
                  lookupController.current = null;
                  setOnlineMeaning(null);
                  setIsLookingUp(false);
                  setLookupError(null);
                  aiController.current?.abort();
                  aiController.current = null;
                  setAiExplanation(null);
                  setAiError(null);
                  setIsAiExplaining(false);
                  setActive(part);
                }}
              >{part}</button>
            : <span key={index}>{part}</span>
        )}
      </p>
      {translation && <>
        <button type="button" className="translation-toggle" aria-expanded={showTranslation} aria-controls={translationId} onClick={() => setShowTranslation(value => !value)}>
          {showTranslation ? 'إخفاء الترجمة' : 'ترجمة الجملة'}
        </button>
        {showTranslation && <p id={translationId} className="sentence-translation" lang="ar" dir="rtl">{translation}</p>}
      </>}
      {active && entry && <div id={popoverId} className="word-popover" role="dialog" aria-label={`Wortanalyse: ${active}`} dir="auto">
        <button type="button" className="word-close" aria-label="Wortanalyse schließen" onClick={() => { aiController.current?.abort(); aiController.current = null; setIsAiExplaining(false); setActive(null); }}><X /></button>
        <small>WORTANALYSE</small>
        <div className="word-title-row">
          <h3 id={`${popoverId}-title`} lang="de" dir="ltr">{active}</h3>
          <button
            type="button"
            className={'speak-word ' + (isSpeaking ? 'speaking' : '')}
            aria-label={isSpeaking ? 'إيقاف نطق الكلمة' : 'استمع إلى نطق الكلمة بالألمانية'}
            title={isSpeaking ? 'إيقاف' : 'استمع إلى الكلمة بالألمانية'}
            onClick={() => {
              if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
              if (isSpeaking) {
                window.speechSynthesis.cancel();
                setIsSpeaking(false);
                return;
              }
              window.speechSynthesis.cancel();
              const utterance = new SpeechSynthesisUtterance(active);
              utterance.lang = 'de-DE';
              utterance.rate = 0.85;
              const germanVoice = window.speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase().startsWith('de'));
              if (germanVoice) utterance.voice = germanVoice;
              utterance.onstart = () => setIsSpeaking(true);
              utterance.onend = () => setIsSpeaking(false);
              utterance.onerror = () => setIsSpeaking(false);
              window.speechSynthesis.speak(utterance);
            }}
          ><Volume2 /></button>
        </div>
        <div className="word-detail"><b>{entry.type.startsWith("Automatische Übersetzung") || entry.type.startsWith("Vermutlich") ? "Wortform" : "Grundform"}</b><span>{entry.lemma}</span></div>
        <div className="word-detail"><b>Wortart</b><span>{entry.type}</span></div>
        <div className="word-detail"><b>المعنى</b><span>{entry.meaning}</span></div>
        <button type="button" className="translation-toggle ai-word-explain" onClick={explainWordWithAi} disabled={isAiExplaining}>
          <Sparkles /> {isAiExplaining ? 'جارٍ إعداد شرح سياقي…' : 'اشرح الكلمة بالذكاء الاصطناعي'}
        </button>
        {aiExplanation && <div className="word-example ai-word-answer" aria-live="polite"><b>شرح المدرّس الذكي</b><p dir="auto">{aiExplanation}</p></div>}
        {aiError && <p className="word-note" role="alert">{aiError}</p>}
        {isLookingUp && <p className="word-note">جارٍ جلب الترجمة العربية…</p>}
        {lookupError && <p className="word-note">{lookupError}</p>}
        {entry.gender && <div className="word-detail"><b>Artikel</b><span>{entry.gender}</span></div>}
        {entry.plural && <div className="word-detail"><b>Plural</b><span>{entry.plural}</span></div>}
        {entry.genitive && <div className="word-detail"><b>Genitiv</b><span>{entry.genitive}</span></div>}
        {entry.preposition && <div className="word-detail"><b>Präposition</b><span>{entry.preposition}{entry.case ? ' + ' + entry.case : ''}</span></div>}
        {entry.collocations?.length ? <div className="word-example"><b>Typische Verbindungen</b>{entry.collocations.map(item => <span key={item}>{item}</span>)}</div> : null}
        {entry.infinitive && <div className="verb-forms">
          <b>Verbformen</b>
          <span>Infinitiv: {entry.infinitive}</span>
          {entry.praesensConjugation && <span>Präsens: {entry.praesensConjugation}</span>}
          {!entry.praesensConjugation && entry.praesens && <span>Präsens: {entry.praesens}</span>}
          {entry.praeteritum && <span>Präteritum: {entry.praeteritum}</span>}
          {entry.perfekt && <span>Perfekt: {entry.perfekt}</span>}
          {entry.partizip && <span>Partizip II: {entry.partizip}</span>}
        </div>}
        {entry.example && <div className="word-example">
          <b>Beispiel</b><span>{entry.example}</span>
          <small dir="rtl">{entry.exampleTranslation}</small>
        </div>}
        {entry.note && <p className="word-note">{entry.note}</p>}
        <button type="button" className="save-word" onClick={() => onSave(active)}>
          <Bookmark /> {saved.includes(active) ? 'Gespeichert' : 'Wort speichern'}
        </button>
      </div>}
    </div>
  );
}
