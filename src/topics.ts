export type TopicPriority = 'Sehr hoch' | 'Hoch' | 'Mittel';
export type Topic = {
  id: string;
  title: string;
  ar: string;
  desc: string;
  icon: string;
  articles: string[];
  priority: TopicPriority;
  priorityNote: string;
};

const veryHigh = 'In mehreren Prüfungserfahrungsberichten ausdrücklich oder wiederholt erwähnt.';
const high = 'In Erfahrungsberichten oder eng verwandten Aufgabenfeldern mehrfach aufgegriffen.';
const medium = 'Wichtig für eine breite C1-Vorbereitung; bisher weniger direkte Wiederholungsbelege.';

const t = (
  id: string,
  title: string,
  ar: string,
  desc: string,
  icon: string,
  priority: TopicPriority,
  priorityNote: string,
  articles: string[]
): Topic => ({ id, title, ar, desc, icon, priority, priorityNote, articles });

/**
 * Reihenfolge nach beobachteter Prüfungsrelevanz in öffentlich geteilten
 * Erfahrungsberichten (keine offizielle telc-Häufigkeitsstatistik).
 * Bestehende IDs bleiben erhalten, damit gespeicherte Lernstände gültig bleiben.
 */
export const topics: Topic[] = [
  // SEHR HOHE PRIORITÄT
  t('bildung','Bildung & Erziehung','التعليم والتربية','Schule, Chancengleichheit, Erziehung und die Zukunft des Lernens.','▤','Sehr hoch','Kinder, Schule und soziale Herkunft wurden in mehreren Berichten genannt.',[
    'Bildung als Schlüssel gesellschaftlicher Teilhabe',
    'Soziale Herkunft und Bildungschancen: Wie gerecht ist unser Schulsystem?',
    'Handyverbot an Schulen: Schutz oder Einschränkung?'
  ]),
  t('medien','Medien & Kommunikation','الإعلام والتواصل','Medienwirkung, Werbung, Desinformation und digitale Kommunikation.','◫','Sehr hoch','Medienwirkung, Werbung und digitale Überwachung tauchten in mehreren Berichten auf.',[
    'Medienkompetenz als Schlüsselqualifikation',
    'Desinformation und Plattformverantwortung',
    'Digitale Überwachung: Sicherheit oder Verlust der Privatsphäre?'
  ]),
  t('gesellschaft','Gesellschaft & Soziales','المجتمع والشؤون الاجتماعية','Soziale Beziehungen, Zusammenhalt, Nachbarschaft und gesellschaftliche Verantwortung.','◉','Sehr hoch','Nachbarschaft, soziale Beziehungen und gesellschaftliche Verantwortung wurden wiederholt erwähnt.',[
    'Soziale Ungleichheit und ihre Folgen',
    'Was hält eine Gesellschaft zusammen?',
    'Nachbarschaft im Wandel: Zwischen Anonymität und Solidarität'
  ]),
  t('familie','Familie & Kindheit','الأسرة والطفولة','Elternschaft, Erziehung, Kinderschutz und das Aufwachsen in einer digitalen Welt.','♡','Sehr hoch','Eltern, Kinder und Erziehungsfragen kamen in konkreten Prüfungserfahrungen vor.',[
    'Eltern heute: Zwischen Förderung und Überforderung',
    'Kinderschutz und Privatsphäre im digitalen Zeitalter',
    'Wie viel Einfluss sollten Eltern auf die Zukunft ihrer Kinder nehmen?'
  ]),
  t('politik','Politik & Demokratie','السياسة والديمقراطية','Politisches Handeln, öffentliche Verantwortung und demokratische Beteiligung.','⚑','Sehr hoch','Fragen zum Handeln von Politikern und zur öffentlichen Verantwortung wurden berichtet.',[
    'Demokratie lebt von Beteiligung',
    'Wie sollten Politiker mit Macht und öffentlicher Verantwortung umgehen?',
    'Kostenloser öffentlicher Nahverkehr: Recht auf Mobilität oder teure Utopie?'
  ]),
  t('werbung','Werbung & Konsum','الإعلان والاستهلاك','Werbestrategien, Konsumentscheidungen und der Einfluss auf Kinder und Erwachsene.','✧','Sehr hoch','Werbung und ihre Wirkung wurden in mehreren Lese- und Schreibberichten erwähnt.',[
    'Wie Werbung unsere Entscheidungen beeinflusst',
    'Kinder als Zielgruppe: Wo liegen die Grenzen der Werbung?',
    'Konsum zwischen Bedürfnissen, Status und Selbstinszenierung'
  ]),

  // HOHE PRIORITÄT
  t('digital','Digitalisierung','الرقمنة','Wie digitale Technologien Alltag, Arbeit und gesellschaftliche Teilhabe verändern.','⌘','Hoch','Digitale Alltagsfragen und technische Entwicklungen wurden in mehreren Lesetexten erwähnt.',[
    'Wie verändert die Digitalisierung unseren Alltag?',
    'Die Schattenseiten der digitalen Gesellschaft',
    'Digitalisierung und die Zukunft der Arbeitswelt'
  ]),
  t('arbeit','Arbeitswelt','عالم العمل','Neue Arbeitsmodelle, Kontrolle am Arbeitsplatz und berufliche Identität.','▣','Hoch','Arbeitsplatzkontrolle und die Vereinbarkeit von Beruf und Privatleben kamen in Erfahrungsberichten vor.',[
    'Die Zukunft der Arbeit: flexibel oder prekär?',
    'Kontrolle am Arbeitsplatz: notwendige Qualitätssicherung oder Eingriff?',
    'Work-Life-Balance im Wandel'
  ]),
  t('klima','Umwelt & Nachhaltigkeit','البيئة والاستدامة','Klimaschutz, Ressourcenverbrauch, Tierschutz und nachhaltige Lebensweisen.','↗','Hoch','Umwelt- und Tierschutzfragen finden sich in mehreren berichteten Aufgabenfeldern.',[
    'Klimaschutz zwischen Anspruch und Wirklichkeit',
    'Nachhaltiger Konsum: mehr als ein Trend',
    'Die soziale Frage der ökologischen Transformation'
  ]),
  t('psyche','Psychologie & Entwicklung','علم النفس وتطوير الذات','Krisenbewältigung, Resilienz, persönliche Entwicklung und psychische Belastungen.','◌','Hoch','Lebenskrisen und Persönlichkeitsentwicklung wurden als Schreibthemen berichtet.',[
    'Lebenskrisen als Wendepunkte der persönlichen Entwicklung',
    'Resilienz: Wie Menschen Krisen bewältigen',
    'Stress und Leistungsdruck in der modernen Gesellschaft'
  ]),
  t('mobil','Mobilität & Verkehr','التنقل والمواصلات','Verkehr, öffentlicher Nahverkehr und die Folgen zunehmender Mobilität.','⇢','Hoch','Verkehr, Autos und öffentliche Mobilität tauchten in berichteten Lesethemen auf.',[
    'Die Verkehrswende zwischen Anspruch und Alltag',
    'Wem gehört der öffentliche Raum?',
    'Mobilität als Frage sozialer Gerechtigkeit'
  ]),
  t('migration','Migration & Integration','الهجرة والاندماج','Zugehörigkeit, berufliche Migration und Teilhabe in einer vielfältigen Gesellschaft.','⇄','Hoch','Berichte nannten berufliche Migration und die Abwanderung von Fachkräften.',[
    'Integration als wechselseitiger Prozess',
    'Fachkräftemigration: Chancen und Folgen für Herkunfts- und Zielländer',
    'Zwischen Herkunft und Zugehörigkeit'
  ]),
  t('senioren','Alter & Pflege','الشيخوخة ورعاية كبار السن','Demografischer Wandel, Pflege, Einsamkeit und die Verantwortung zwischen Generationen.','♡','Hoch','Alter und soziale Versorgung gehören zu den wiederholt berichteten gesellschaftlichen Fragen.',[
    'Eine alternde Gesellschaft: Herausforderung oder Chance?',
    'Pflege zwischen familiärer Verantwortung und staatlicher Aufgabe',
    'Einsamkeit im Alter und Wege zu mehr gesellschaftlicher Teilhabe'
  ]),
  t('sprache','Sprache & Mehrsprachigkeit','اللغة والتعدد اللغوي','Sprachwandel, Mehrsprachigkeit, Akzente und Sprache als Teil der Identität.','▤','Hoch','Mehrsprachigkeit und sprachliche Besonderheiten wurden als konkrete Lesethemen genannt.',[
    'Mehrsprachigkeit: Bereicherung oder Herausforderung?',
    'Wie verändert sich unsere Sprache im digitalen Zeitalter?',
    'Akzent und Identität: Wie stark prägt Sprache unsere Wahrnehmung?'
  ]),
  t('arbeitslos','Arbeitslosigkeit','البطالة','Ursachen, soziale Folgen und Wege zurück in Beschäftigung.','◷','Hoch','Beschäftigung und berufliche Teilhabe ergänzen die wiederkehrenden Arbeitsweltthemen.',[
    'Arbeitslosigkeit als strukturelle Herausforderung',
    'Langzeitarbeitslosigkeit und gesellschaftliche Teilhabe',
    'Weiterbildung als Chance auf dem Arbeitsmarkt'
  ]),

  // MITTLERE PRIORITÄT
  t('ki','Künstliche Intelligenz','الذكاء الاصطناعي','Zwischen Innovation, Verantwortung und menschlicher Autonomie.','✳','Mittel',medium,[
    'KI als Motor des gesellschaftlichen Wandels',
    'Zwischen Effizienz und Kontrollverlust',
    'Wem gehört die Zukunft der Arbeit?'
  ]),
  t('global','Globalisierung','العولمة','Internationale Verflechtung, Lieferketten und kultureller Austausch.','◎','Mittel',medium,[
    'Eine vernetzte Welt mit ungleichen Chancen',
    'Globalisierung und lokale Identität',
    'Lieferketten zwischen Effizienz und Verantwortung'
  ]),
  t('gesund','Gesundheit & Ernährung','الصحة والتغذية','Prävention, Ernährung und gesellschaftliche Einflussfaktoren auf die Gesundheit.','＋','Mittel',medium,[
    'Gesundheit als persönliche und öffentliche Aufgabe',
    'Ernährung zwischen Wissen und Gewohnheit',
    'Psychische Gesundheit im modernen Alltag'
  ]),
  t('sport','Sport & Bewegung','الرياضة والحركة','Sport als Ressource für Gesundheit, Leistung und gesellschaftlichen Zusammenhalt.','↗','Mittel',medium,[
    'Bewegungsmangel als gesellschaftliche Herausforderung',
    'Vereinssport und soziale Integration',
    'Leistungssport zwischen Förderung und Überforderung'
  ]),
  t('wirtschaft','Wirtschaft & Konsum','الاقتصاد والاستهلاك','Kaufentscheidungen, wirtschaftliche Entwicklungen und nachhaltige Wirtschaftsmodelle.','€','Mittel',medium,[
    'Wirtschaftswachstum und ökologische Grenzen',
    'Finanzielle Bildung und gesellschaftliche Teilhabe',
    'Unternehmen zwischen Gewinnorientierung und Verantwortung'
  ]),
  t('forschung','Wissenschaft & Forschung','العلم والبحث','Wissenschaftliche Erkenntnis, Ethik und gesellschaftlicher Fortschritt.','⌬','Mittel',medium,[
    'Wissenschaft zwischen Erkenntnis und Verantwortung',
    'Forschungsethik im technologischen Zeitalter',
    'Vertrauen in wissenschaftliche Expertise'
  ]),
  t('kultur','Kultur & Kunst','الثقافة والفن','Kulturelle Identität, Teilhabe und die Rolle von Kunst und Traditionen.','✧','Mittel',medium,[
    'Kultur als Spiegel gesellschaftlicher Entwicklungen',
    'Kunstförderung: Luxus oder öffentliche Aufgabe?',
    'Traditionen zwischen kulturellem Erbe und modernem Alltag'
  ]),
  t('wohnen','Wohnen & Stadtentwicklung','السكن وتطوير المدن','Wohnraummangel, Wohnqualität und die Gestaltung zukünftiger Städte.','⌂','Mittel',medium,[
    'Wohnen wird zur sozialen Frage',
    'Die Stadt der Zukunft',
    'Bezahlbarer Wohnraum zwischen Markt und Politik'
  ]),
  t('reisen','Reisen & Tourismus','السفر والسياحة','Massentourismus, nachhaltiges Reisen und die Auswirkungen auf lokale Gemeinschaften.','⇢','Mittel','Reisen und Tourismus ergänzen die Vorbereitung auf alltagsnahe und gesellschaftliche Lesetexte.',[
    'Massentourismus: Wirtschaftsfaktor oder Belastung?',
    'Billigflüge und ihre ökologischen sowie sozialen Folgen',
    'Wie nachhaltig kann modernes Reisen sein?'
  ]),
  t('tiere','Tiere & Artenschutz','الحيوانات وحماية الأنواع','Artenschutz, Zoos und die ethischen Grenzen menschlicher Eingriffe in die Natur.','♡','Mittel','Tierschutz und Zoos wurden in offiziellen Übungsmaterialien und Erfahrungsberichten thematisiert.',[
    'Zoos zwischen Artenschutz, Bildung und Wirtschaftlichkeit',
    'Bedrohte Tierarten und die Verantwortung des Menschen',
    'Tierschutz zwischen ethischem Anspruch und Alltag'
  ])
];
