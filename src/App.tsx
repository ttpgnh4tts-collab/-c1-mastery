import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight, ArrowUpRight, BookOpen, Bookmark, Brain, BriefcaseBusiness,
  Check, ChevronRight, Clock3, GraduationCap, LayoutDashboard, Library,
  Menu, Moon, Search, Sparkles, Sun, Target, X
} from 'lucide-react';
import { topics, type Topic } from './topics';
import { digitalArticle } from './articles/digitalisierung-01';
import { digitalArticle2 } from './articles/digitalisierung-02';
import { digitalArticle3 } from './articles/digitalisierung-03';
import { generatedArticles } from './articles/generated';
import { InteractiveSentence } from './components/InteractiveSentence';
import { ArticleTutor } from './components/ArticleTutor';
import { languageItems } from './data/languageItems';
import { languageExercises } from './data/languageExercises';

type View = 'home' | 'library' | 'topic' | 'article' | 'words' | 'language' | 'about' | 'privacy';
type Theme = 'light' | 'dark';
type AppRoute =
  | { view: 'home' | 'library' | 'words' | 'language' | 'about' | 'privacy' }
  | { view: 'topic'; topicId: string }
  | { view: 'article'; topicId: string; articleIndex: number };

function routeFromUrl(fallback: AppRoute): AppRoute {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  if (view === 'home' || view === 'library' || view === 'words' || view === 'language' || view === 'about' || view === 'privacy') return { view };
  if (view === 'topic') {
    const topicId = params.get('topic') || '';
    if (topics.some(topic => topic.id === topicId)) return { view: 'topic', topicId };
  }
  if (view === 'article') {
    const topicId = params.get('topic') || 'digital';
    const articleIndex = Number(params.get('article'));
    const topic = topics.find(item => item.id === topicId);
    if (topic && Number.isInteger(articleIndex) && articleIndex >= 0 && articleIndex < topic.articles.length) {
      return { view: 'article', topicId, articleIndex };
    }
  }
  return fallback;
}

type SentenceSegmenter = new (locales?: string | string[], options?: { granularity: 'sentence' }) => {
  segment(input: string): Iterable<{ segment: string }>;
};

function splitGermanSentences(text: string): string[] {
  const Segmenter = (Intl as unknown as { Segmenter?: SentenceSegmenter }).Segmenter;
  if (Segmenter) {
    const segmenter = new Segmenter('de', { granularity: 'sentence' });
    return Array.from(segmenter.segment(text), item => item.segment.trim()).filter(Boolean);
  }

  // Fallback for older browsers: keep common German abbreviations intact.
  return (text.match(/(?:[^.!?]|\b(?:z\.\s?B|d\.\s?h|u\.\s?a|bzw|usw)\.)+[.!?]+|[^.!?]+$/gi) || [text])
    .map(sentence => sentence.trim())
    .filter(Boolean);
}

function routeUrl(route: AppRoute): string {
  const url = new URL(window.location.href);
  ['view', 'topic', 'article'].forEach(key => url.searchParams.delete(key));
  url.searchParams.set('view', route.view);
  if (route.view === 'topic' || route.view === 'article') url.searchParams.set('topic', route.topicId);
  if (route.view === 'article') url.searchParams.set('article', String(route.articleIndex));
  url.hash = '';
  return url.pathname + url.search;
}
type QuizResult = { answers: Record<number, number>; score: number; total: number; completedAt: string };
type QuizAttempt = QuizResult & { articleId: string };
type WordReview = { dueAt: number; repetitions: number; lastGrade?: 'again' | 'hard' | 'good' | 'easy' };
type VocabularyDetail = { word: string; type: string; meaning: string; example: string; translation: string; plural?: string; genitive?: string; verbForms?: string; preposition?: string; case?: string; collocations?: string[] };
type ProgressData = {
  completedArticles: string[];
  quizResults: Record<string, QuizResult>;
  quizAttempts: QuizAttempt[];
  discussionAnswers: Record<string, string>;
  lastOpenedArticle: { topicId: string; articleIndex: number; articleId: string } | null;
};

const PROGRESS_KEY = 'c1-mastery-progress-v1';
const THEME_KEY = 'c1-mastery-theme';
const BOOKMARKS_KEY = 'c1-mastery-bookmarked-articles-v1';
const emptyProgress = (): ProgressData => ({ completedArticles: [], quizResults: {}, quizAttempts: [], discussionAnswers: {}, lastOpenedArticle: null });

function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return emptyProgress();
    const completedArticles: string[] = Array.isArray(value.completedArticles)
      ? (value.completedArticles as unknown[]).filter((item): item is string => typeof item === 'string')
      : [];
    const quizResults: Record<string, QuizResult> = {};
    if (value.quizResults && typeof value.quizResults === 'object' && !Array.isArray(value.quizResults)) {
      for (const [id, result] of Object.entries(value.quizResults)) {
        if (!result || typeof result !== 'object') continue;
        const item = result as Record<string, unknown>;
        if (!item.answers || typeof item.answers !== 'object' || Array.isArray(item.answers) || !Number.isInteger(item.score) || !Number.isInteger(item.total) || (item.total as number) < 1 || (item.score as number) < 0 || (item.score as number) > (item.total as number)) continue;
        const answers: Record<number, number> = {};
        for (const [key, answer] of Object.entries(item.answers as Record<string, unknown>)) {
          const index = Number(key);
          if (Number.isInteger(index) && index >= 0 && index < (item.total as number) && Number.isInteger(answer) && (answer as number) >= 0) answers[index] = answer as number;
        }
        quizResults[id] = {
          answers,
          score: item.score as number,
          total: item.total as number,
          completedAt: typeof item.completedAt === 'string' ? item.completedAt : ''
        };
      }
    }
    const quizAttempts: QuizAttempt[] = Array.isArray(value.quizAttempts)
      ? value.quizAttempts.flatMap((attempt: unknown) => {
          if (!attempt || typeof attempt !== 'object') return [];
          const item = attempt as Record<string, unknown>;
          if (typeof item.articleId !== 'string' || !item.answers || typeof item.answers !== 'object' || Array.isArray(item.answers) || !Number.isInteger(item.score) || !Number.isInteger(item.total) || (item.total as number) < 1 || (item.score as number) < 0 || (item.score as number) > (item.total as number)) return [];
          const answers: Record<number, number> = {};
          for (const [key, answer] of Object.entries(item.answers as Record<string, unknown>)) {
            const index = Number(key);
            if (Number.isInteger(index) && index >= 0 && index < (item.total as number) && Number.isInteger(answer) && (answer as number) >= 0) answers[index] = answer as number;
          }
          return [{ articleId: item.articleId, answers, score: item.score as number, total: item.total as number, completedAt: typeof item.completedAt === 'string' ? item.completedAt : '' }];
        })
      : Object.entries(quizResults).map(([articleId, result]) => ({ articleId, ...result }));
    const discussionAnswers: Record<string, string> = {};
    if (value.discussionAnswers && typeof value.discussionAnswers === 'object' && !Array.isArray(value.discussionAnswers)) {
      for (const [id, answer] of Object.entries(value.discussionAnswers)) {
        if (typeof answer === 'string') discussionAnswers[id] = answer;
      }
    }
    const last = value.lastOpenedArticle;
    const lastTopic = last && typeof last.topicId === 'string'
      ? topics.find(topic => topic.id === last.topicId)
      : undefined;
    const validLast = lastTopic && Number.isInteger(last.articleIndex)
      && last.articleIndex >= 0 && last.articleIndex < lastTopic.articles.length
      && last.articleId === lastTopic.id + '-' + last.articleIndex
      ? { topicId: lastTopic.id, articleIndex: last.articleIndex, articleId: last.articleId }
      : null;
    return { completedArticles: [...new Set(completedArticles)], quizResults, quizAttempts, discussionAnswers, lastOpenedArticle: validLast };
  } catch {
    return emptyProgress();
  }
}

function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* use the system preference */ }
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const topicImages: Record<string, string> = {
  digital: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85',
  ki: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85',
  klima: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=85',
  bildung: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=85',
  arbeit: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85',
  arbeitslos: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85',
  global: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=85',
  gesund: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=85',
  sport: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85',
  psyche: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=900&q=85',
  familie: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=85',
  gesellschaft: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85',
  migration: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85',
  politik: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=85',
  wirtschaft: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85',
  medien: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85',
  forschung: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=85',
  kultur: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=900&q=85',
  mobil: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=900&q=85',
  wohnen: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85',
  werbung: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=85',
  senioren: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85',
  sprache: 'https://images.unsplash.com/photo-1455390582262-044c42f1e2b8?auto=format&fit=crop&w=900&q=85',
  reisen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85',
  tiere: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=900&q=85'
};
const editorialFallbackImage = 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1400&q=88';

function topicIcon(topic: Topic) {
  const icons: Record<string, ReactNode> = {
    digital: <BookOpen />, ki: <Brain />, klima: <Sparkles />, bildung: <GraduationCap />,
    arbeit: <BriefcaseBusiness />, arbeitslos: <Target />, global: <ArrowUpRight />,
    gesund: <Target />, sport: <ArrowUpRight />, psyche: <Brain />, familie: <Bookmark />,
    gesellschaft: <Library />, migration: <ArrowRight />, politik: <Target />,
    wirtschaft: <BriefcaseBusiness />, medien: <BookOpen />, forschung: <Sparkles />,
    kultur: <Bookmark />, mobil: <ArrowUpRight />, wohnen: <Library />,
    werbung: <Sparkles />, senioren: <Target />, sprache: <BookOpen />,
    reisen: <ArrowUpRight />, tiere: <Bookmark />
  };
  return icons[topic.id] || <BookOpen />;
}

export default function App() {
  const initialProgress = loadProgress();
  const savedRoute: AppRoute = initialProgress.lastOpenedArticle
    ? { view: 'article', topicId: initialProgress.lastOpenedArticle.topicId, articleIndex: initialProgress.lastOpenedArticle.articleIndex }
    : { view: 'home' };
  const initialRoute = routeFromUrl(savedRoute);
  const initialArticleId = initialRoute.view === 'article' ? `${initialRoute.topicId}-${initialRoute.articleIndex}` : null;
  const [progress, setProgress] = useState<ProgressData>(initialProgress);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]');
      return Array.isArray(value) ? [...new Set(value.filter((item: unknown): item is string => typeof item === 'string'))] : [];
    } catch { return []; }
  });
  const [view, setView] = useState<View>(initialRoute.view);
  const [active, setActive] = useState<Topic>(
    topics.find(topic => topic.id === ('topicId' in initialRoute ? initialRoute.topicId : '')) ||
    topics.find(topic => topic.id === initialProgress.lastOpenedArticle?.topicId) || topics[0]
  );
  const [articleIndex, setArticleIndex] = useState(initialRoute.view === 'article'
    ? initialRoute.articleIndex
    : initialProgress.lastOpenedArticle?.articleIndex ?? 0);
  const [query, setQuery] = useState('');
  const [wordQuery, setWordQuery] = useState('');
  const [languageQuery, setLanguageQuery] = useState('');
  const [languageCategory, setLanguageCategory] = useState('Alle');
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [exerciseChoice, setExerciseChoice] = useState<number | null>(null);
  const [exerciseChecked, setExerciseChecked] = useState(false);
  const [exerciseScore, setExerciseScore] = useState(0);
  const [exerciseStats, setExerciseStats] = useState<{attempts:number;best:number;lastScore:number;lastTotal:number;lastAt:number|null}>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('c1-mastery-language-exercises-v1') || '{}');
      const validCount = (candidate: unknown, maximum: number) =>
        typeof candidate === 'number' && Number.isFinite(candidate)
          ? Math.min(maximum, Math.max(0, Math.floor(candidate)))
          : 0;
      const lastTotal = validCount(value?.lastTotal, languageExercises.length);
      const lastScore = validCount(value?.lastScore, lastTotal);
      const storedLastAt = value?.lastAt;
      return {
        attempts: validCount(value?.attempts, Number.MAX_SAFE_INTEGER),
        best: validCount(value?.best, languageExercises.length),
        lastScore,
        lastTotal,
        lastAt: typeof storedLastAt === 'number' && Number.isFinite(storedLastAt) && storedLastAt > 0 && storedLastAt <= Date.now() ? storedLastAt : null
      };
    } catch { return {attempts:0,best:0,lastScore:0,lastTotal:0,lastAt:null}; }
  });
  const currentLanguageExercise = languageExercises[exerciseIndex];


  const [wordReviews, setWordReviews] = useState<Record<string, WordReview>>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('c1-mastery-word-reviews-v1') || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch { return {}; }
  });
  const [words, setWords] = useState<string[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('c1-mastery-words') || '[]');
      return Array.isArray(value) ? value.filter((item: unknown): item is string => typeof item === 'string') : [];
    } catch { return []; }
  });
  const [mobileMenu, setMobileMenu] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>(() =>
    initialArticleId ? initialProgress.quizResults[initialArticleId]?.answers || {} : {}
  );
  const [checked, setChecked] = useState(() =>
    Boolean(initialArticleId && initialProgress.quizResults[initialArticleId])
  );
  const [theme, setTheme] = useState<Theme>(loadTheme);

  const done = progress.completedArticles;
  const plannedArticles = topics.reduce((total, topic) => total + topic.articles.length, 0);
  const availableArticles = topics.reduce((total, topic) => total + (topic.id === 'digital' ? 3 : (generatedArticles[topic.id]?.length || 0)), 0);
  const completedAvailableArticles = done.filter(id => {
    const [topicId, rawIndex] = id.split('-');
    const index = Number(rawIndex);
    return Number.isInteger(index) && (topicId === 'digital' ? index >= 0 && index < 3 : Boolean(generatedArticles[topicId]?.[index]));
  }).length;
  const completion = availableArticles ? Math.round(completedAvailableArticles / availableArticles * 100) : 0;
  const quizAttempts = progress.quizAttempts;
  // Keep legacy records intact, but only count attempts for articles that are
  // currently part of the learning library in dashboard statistics.
  const reportableQuizAttempts = quizAttempts.filter(attempt => {
    const separator = attempt.articleId.lastIndexOf('-');
    if (separator < 1) return false;
    const topicId = attempt.articleId.slice(0, separator);
    const articleIndex = Number(attempt.articleId.slice(separator + 1));
    const topic = topics.find(item => item.id === topicId);
    if (!topic || !Number.isInteger(articleIndex) || articleIndex < 0 || articleIndex >= topic.articles.length) return false;
    return topicId === 'digital' ? articleIndex < 3 : Boolean(generatedArticles[topicId]?.[articleIndex]);
  });
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weeklyLearningUnits = new Set(
    reportableQuizAttempts
      .filter(attempt => {
        const completedAt = Date.parse(attempt.completedAt);
        return Number.isFinite(completedAt) && completedAt >= weekStart.getTime() && completedAt <= Date.now();
      })
      .map(attempt => attempt.articleId)
  ).size;
  const weeklyGoalProgress = Math.min(5, weeklyLearningUnits);
  const quizAverage = reportableQuizAttempts.length
    ? Math.round(reportableQuizAttempts.reduce((sum, attempt) => sum + (attempt.total ? attempt.score / attempt.total * 100 : 0), 0) / reportableQuizAttempts.length)
    : 0;
  const quizPassed = reportableQuizAttempts.filter(attempt => attempt.total > 0 && attempt.score / attempt.total >= 0.6).length;
  const recentAttempts = [...reportableQuizAttempts].reverse().slice(0, 5);
  const savedWordDetails = useMemo(() => {
    const allArticles = [digitalArticle, digitalArticle2, digitalArticle3, ...Object.values(generatedArticles).flat()];
    const vocabulary: VocabularyDetail[] = allArticles.flatMap(article => article.vocabulary as VocabularyDetail[]);
    const normalizedQuery = wordQuery.trim().toLocaleLowerCase('de');
    return [...words]
      .sort((a, b) => a.localeCompare(b, 'de'))
      .filter(word => !normalizedQuery || word.toLocaleLowerCase('de').includes(normalizedQuery))
      .map(word => ({ word, detail: vocabulary.find(item => item.word.toLocaleLowerCase('de') === word.toLocaleLowerCase('de')) }));
  }, [words, wordQuery]);
  const dueReviewWords = useMemo(
    () => words.filter(word => {
      const review = wordReviews[word];
      // Malformed legacy review dates must never hide a saved word indefinitely.
      return !review || typeof review.dueAt !== 'number' || !Number.isFinite(review.dueAt) || review.dueAt <= Date.now();
    }),
    [words, wordReviews]
  );
  const currentReviewWord = dueReviewWords[0];
  const currentReviewDetail: VocabularyDetail | undefined = currentReviewWord
    ? savedWordDetails.find(item => item.word === currentReviewWord)?.detail
      || ([...digitalArticle.vocabulary, ...digitalArticle2.vocabulary, ...digitalArticle3.vocabulary, ...Object.values(generatedArticles).flat().flatMap(article => article.vocabulary)] as VocabularyDetail[]).find(item => item.word.toLocaleLowerCase('de') === currentReviewWord.toLocaleLowerCase('de'))
    : undefined;
  const filteredTopics = useMemo(
    () => topics.filter(topic => (topic.title + topic.ar + topic.desc).toLowerCase().includes(query.toLowerCase())),
    [query]
  );
  const currentArticle = active.id === 'digital'
    ? (articleIndex === 1 ? digitalArticle2 : articleIndex === 2 ? digitalArticle3 : digitalArticle)
    : (generatedArticles[active.id]?.[articleIndex] || digitalArticle);
  const articleTutorContext = currentArticle.sections
    .map(section => `${section.heading}\n${section.text}`)
    .join('\n\n')
    .slice(0, 8_500);

  useEffect(() => {
    try { localStorage.setItem('c1-mastery-words', JSON.stringify(words)); } catch { /* storage may be unavailable */ }
  }, [words]);
  
  useEffect(() => {
    try { localStorage.setItem('c1-mastery-word-reviews-v1', JSON.stringify(wordReviews)); } catch { /* storage may be unavailable */ }
  }, [wordReviews]);
  useEffect(() => {
    try { localStorage.setItem('c1-mastery-language-exercises-v1', JSON.stringify(exerciseStats)); } catch { /* storage may be unavailable */ }
  }, [exerciseStats]);


  useEffect(() => {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch { /* storage may be unavailable */ }
  }, [progress]);

  useEffect(() => {
    try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarkedArticles)); } catch { /* storage may be unavailable */ }
  }, [bookmarkedArticles]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage may be unavailable */ }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    metaTheme?.setAttribute('content', theme === 'dark' ? '#111A15' : '#F7F6F0');
  }, [theme]);

  const currentRoute = (): AppRoute => {
    if (view === 'topic') return { view: 'topic', topicId: active.id };
    if (view === 'article') return { view: 'article', topicId: active.id, articleIndex };
    return { view };
  };

  const applyRoute = (route: AppRoute, scrollToTop = true, restoreScrollY = 0, sourceProgress: ProgressData = progress) => {
    setView(route.view);
    setMobileMenu(false);
    if (route.view === 'topic' || route.view === 'article') {
      const topic = topics.find(item => item.id === route.topicId);
      if (topic) setActive(topic);
    }
    if (route.view === 'article') {
      const articleId = `${route.topicId}-${route.articleIndex}`;
      const savedQuiz = sourceProgress.quizResults[articleId];
      setArticleIndex(route.articleIndex);
      setAnswers(savedQuiz?.answers || {});
      setChecked(Boolean(savedQuiz));
    }
    window.requestAnimationFrame(() => {
      if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
      else window.scrollTo({ top: restoreScrollY, behavior: 'auto' });
    });
  };

  const navigateTo = (route: AppRoute, replace = false) => {
    const current = currentRoute();
    const currentUrl = routeUrl(current);
    const nextUrl = routeUrl(route);
    if (currentUrl === nextUrl) {
      applyRoute(route);
      return;
    }
    if (replace) {
      const previousUrl = window.history.state?.previousUrl ?? null;
      window.history.replaceState(
        { c1Mastery: true, route, previousUrl, scrollY: 0 },
        '',
        nextUrl
      );
    } else {
      window.history.replaceState(
        { ...(window.history.state || {}), c1Mastery: true, route: current, scrollY: window.scrollY },
        '',
        currentUrl
      );
      window.history.pushState(
        { c1Mastery: true, route, previousUrl: currentUrl, scrollY: 0 },
        '',
        nextUrl
      );
    }
    applyRoute(route);
  };

  const goBack = (fallback: AppRoute) => {
    if (window.history.state?.c1Mastery && window.history.state?.previousUrl) {
      window.history.back();
    } else {
      navigateTo(fallback, true);
    }
  };

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const initialUrl = routeUrl(initialRoute);
    window.history.replaceState(
      { ...(window.history.state || {}), c1Mastery: true, route: initialRoute, previousUrl: null, scrollY: window.scrollY },
      '',
      initialUrl
    );
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const latestProgress = loadProgress();
      const fallback: AppRoute = latestProgress.lastOpenedArticle
        ? { view: 'article', topicId: latestProgress.lastOpenedArticle.topicId, articleIndex: latestProgress.lastOpenedArticle.articleIndex }
        : { view: 'home' };
      const route = routeFromUrl(fallback);
      const savedScrollY = typeof event.state?.scrollY === 'number' ? event.state.scrollY : 0;
      applyRoute(route, false, savedScrollY, latestProgress);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [progress]);

  const openTopic = (topic: Topic) => navigateTo({ view: 'topic', topicId: topic.id });

  const openArticle = (topic: Topic, index: number) => {
    const isAvailable = topic.id === 'digital'
      ? index >= 0 && index <= 2
      : Boolean(generatedArticles[topic.id]?.[index]);
    if (!isAvailable) return;
    const articleId = `${topic.id}-${index}`;
    setProgress(previous => ({
      ...previous,
      lastOpenedArticle: { topicId: topic.id, articleIndex: index, articleId }
    }));
    navigateTo({ view: 'article', topicId: topic.id, articleIndex: index });
  };

  const resumeLearning = () => {
    const last = progress.lastOpenedArticle;
    if (last) {
      const topic = topics.find(item => item.id === last.topicId);
      if (topic) { openArticle(topic, last.articleIndex); return; }
    }
    openTopic(topics[0]);
  };

  const toggleTheme = () => setTheme(previous => previous === 'light' ? 'dark' : 'light');
  const pageTitle = view === 'home' ? 'Übersicht'
    : view === 'library' ? 'Themenbibliothek'
    : view === 'words' ? 'Mein Wortschatz'
    : view === 'language' ? 'Redemittel & Grammatik'
    : view === 'about' ? 'Über C1 Mastery'
    : view === 'privacy' ? 'Datenschutz & Transparenz'
    : view === 'article' ? 'Leseeinheit'
    : active.title;

  useEffect(() => {
    const title = view === 'article'
      ? `${currentArticle.title} | C1 Mastery`
      : view === 'topic'
        ? `${active.title} | Themen auf C1-Niveau | C1 Mastery`
        : `${pageTitle} | C1 Mastery`;
    const description = view === 'article'
      ? currentArticle.lead
      : view === 'topic'
        ? active.desc
        : view === 'library'
          ? 'Entdecke anspruchsvolle Lesetexte und Themenfelder zum Deutschlernen auf C1-Niveau.'
          : view === 'words'
            ? 'Verwalte deinen persönlichen deutschen Wortschatz und wiederhole gespeicherte Wörter.'
            : view === 'language'
              ? 'Trainiere Redemittel, Grammatik und differenzierten Ausdruck auf C1-Niveau.'
              : view === 'privacy'
                ? 'Transparente Übersicht über lokale Speicherung und KI-Datenflüsse in C1 Mastery.'
                : view === 'about'
                  ? 'Lerne C1 Mastery kennen: Lesetexte, Wortschatz, Übersetzungen und KI-Lernbegleitung.'
                  : 'C1 Mastery – dein Lernraum für deutsche Lesetexte, Wortschatz und Leseverständnis auf C1-Niveau.';
    document.title = title;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', window.location.href);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href;
  }, [view, active.id, articleIndex, currentArticle.title, currentArticle.lead, pageTitle, active.desc, active.title]);

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className={mobileMenu ? 'sidebar sidebar-open' : 'sidebar'}>
        <div className="brand">
          <a className="brand-link" href="#" onClick={event => { event.preventDefault(); navigateTo({ view: 'home' }); }}>
            <span className="brand-mark">C<span>1</span></span>
            <span className="brand-copy"><strong>C1 Mastery</strong><small>DEUTSCH · C1 LERNRAUM</small></span>
          </a>
          <button className="mobile-close icon-button" aria-label="Menü schließen" onClick={() => setMobileMenu(false)}><X /></button>
        </div>

        <div className="sidebar-label">LERNBEREICH</div>
        <nav className="main-nav" aria-label="Hauptnavigation">
          <button className={view === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => navigateTo({ view: 'home' })}>
            <LayoutDashboard /><span>Dashboard</span>
          </button>
          <button className={view === 'library' || view === 'topic' ? 'nav-item active' : 'nav-item'} onClick={() => navigateTo({ view: 'library' })}>
            <Library /><span>Themenbibliothek</span><em>{topics.length}</em>
          </button>
          <button className={view === 'words' ? 'nav-item active' : 'nav-item'} onClick={() => navigateTo({ view: 'words' })}>
            <Bookmark /><span>Mein Wortschatz</span><em>{words.length}</em>
          </button>
          <button className={view === 'language' ? 'nav-item active' : 'nav-item'} onClick={() => navigateTo({ view: 'language' })}>
            <Brain /><span>Redemittel & Grammatik</span><em>{languageItems.length}</em>
          </button>
        </nav>

        <div className="sidebar-progress">
          <div className="progress-orbit" style={{ background: `conic-gradient(var(--accent) ${completion * 3.6}deg, var(--line) 0deg)` }}><span>{completion}%</span></div>
          <div><strong>Dein Lernziel</strong><p>Schritt für Schritt zu sicherem C1-Deutsch.</p></div>
          <div className="progress-track"><i style={{ width: completion + '%' }} /></div>
          <small>{completedAvailableArticles}{' von '}{availableArticles}{' verfügbaren Artikeln abgeschlossen'}</small>
        </div>

        <div className="sidebar-footer">
          <div className="profile-avatar">E</div>
          <div className="profile-copy"><strong>Mein Lernprofil</strong><small>B2 → C1 Journey</small></div>
          <span className="status-dot" />
        </div>
      </aside>

      {mobileMenu && <button className="sidebar-scrim" aria-label="Menü schließen" onClick={() => setMobileMenu(false)} />}

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" aria-label="Menü öffnen" onClick={() => setMobileMenu(true)}><Menu /></button>
            <div className="breadcrumbs"><span>C1 MASTERY</span><ChevronRight /><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <nav className="reference-top-nav" aria-label="Hauptnavigation">
              <button className={view === 'home' ? 'active' : ''} onClick={() => navigateTo({ view: 'home' })}><LayoutDashboard />Dashboard</button>
              <button className={view === 'library' || view === 'topic' ? 'active' : ''} onClick={() => navigateTo({ view: 'library' })}><Library />Themen</button>
              <button className={view === 'words' ? 'active' : ''} onClick={() => navigateTo({ view: 'words' })}><Bookmark />Wörter</button>
              <button className={view === 'language' ? 'active' : ''} onClick={() => navigateTo({ view: 'language' })}><Brain />Redemittel</button>
            </nav>
            <button className="theme-toggle icon-button" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'} title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>

        <main className="page-content">
          {view === 'home' && (
            <div className="reference-dashboard">
              <section className="reference-welcome">
                <div className="reference-welcome-copy">
                  <span className="eyebrow">WILLKOMMEN BEI C1 MASTERY</span>
                  <h1>Guten Abend!</h1>
                  <h2>Dein Weg zu C1 beginnt hier.</h2>
                  <p><span className="welcome-rule" />منصة متكاملة لتطوير مهاراتك في اللغة الألمانية حتى مستوى C1.</p>
                </div>
                <img src="/images/hero-germany.svg" alt="" aria-hidden="true" />
              </section>

              <div className="reference-dashboard-grid">
                <div className="reference-main-column">
                  <section className="reference-panel continue-panel">
                    <div className="reference-panel-heading"><h2><span className="heading-icon play-icon">▶</span>Weiterlernen</h2></div>
                    <div className="continue-content">
                      <img src="/images/reference-city-card.svg" alt="" />
                      <div className="continue-details">
                        <span className="eyebrow">THEMA · C1 LESETRAINING</span>
                        <h3>{progress.lastOpenedArticle ? (topics.find(t => t.id === progress.lastOpenedArticle?.topicId)?.articles[progress.lastOpenedArticle?.articleIndex || 0] || 'Dein letzter Artikel') : 'Starte deine C1-Reise'}</h3>
                        <p>{progress.lastOpenedArticle ? 'Setze deine letzte Lerneinheit genau dort fort, wo du aufgehört hast.' : 'Wähle ein Thema und beginne mit deinem ersten anspruchsvollen Artikel.'}</p>
                        <div className="continue-progress"><b>{progress.lastOpenedArticle ? 'Zuletzt geöffnet' : 'Noch nicht begonnen'}</b></div>
                        <button className="button-primary" onClick={resumeLearning}>{progress.lastOpenedArticle ? 'Weiterlesen' : 'Jetzt starten'} <ArrowRight /></button>
                      </div>
                      <button
                        className={`save-continue icon-button${progress.lastOpenedArticle && bookmarkedArticles.includes(progress.lastOpenedArticle.articleId) ? ' is-saved' : ''}`}
                        aria-label={progress.lastOpenedArticle && bookmarkedArticles.includes(progress.lastOpenedArticle.articleId) ? 'Lesezeichen entfernen' : 'Artikel als Lesezeichen speichern'}
                        aria-pressed={Boolean(progress.lastOpenedArticle && bookmarkedArticles.includes(progress.lastOpenedArticle.articleId))}
                        disabled={!progress.lastOpenedArticle}
                        onClick={() => {
                          const articleId = progress.lastOpenedArticle?.articleId;
                          if (!articleId) return;
                          setBookmarkedArticles(current => current.includes(articleId)
                            ? current.filter(id => id !== articleId)
                            : [...current, articleId]);
                        }}
                      ><Bookmark fill={progress.lastOpenedArticle && bookmarkedArticles.includes(progress.lastOpenedArticle.articleId) ? 'currentColor' : 'none'} /></button>
                    </div>
                  </section>

                  <section className="reference-topics-section">
                    <div className="reference-section-heading"><h2><span className="heading-icon">▱</span>Themenübersicht</h2><button className="text-link" onClick={() => navigateTo({ view: 'library' })}>Alle Themen ansehen <ArrowRight /></button></div>
                    <div className="reference-topic-grid">
                      {topics.slice(0,4).map((topic,index) => <button className="reference-topic-card" key={topic.id} onClick={() => openTopic(topic)}>
                        <span className="reference-topic-photo" style={{ backgroundPosition: `${index * 33.333}% center` }} aria-hidden="true" />
                        <strong>{topic.title}</strong><small>3 Artikel · Wortschatz · Übungen</small>
                        <span className="reference-topic-progress"><i style={{width: (done.filter(id => id.startsWith(topic.id + '-')).length / 3 * 100) + '%'}} /></span>
                      </button>)}
                    </div>
                  </section>
                </div>

                <aside className="reference-side-column">
                  <section className="reference-panel weekly-panel">
                    <h2><span className="heading-icon">◎</span>Dein Wochenziel</h2>
                    <p className="weekly-count">{weeklyGoalProgress} von 5 Artikeln mit Quiz diese Woche</p>
                    <div className="weekly-dots">{Array.from({length:5},(_,i)=><span className={i < weeklyGoalProgress ? 'is-done' : ''} key={i}>{i < weeklyGoalProgress ? '✓' : ''}</span>)}</div>
                    <div className="weekly-message"><span>🏆</span><p>Gezählt werden unterschiedliche Artikel, zu denen du diese Woche ein Quiz abgeschlossen hast.</p></div>
                  </section>
                  <section className="reference-panel today-panel">
                    <h2><span className="heading-icon">▢</span>Dein Lernstand</h2>
                    <ul>
                      <li><span className="task-check">{words.length >= 10 ? '✓' : ''}</span>Mindestens 10 Wörter gespeichert</li>
                      <li><span className="task-check">{progress.completedArticles.length > 0 ? '✓' : ''}</span>Mindestens einen Artikel abgeschlossen</li>
                      <li><span className="task-check">{quizAttempts.length > 0 ? '✓' : ''}</span>Mindestens einen Quizversuch gespeichert</li>
                      <li><span className="task-check">{exerciseStats.attempts > 0 ? '✓' : ''}</span>Redemittel-Übung abgeschlossen</li>
                    </ul>
                  </section>
                  <section className="reference-mini-progress"><span>DEIN FORTSCHRITT</span><strong>{completion}%</strong><div><i style={{width: completion + '%'}} /></div><small>{completedAvailableArticles}{' Artikel abgeschlossen'}</small></section>
                </aside>
              </div>
            </div>
          )}
          {view === 'library' && (
            <>
              <section className="library-editorial-hero">
                <div className="library-editorial-copy"><span className="eyebrow">DEIN C1-LERNBEREICH</span><h1>Themen entdecken.</h1><p>Vertiefe dein Wissen mit anspruchsvollen Texten, präzisem Wortschatz und vielseitigen Perspektiven.</p><span className="library-topic-count"><strong>{topics.length}</strong> Themenwelten · <strong>{topics.length * 3}</strong> Lernperspektiven</span></div>
                <img src={topicImages.bildung} alt="" aria-hidden="true" />
              </section>
              <div className="priority-disclaimer"><strong>So ist die Priorität gemeint:</strong> Die Einstufung beruht auf öffentlich geteilten Prüfungserfahrungen und wiederkehrenden Themenfeldern. Sie ist keine offizielle telc-Statistik und keine Garantie für kommende Prüfungen.</div>
              <div className="library-toolbar">
                <label className="search-field"><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Thema oder Stichwort suchen …" /><kbd>{filteredTopics.length} / {topics.length}</kbd></label>
                <span className="toolbar-note">ALLE TEXTE AUF C1-NIVEAU</span>
              </div>
              <section className="topic-grid library-grid">
                {filteredTopics.map(topic => <TopicCard key={topic.id} topic={topic} number={topics.findIndex(item => item.id === topic.id) + 1} total={topics.length} done={done.filter(id => id.startsWith(topic.id)).length} onClick={() => openTopic(topic)} />)}
                {filteredTopics.length === 0 && <div className="empty-state"><Search /><strong>Keine Themen gefunden</strong><p>Versuche einen anderen Suchbegriff.</p></div>}
              </section>
            </>
          )}

          {view === 'topic' && (
            <>
              <button className="back-link" onClick={() => goBack({ view: 'library' })}>← Zur Themenbibliothek</button>
              <section className="topic-hero topic-hero-editorial">
                <img className="topic-hero-photo" src={topicImages[active.id] || editorialFallbackImage} alt="" />
                <div className="topic-hero-icon">{topicIcon(active)}</div>
                <span className="eyebrow">THEMENBEREICH / C1</span>
                <h1>{active.title}</h1><p>{active.desc}</p>
                <div className={'topic-priority-panel ' + (active.priority === 'Sehr hoch' ? 'priority-very-high' : active.priority === 'Hoch' ? 'priority-high' : 'priority-medium')}><strong>{active.priority === 'Sehr hoch' ? 'Sehr hohe Priorität' : active.priority === 'Hoch' ? 'Hohe Priorität' : 'Mittlere Priorität'}</strong>{' '}<span>{active.priorityNote}</span></div>
                <div className="topic-meta"><span><BookOpen /> {active.articles.length} Artikel</span><span><GraduationCap /> Niveau C1</span><span><Clock3 /> ca. 30–50 Min.</span></div>
                <div className="topic-progress-line"><span style={{ width: Math.min(100, done.filter(id => id.startsWith(active.id)).length / active.articles.length * 100) + '%' }} /></div>
              </section>

              <section className="section-heading article-list-heading"><div><span className="eyebrow">DREI PERSPEKTIVEN</span><h2>Artikel in diesem Thema</h2></div></section>
              <section className="article-list">
                {active.articles.map((title, index) => {
                  const id = active.id + '-' + index;
                  const isDone = done.includes(id);
                  const available = active.id === 'digital' || Boolean(generatedArticles[active.id]?.[index]);
                  return (
                    <article className={available ? 'article-row available' : 'article-row unavailable'} key={id}>
                      <div className="article-number">0{index + 1}</div>
                      <div className="article-row-content"><span className="eyebrow">{isDone ? 'ABGESCHLOSSEN' : 'ARTIKEL ' + (index + 1) + ' · C1-WORTSCHATZ'}</span><h3>{title}</h3><p>{['Gesellschaftliche und persönliche Perspektive','Chancen, Risiken und kritische Einordnung','Zukunftsszenarien und strukturelle Veränderungen'][index]}</p><div className="article-tags"><span><Clock3 /> {available ? (active.id === 'digital' ? 18 : 12) : 'Demnächst verfügbar'}{available ? ' Min.' : ''}</span>{isDone && <span className="done-tag"><Check /> Abgeschlossen</span>}</div></div>
                      <button className="round-arrow" disabled={!available} aria-label={available ? 'Artikel öffnen' : 'Demnächst verfügbar'} onClick={() => openArticle(active, index)}><ArrowRight /></button>
                    </article>
                  );
                })}
              </section>
              <div className="bottom-callout"><span className="callout-icon"><Sparkles /></span><div><strong>Unser Lernprinzip</strong><p>Drei unterschiedliche Perspektiven helfen dir, komplexe Inhalte zu verstehen und differenziert darüber zu argumentieren.</p></div></div>
            </>
          )}

          {view === 'article' && (
            <>
              <div className="mobile-reader-toolbar">
                <button type="button" onClick={() => goBack({ view: 'topic', topicId: active.id })} aria-label="Zurück"><ChevronRight className="reader-back-icon" /></button>
                <span>{'Artikel '}{String(articleIndex + 1).padStart(2, '0')}{' von '}{active.articles.length}</span>
                <button type="button" onClick={() => setWords(previous => previous.includes(currentArticle.vocabulary[0]?.word || '') ? previous : [...previous, ...(currentArticle.vocabulary[0] ? [currentArticle.vocabulary[0].word] : [])])} aria-label="Wort speichern"><Bookmark /></button>
              </div>
              <nav className="mobile-reader-tabs" aria-label="Artikel-Navigation">
                <button className="active" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}><BookOpen /><span>Lesen</span></button>
                <button onClick={() => navigateTo({view:'words'})}><Library /><span>Wörter</span></button>
                <button onClick={() => document.getElementById('quiz')?.scrollIntoView({behavior:'smooth'})}><Check /><span>Übungen</span></button>
                <button onClick={() => document.getElementById('discussion')?.scrollIntoView({behavior:'smooth'})}><Bookmark /><span>Notizen</span></button>
              </nav><button className="back-link" onClick={() => goBack({ view: 'topic', topicId: active.id })}>← Zurück zu{' '}{active.title}</button>
              <section className="article-heading">
                <div><span className="eyebrow">LESEVERSTEHEN / {active.title.toUpperCase()} / C1</span><h1>{currentArticle.title}</h1><p>{currentArticle.lead}</p></div>
                <div className="article-reading-chip"><BookOpen /><span><strong>{currentArticle.readingMinutes}{' Min.'}</strong><small>LESEDAUER</small></span></div>
              </section>
              <div className="article-meta-line"><span><GraduationCap /> C1-Niveau</span><span><Clock3 /> {currentArticle.readingMinutes}{' Minuten'}</span><span><BookOpen />{' Artikel '}{String(articleIndex + 1).padStart(2, '0')}{' von '}{active.articles.length}</span></div>
              <ArticleTutor key={currentArticle.id} title={currentArticle.title} lead={currentArticle.lead} articleText={articleTutorContext} />
              <div className="reading-layout">
                <article className="reading-card">
                  <div className="reading-card-top"><span>DER LESETEXT</span><span>0{articleIndex + 1} / {String(active.articles.length).padStart(2, '0')}</span></div>
                  {currentArticle.sections.map((section, index) => {
                    const sentences = splitGermanSentences(section.text);
                    const translations = 'translations' in section && Array.isArray(section.translations)
                      ? section.translations
                      : undefined;
                    const translationsAreAligned = Boolean(translations && translations.length === sentences.length);
                    if (translations && !translationsAreAligned) {
                      console.warn(
                        `[C1 Mastery] Translation alignment mismatch in "${currentArticle.id}" / "${section.heading}": ${sentences.length} German sentences, ${translations.length} Arabic translations.`
                      );
                    }
                    return (
                      <section className="reading-section" key={section.heading}>
                        <h2>{section.heading}</h2>
                        <div className="sentence-stack">
                          {sentences.map((sentence, sentenceIndex) => (
                            <InteractiveSentence key={index + '-' + sentenceIndex} text={sentence.trim()} translation={translationsAreAligned ? translations?.[sentenceIndex] : undefined} vocabulary={currentArticle.vocabulary} saved={words} onSave={word => setWords(previous => previous.includes(word) ? previous : [...previous, word])} />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                  <div className="reading-note"><Sparkles /><div><strong>Lese-Tipp</strong><p>Achte auf die Argumentationsstruktur: Problem → Folgen → mögliche Lösungen. Formuliere die Position des Autors in eigenen Worten.</p></div></div>
                </article>
                <aside className="reading-aside"><span className="eyebrow">IN DIESEM ARTIKEL</span><button type="button" className="reading-anchor" onClick={() => document.getElementById('vocab')?.scrollIntoView({ behavior: 'smooth' })}>01 · Wortschatz</button><button type="button" className="reading-anchor" onClick={() => document.getElementById('phrases')?.scrollIntoView({ behavior: 'smooth' })}>02 · Redemittel</button><button type="button" className="reading-anchor" onClick={() => document.getElementById('structures')?.scrollIntoView({ behavior: 'smooth' })}>03 · Satzstrukturen</button><button type="button" className="reading-anchor" onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}>04 · Leseverständnis</button><button type="button" className="reading-anchor" onClick={() => document.getElementById('discussion')?.scrollIntoView({ behavior: 'smooth' })}>05 · Diskussion</button><div className="aside-mini-progress"><span>DEIN FORTSCHRITT</span><strong>{done.includes(currentArticle.id) ? '100%' : 'Im Lernprozess'}</strong></div></aside>
              </div>

              <section id="vocab" className="learning-section"><span className="eyebrow">01 / WORTSCHATZ</span><h2>C1-Wortschatz</h2><p className="section-description">Lerne neue Wörter im Kontext – mit Bedeutung und Beispielen.</p>
                <div className="vocabulary-table">{(currentArticle.vocabulary as VocabularyDetail[]).map((item, index) => <div className="vocabulary-row" key={item.word}><div className="vocab-number">{String(index + 1).padStart(2, '0')}</div><div className="vocab-main"><strong>{item.word}</strong><small>{item.type}</small></div><div className="vocab-definition"><span>{item.meaning}</span><p>{item.example}</p><small>{item.translation}</small>{(item.genitive || item.plural || item.verbForms || item.preposition || item.collocations?.length) && <div className="vocab-grammar"><strong>Grammatik & Gebrauch</strong>{item.genitive && <span>{'Genitiv: '}{item.genitive}</span>}{item.plural && <span>Plural: {item.plural}</span>}{item.verbForms && <span>Formen: {item.verbForms}</span>}{item.preposition && <span>Präposition: {item.preposition}{item.case ? ` + ${item.case}` : ''}</span>}{item.collocations?.length ? <span>Typische Verbindungen: {item.collocations.join(' · ')}</span> : null}</div>}</div><button className={words.includes(item.word) ? 'bookmark-button saved' : 'bookmark-button'} aria-label="Wort speichern" onClick={() => setWords(previous => previous.includes(item.word) ? previous.filter(word => word !== item.word) : [...previous, item.word])}><Bookmark fill={words.includes(item.word) ? 'currentColor' : 'none'} /></button></div>)}</div>
              </section>

              <section id="phrases" className="learning-section"><span className="eyebrow">02 / AUSDRUCK</span><h2>Redemittel & C1-Ausdrücke</h2><div className="phrase-grid">{currentArticle.phrases.map((phrase, index) => <div className="phrase-card" key={phrase.phrase}><span>0{index + 1}</span><strong>{phrase.phrase}</strong><p>{phrase.meaning}</p><small>{phrase.use}</small></div>)}</div></section>

              <section id="structures" className="learning-section"><span className="eyebrow">03 / GRAMMATIK IM KONTEXT</span><h2>Komplexe Satzstrukturen</h2>{currentArticle.structures.map((structure, index) => <div className="structure-row" key={structure.sentence}><span>0{index + 1}</span><div><strong>{structure.sentence}</strong><p>{structure.explain}</p></div></div>)}</section>

              <section id="quiz" className="learning-section"><span className="eyebrow">04 / LESEVERSTÄNDNIS</span><h2>Prüfe dein Verständnis</h2>{currentArticle.questions.map((question, index) => <div className="quiz-card" key={question.q}><strong>{index + 1}. {question.q}</strong>{question.options.map((option, optionIndex) => <label className={checked ? (optionIndex === question.answer ? 'correct' : answers[index] === optionIndex ? 'incorrect' : '') : answers[index] === optionIndex ? 'selected' : ''} key={option}><input type="radio" name={'q' + index} checked={answers[index] === optionIndex} disabled={checked} onChange={() => setAnswers(previous => ({ ...previous, [index]: optionIndex }))} /><span>{option}</span></label>)}{checked && <p className="quiz-explanation">{answers[index] === question.answer ? 'Richtig!' : 'Noch nicht ganz.'} {question.why}</p>}</div>)}
                <button className="button-primary" onClick={() => { const score = currentArticle.questions.filter((question, index) => answers[index] === question.answer).length; setChecked(true); setProgress(previous => {
                    const result = { answers, score, total: currentArticle.questions.length, completedAt: new Date().toISOString() };
                    return { ...previous, quizResults: { ...previous.quizResults, [currentArticle.id]: result }, quizAttempts: [...previous.quizAttempts, { articleId: currentArticle.id, ...result }] };
                  }); }} disabled={Object.keys(answers).length !== currentArticle.questions.length || checked}>Antworten überprüfen <Check /></button>
                {checked && <p className="quiz-score">Dein Ergebnis: {currentArticle.questions.filter((question, index) => answers[index] === question.answer).length} von {currentArticle.questions.length} richtig.</p>}
                {checked && <button className="quiz-retry-button" onClick={() => { setAnswers({}); setChecked(false); }}>Erneut versuchen <ArrowRight /></button>}
                {progress.quizAttempts.filter(attempt => attempt.articleId === currentArticle.id).length > 0 && <div className="quiz-history"><h3>Deine bisherigen Versuche</h3><div className="quiz-history-list">{progress.quizAttempts.filter(attempt => attempt.articleId === currentArticle.id).slice().reverse().map((attempt, index) => <div className="quiz-history-row" key={attempt.completedAt + '-' + index}><span>Versuch {progress.quizAttempts.filter(item => item.articleId === currentArticle.id).length - index}</span><strong>{attempt.score}/{attempt.total} · {Math.round(attempt.score / Math.max(1, attempt.total) * 100)}%</strong><time>{attempt.completedAt ? new Date(attempt.completedAt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : 'Gespeichert'}</time></div>)}</div></div>}
              </section>

              <section id="discussion" className="learning-section discussion-panel"><span className="eyebrow">05 / AKTIVE SPRACHANWENDUNG</span><h2>Zusammenfassen & diskutieren</h2><p>{currentArticle.discussion}</p><textarea value={progress.discussionAnswers[currentArticle.id] || ''} onChange={event => setProgress(previous => ({ ...previous, discussionAnswers: { ...previous.discussionAnswers, [currentArticle.id]: event.target.value } }))} placeholder="Formuliere deine Antwort auf Deutsch …" rows={6} /><button className="button-primary" onClick={() => { setProgress(previous => ({ ...previous, completedArticles: previous.completedArticles.includes(currentArticle.id) ? previous.completedArticles : [...previous.completedArticles, currentArticle.id] })); const nextIndex = articleIndex + 1; const hasNext = active.id === 'digital' ? nextIndex < 3 : Boolean(generatedArticles[active.id]?.[nextIndex]); if (hasNext) openArticle(active, nextIndex); else navigateTo({ view: 'topic', topicId: active.id }); }}>{done.includes(currentArticle.id) ? 'Weiterlernen' : 'Artikel abschließen'} <Check /></button></section>
            </>
          )}


          {view === 'language' && (
            <>
              <section className="page-intro language-intro"><span className="eyebrow">SPRACHLICHE PRÄZISION AUF C1</span><h1>Redemittel & Grammatik</h1><p>Formuliere differenzierter, verknüpfe Argumente präzise und erkenne anspruchsvolle Satzmuster.</p></section>
              <section className="language-overview">
                <div><strong>{languageItems.length}</strong><span>Lernbausteine</span></div>
                <div><strong>{languageItems.filter(item => item.category === 'Grammatik').length}</strong><span>Grammatikmuster</span></div>
                <div><strong>{new Set(languageItems.map(item => item.category)).size}</strong><span>Lernbereiche</span></div>
              </section>

              <section className="language-practice" aria-labelledby="language-practice-title">
                <div className="language-practice-heading"><div><span className="eyebrow">AKTIVES TRAINING</span><h2 id="language-practice-title">Wissen anwenden</h2><p>Teste, ob du die Redemittel nicht nur erkennst, sondern auch passend einsetzen kannst.</p></div><div className="language-practice-score"><strong>{exerciseStats.best}/{languageExercises.length}</strong><span>Bestes Ergebnis</span></div></div>
                <div className="language-exercise-progress"><div><span>Übung {exerciseIndex+1} von {languageExercises.length}</span><strong>{exerciseScore} richtig</strong></div><i><b style={{width:((exerciseIndex+(exerciseChecked?1:0))/languageExercises.length*100)+'%'}} /></i></div>
                <article className="language-exercise-card">
                  <div className="language-exercise-top"><span>{currentLanguageExercise.kind}</span><small>C1 · ANWENDUNG</small></div>
                  <p className="language-exercise-context">{currentLanguageExercise.context}</p><h3>{currentLanguageExercise.prompt}</h3>
                  <div className="language-exercise-options">
                    {currentLanguageExercise.options.map((option,index) => <button key={option} disabled={exerciseChecked} className={exerciseChecked ? index === currentLanguageExercise.answer ? 'correct' : exerciseChoice === index ? 'incorrect' : '' : exerciseChoice === index ? 'selected' : ''} aria-pressed={exerciseChoice === index} onClick={() => setExerciseChoice(index)}><span>{String.fromCharCode(65+index)}</span>{option}{exerciseChecked && index === currentLanguageExercise.answer && <Check />}</button>)}
                  </div>
                  {exerciseChecked && <div className={'language-exercise-feedback '+(exerciseChoice === currentLanguageExercise.answer ? 'is-correct' : 'is-incorrect')}><strong>{exerciseChoice === currentLanguageExercise.answer ? 'Richtig! Sehr gut.' : 'Noch nicht ganz.'}</strong><p>{currentLanguageExercise.explanation}</p></div>}
                  <div className="language-exercise-actions">
                    {!exerciseChecked ? <button className="button-primary" disabled={exerciseChoice === null} onClick={() => {setExerciseChecked(true);if(exerciseChoice === currentLanguageExercise.answer)setExerciseScore(value=>value+1);}}>Antwort prüfen <Check /></button> : <button className="button-primary" onClick={() => {
                      if (exerciseIndex === languageExercises.length-1) {
                        const finalScore = exerciseScore;
                        setExerciseStats(previous => ({attempts:previous.attempts+1,best:Math.max(previous.best,finalScore),lastScore:finalScore,lastTotal:languageExercises.length,lastAt:Date.now()}));
                        setExerciseIndex(0);setExerciseChoice(null);setExerciseChecked(false);setExerciseScore(0);
                      } else {setExerciseIndex(value=>value+1);setExerciseChoice(null);setExerciseChecked(false);}
                    }}>{exerciseIndex === languageExercises.length-1 ? 'Ergebnis speichern & neu starten' : 'Nächste Aufgabe'} <ArrowRight /></button>}
                    <button className="language-exercise-reset" onClick={() => {setExerciseIndex(0);setExerciseChoice(null);setExerciseChecked(false);setExerciseScore(0);}}>Neu beginnen</button>
                  </div>
                </article>
                {exerciseStats.attempts > 0 && <p className="language-exercise-history">Bisher {exerciseStats.attempts} {exerciseStats.attempts === 1 ? 'Versuch' : 'Versuche'} · Letztes Ergebnis: {exerciseStats.lastScore}/{exerciseStats.lastTotal}{exerciseStats.lastAt ? ' · '+new Date(exerciseStats.lastAt).toLocaleDateString('de-DE') : ''}</p>}
              </section>

              <label className="search-field language-search"><Search /><input value={languageQuery} onChange={event => setLanguageQuery(event.target.value)} placeholder="Redemittel, Bedeutung oder Anwendung suchen …" /><kbd>{languageItems.filter(item => (languageCategory === 'Alle' || item.category === languageCategory) && (item.phrase + item.meaning + item.function + item.example).toLocaleLowerCase().includes(languageQuery.toLocaleLowerCase())).length}</kbd></label>
              <div className="language-filters" aria-label="Lernbereiche filtern">
                {['Alle','Argumentation','Abwägung','Ursache & Folge','Schlussfolgerung','Grammatik'].map(category => <button key={category} className={languageCategory === category ? 'active' : ''} onClick={() => setLanguageCategory(category)}>{category}</button>)}
              </div>
              <section className="language-card-grid">
                {languageItems.filter(item => (languageCategory === 'Alle' || item.category === languageCategory) && (item.phrase + item.meaning + item.function + item.example).toLocaleLowerCase().includes(languageQuery.toLocaleLowerCase())).map((item,index) => <article className="language-card" key={item.phrase}>
                  <div className="language-card-top"><span>{item.category}</span><small>{String(index+1).padStart(2,'0')}</small></div>
                  <h2>{item.phrase}</h2>
                  <p className="language-meaning" dir="rtl">{item.meaning}</p>
                  <div className="language-function"><strong>Wann verwendet man das?</strong><p>{item.function}</p></div>
                  <div className="language-example"><strong>Beispiel auf C1-Niveau</strong><p>{item.example}</p><small dir="rtl">{item.translation}</small></div>
                  {item.pattern && <div className="language-pattern"><strong>Satzbau</strong><code>{item.pattern}</code></div>}
                </article>)}
              </section>
              {languageItems.filter(item => (languageCategory === 'Alle' || item.category === languageCategory) && (item.phrase + item.meaning + item.function + item.example).toLocaleLowerCase().includes(languageQuery.toLocaleLowerCase())).length === 0 && <div className="empty-state"><Search /><strong>Keine passenden Lernbausteine</strong><p>Ändere den Suchbegriff oder wähle einen anderen Bereich.</p></div>}
            </>
          )}

          {view === 'words' && (
            <>
              <section className="page-intro"><span className="eyebrow">DEIN PERSÖNLICHES LEXIKON</span><h1>Mein Wortschatz</h1><p>Deine gespeicherten C1-Wörter und Ausdrücke – gesammelt beim Lesen.</p></section>
              <div className="word-summary"><div><strong>{words.length}</strong><span>Gespeicherte Wörter</span></div><div><strong>{savedWordDetails.length}</strong><span>Treffer in deiner Suche</span></div><div><strong>C1</strong><span>Deine Zielsprache</span></div></div>
              <section className="word-review-panel">
                <div className="word-review-heading">
                  <div><span className="eyebrow">AKTIVES WORTSCHATZTRAINING</span><h2>Wiederholen & behalten</h2><p>Wiederhole gespeicherte Wörter in passenden Abständen, damit sie langfristig abrufbar bleiben.</p></div>
                  <div className="word-review-count"><strong>{dueReviewWords.length}</strong><span>fällig</span></div>
                </div>
                {currentReviewWord ? <article className="word-review-card">
                  <div className="word-review-card-top"><span>JETZT WIEDERHOLEN</span><small>{words.length - dueReviewWords.length + 1} / {words.length} im aktuellen Fälligkeitsstapel</small></div>
                  <h3>{currentReviewWord}</h3>
                  {currentReviewDetail ? <div className="word-review-answer"><span>{currentReviewDetail.type}</span><p>{currentReviewDetail.meaning}</p>{(currentReviewDetail.plural || currentReviewDetail.genitive || currentReviewDetail.verbForms || currentReviewDetail.preposition || currentReviewDetail.case) && <div className="saved-word-grammar"><strong>Grammatik & Formen</strong>{currentReviewDetail.plural && <small><b>Plural:</b> {currentReviewDetail.plural}</small>}{currentReviewDetail.genitive && <small><b>Genitiv:</b> {currentReviewDetail.genitive}</small>}{currentReviewDetail.verbForms && <small><b>Verbformen:</b> {currentReviewDetail.verbForms}</small>}{currentReviewDetail.preposition && <small><b>Präposition:</b> {currentReviewDetail.preposition}</small>}{currentReviewDetail.case && <small><b>Kasus:</b> {currentReviewDetail.case}</small>}</div>}{currentReviewDetail.collocations?.length ? <div className="saved-word-collocations"><strong>Typische Verbindungen</strong><small>{currentReviewDetail.collocations.join(" · ")}</small></div> : null}{currentReviewDetail.example && <small>{currentReviewDetail.example}</small>}{currentReviewDetail.translation && <small dir="rtl">{currentReviewDetail.translation}</small>}</div> : <p className="saved-word-unavailable">Öffne den Originalartikel für die vollständige Wortanalyse und den Satzzusammenhang.</p>}
                  <div className="word-review-actions">
                    <button onClick={() => setWordReviews(previous => ({...previous,[currentReviewWord]:{dueAt:Date.now()+10*60*1000,repetitions:0,lastGrade:'again'}}))}>Nochmal <small>10 Min.</small></button>
                    <button onClick={() => setWordReviews(previous => ({...previous,[currentReviewWord]:{dueAt:Date.now()+24*60*60*1000,repetitions:(previous[currentReviewWord]?.repetitions||0)+1,lastGrade:'hard'}}))}>Schwierig <small>1 Tag</small></button>
                    <button onClick={() => setWordReviews(previous => ({...previous,[currentReviewWord]:{dueAt:Date.now()+3*24*60*60*1000,repetitions:(previous[currentReviewWord]?.repetitions||0)+1,lastGrade:'good'}}))}>Gut <small>3 Tage</small></button>
                    <button onClick={() => setWordReviews(previous => ({...previous,[currentReviewWord]:{dueAt:Date.now()+7*24*60*60*1000,repetitions:(previous[currentReviewWord]?.repetitions||0)+1,lastGrade:'easy'}}))}>Einfach <small>7 Tage</small></button>
                  </div>
                </article> : <div className="word-review-empty"><Check /><strong>Alles wiederholt!</strong><p>Zurzeit sind keine Wörter fällig. Deine nächsten Wiederholungen sind bereits eingeplant.</p></div>}
              </section>
              <label className="search-field word-search"><Search /><input value={wordQuery} onChange={event => setWordQuery(event.target.value)} placeholder="Gespeichertes Wort suchen …" /><kbd>{savedWordDetails.length}</kbd></label>
              {words.length > 0 ? (
                savedWordDetails.length > 0 ? <div className="word-collection">{savedWordDetails.map(({ word, detail }, index) => <article className="saved-word-card" key={word}>
                  <div className="saved-word-card-top"><span>{String(index + 1).padStart(2, '0')}</span><strong>{word}</strong><button className="bookmark-button saved" onClick={() => setWords(previous => previous.filter(item => item !== word))} aria-label={word + ' entfernen'} title="Wort entfernen"><Bookmark fill="currentColor" /></button></div>
                  {detail ? <div className="saved-word-detail"><span>{detail.type}</span><p>{detail.meaning}</p>{(detail.plural || detail.genitive || detail.verbForms || detail.preposition || detail.case) && <div className="saved-word-grammar"><strong>Grammatik & Formen</strong>{detail.plural && <small><b>Plural:</b> {detail.plural}</small>}{detail.genitive && <small><b>Genitiv:</b> {detail.genitive}</small>}{detail.verbForms && <small><b>Verbformen:</b> {detail.verbForms}</small>}{detail.preposition && <small><b>Präposition:</b> {detail.preposition}</small>}{detail.case && <small><b>Kasus:</b> {detail.case}</small>}</div>}{detail.collocations?.length ? <div className="saved-word-collocations"><strong>Typische Verbindungen</strong><small>{detail.collocations.join(" · ")}</small></div> : null}<small>{detail.example}</small>{detail.translation && <small dir="rtl">{detail.translation}</small>}</div> : <p className="saved-word-unavailable">Die ausführliche Wortanalyse findest du direkt im Artikel, in dem du das Wort markiert hast.</p>}
                </article>)}</div> : <div className="empty-state"><Search /><strong>Keine Treffer</strong><p>Versuche einen anderen Suchbegriff.</p></div>
              ) : <div className="words-empty-state"><Bookmark /><h2>Dein Wortschatz beginnt hier</h2><p>Markiere ein Wort in einem Artikel und speichere es. Es erscheint anschließend hier – mit Bedeutung und Beispielen, sofern diese im Artikel hinterlegt sind.</p><button className="button-primary" onClick={() => navigateTo({ view: 'library' })}>Artikel entdecken <ArrowRight /></button></div>}
            </>
          )}

          {view === 'about' && (
            <section className="page-intro trust-page">
              <span className="eyebrow">ÜBER DIE PLATTFORM</span>
              <h1>C1 Mastery</h1>
              <p>Ein Lernraum für anspruchsvolle deutsche Texte, präzisen Wortschatz und selbstständiges Lernen auf C1-Niveau.</p>
              <div className="reference-panel">
                <h2>Was du hier findest</h2>
                <p>Redaktionell strukturierte Lesetexte, interaktive Wortanalysen, arabische Satzübersetzungen, Verständnisfragen und eine KI-Lernbegleitung zum jeweiligen Artikel.</p>
                <h2>Unser Lernansatz</h2>
                <p>Sprache wird im Zusammenhang gelernt: durch Lesen, das Erkennen sprachlicher Muster, aktives Abrufen und die eigene Formulierung von Argumenten.</p>
                <h2>Transparenz</h2>
                <p>KI-Antworten sind Lernhilfen und können Fehler enthalten. Prüfe wichtige sprachliche oder sachliche Aussagen anhand verlässlicher Quellen.</p>
                <button className="button-primary" onClick={() => navigateTo({ view: 'library' })}>Themen entdecken <ArrowRight /></button>
              </div>
            </section>
          )}

          {view === 'privacy' && (
            <section className="page-intro trust-page">
              <span className="eyebrow">DATENSCHUTZ & TRANSPARENZ</span>
              <h1>Wie die Plattform mit Daten umgeht</h1>
              <p>Diese Übersicht beschreibt die im aktuellen Anwendungscode erkennbaren Datenflüsse. Sie ersetzt keine vollständige Datenschutzerklärung.</p>
              <div className="reference-panel">
                <h2>Speicherung auf deinem Gerät</h2>
                <p>Lernfortschritt, gespeicherte Wörter, Lesezeichen, Wiederholungsstände und die gewählte Darstellung werden im lokalen Browserspeicher dieses Geräts abgelegt. Diese Daten werden für die Lernfunktionen verwendet.</p>
                <h2>KI-Lernbegleitung</h2>
                <p>Wenn du eine Frage an die KI-Lernbegleitung oder eine KI-Worterklärung sendest, werden deine Eingabe und der für die Antwort benötigte Lernkontext an den konfigurierten KI-Dienst übermittelt. Sende keine Passwörter oder unnötigen persönlichen Angaben.</p>
                <h2>Deine Kontrolle</h2>
                <p>Lokale Browserdaten können über die Website-Daten bzw. den Speicher deines Browsers gelöscht werden. Dadurch kann auch dein gespeicherter Lernfortschritt verloren gehen.</p>
                <h2>Offene Angaben vor Veröffentlichung</h2>
                <p>Verantwortliche Stelle, ladungsfähige Anschrift, Kontakt für Datenschutzanfragen, konkrete Rechtsgrundlagen, Aufbewahrungsfristen und vollständige Angaben zu eingesetzten Dienstleistern müssen vom Betreiber ergänzt und rechtlich geprüft werden. Diese Seite behauptet nicht, dass diese Prüfung bereits erfolgt ist.</p>
              </div>
            </section>
          )}
        </main>

        <footer className="app-footer"><span>© 2026 C1 MASTERY</span><nav aria-label="Informationen zur Plattform"><button type="button" onClick={() => navigateTo({ view: 'about' })}>Über C1 Mastery</button><button type="button" onClick={() => navigateTo({ view: 'privacy' })}>Datenschutz</button></nav><span>MIT SYSTEM ZU SICHEREM C1-DEUTSCH</span></footer>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, detail }: { icon: ReactNode; value: string | number; label: string; detail: string }) {
  return <div className="stat-card"><span className="stat-icon">{icon}</span><strong>{value}</strong><span className="stat-label">{label}</span><small>{detail}</small></div>;
}

function TopicCard({ topic, number, total, done, onClick }: { topic: Topic; number: number; total: number; done: number; onClick: () => void }) {
  const articleTotal = topic.articles.length;
  const percentage = Math.min(100, done / articleTotal * 100);
  const priorityClass = topic.priority === 'Sehr hoch' ? 'priority-very-high' : topic.priority === 'Hoch' ? 'priority-high' : 'priority-medium';
  const priorityLabel = topic.priority === 'Sehr hoch' ? 'Sehr hohe Priorität' : topic.priority === 'Hoch' ? 'Hohe Priorität' : 'Mittlere Priorität';
  return (
    <button className="topic-card" onClick={onClick}>
      <span className="topic-card-image"><img src={topicImages[topic.id] || editorialFallbackImage} alt="" loading="lazy" decoding="async" onError={event => { const image = event.currentTarget; if (image.dataset.fallbackApplied !== "true" && image.src !== editorialFallbackImage) { image.dataset.fallbackApplied = "true"; image.src = editorialFallbackImage; } else { image.style.display = "none"; } }} /><span className="topic-card-index" aria-label={"Thema " + number}>{String(number).padStart(2, "0")}</span></span><div className="topic-card-top"><span className="topic-icon">{topicIcon(topic)}</span><span className="topic-card-count">{done}/{articleTotal} <span>Artikel</span></span></div>
      <h3>{topic.title}</h3>
      <div className="topic-arabic">{topic.ar}</div>
      <div className={'topic-priority-badge ' + priorityClass}>{priorityLabel}</div>
      <p>{topic.desc}</p>
      <small className="topic-priority-note">{topic.priorityNote}</small>
      <div className="topic-card-bottom"><span>{done === articleTotal ? 'Abgeschlossen' : done ? 'In Bearbeitung' : articleTotal + ' Artikel · C1'}</span><span className="topic-card-arrow"><ArrowUpRight /></span></div>
      <div className="topic-progress"><i style={{ width: percentage + '%' }} /></div>
    </button>
  );
}
