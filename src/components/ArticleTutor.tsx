import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BookOpen, ChevronDown, LoaderCircle, Send, Sparkles } from 'lucide-react';
import { askAi } from '../lib/ai';

type ArticleTutorProps = {
  title: string;
  lead: string;
  articleText: string;
};

export function ArticleTutor({ title, lead, articleText }: ArticleTutorProps) {
  const [expanded, setExpanded] = useState(false);
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState<'ar' | 'de'>('ar');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const requestController = useRef<AbortController | null>(null);

  useEffect(() => () => requestController.current?.abort(), []);

  const submitQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const learnerQuestion = question.trim();
    if (!learnerQuestion || loading) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setError('');
    setAnswer('');
    try {
      const result = await askAi({
        task: 'tutor',
        message: [
          `Meine Frage zum aktuellen Artikel: ${learnerQuestion}`,
          language === 'ar' ? 'Antworte auf Arabisch.' : 'Antworte auf Deutsch auf C1-Niveau.',
          'Beziehe dich ausschließlich auf den bereitgestellten Artikeltext. Belege Erklärungen mit konkreten Aussagen oder Abschnitten aus dem Text. Wenn die Information dort nicht steht oder nicht sicher ableitbar ist, sage das ausdrücklich und erfinde keine Antwort. Trenne Textaussage und eigene Interpretation klar. Bei Sprachfragen darfst du Grammatik und Wortgebrauch anhand der zitierten Textstelle erklären.'
        ].join('\n\n'),
        context: `ARTIKELTITEL: ${title}\nEINLEITUNG: ${lead}\n\nARTIKELTEXT:\n${articleText}`,
        signal: controller.signal
      });
      setAnswer(result);
    } catch (requestError) {
      if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : 'Der Tutor ist momentan nicht erreichbar.');
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setLoading(false);
      }
    }
  };

  return (
    <section className={expanded ? 'article-tutor is-expanded' : 'article-tutor'}>
      <button
        type="button"
        className="article-tutor-toggle"
        aria-expanded={expanded}
        aria-controls="article-tutor-panel"
        onClick={() => setExpanded(value => !value)}
      >
        <span className="article-tutor-icon"><Sparkles aria-hidden="true" /></span>
        <span className="article-tutor-copy">
          <strong>KI-Lernbegleitung zu diesem Artikel</strong>
          <small>Fragen stellen, Abschnitte verstehen und Zusammenhänge klären</small>
        </span>
        <ChevronDown className="article-tutor-chevron" aria-hidden="true" />
      </button>

      <div id="article-tutor-panel" className="article-tutor-panel" hidden={!expanded}>
          <div className="article-tutor-context"><BookOpen aria-hidden="true" /><span>Der Tutor bezieht sich auf „{title}“ und soll fehlende Informationen ausdrücklich kennzeichnen.</span></div>
          <form onSubmit={submitQuestion}>
            <label htmlFor="article-tutor-language">Antwortsprache</label>
            <select id="article-tutor-language" value={language} onChange={event => setLanguage(event.target.value as 'ar' | 'de')}>
              <option value="ar">العربية</option>
              <option value="de">Deutsch (C1)</option>
            </select>
            <label htmlFor="article-tutor-question">Was möchtest du über den Artikel wissen?</label>
            <textarea
              id="article-tutor-question"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              maxLength={1200}
              lang={language}
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              rows={3}
              placeholder="Zum Beispiel: Welche These vertritt der Autor im zweiten Abschnitt?"
              required
            />
            <div className="article-tutor-submit-row">
              <small>{question.length}/1200</small>
              <button type="submit" disabled={loading || !question.trim()}>
                {loading ? <LoaderCircle className="article-tutor-spinner" aria-hidden="true" /> : <Send aria-hidden="true" />}
                {loading ? 'Antwort wird erstellt…' : 'Frage stellen'}
              </button>
            </div>
          </form>
          {error && <p className="article-tutor-error" role="alert">{error}</p>}
          {answer && <div className="article-tutor-answer" aria-live="polite"><strong>Antwort des Tutors</strong><p lang={language} dir="auto">{answer}</p></div>}
      </div>
    </section>
  );
}
