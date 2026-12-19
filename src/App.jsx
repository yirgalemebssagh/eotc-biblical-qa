import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen, Search, ChevronRight, ChevronDown, Languages, Menu, X,
  Sun, Moon, ArrowRight, CheckCircle2, LockKeyhole, RotateCcw, Trophy
} from "lucide-react";
import { languages } from "./data";
import { supabase } from "./supabaseClient";

const labels = {
  en: {
    home: "Home", bible: "Bible Library", progress: "My Progress",
    search: "Search a book", book: "Book", chapter: "Chapter",
    read: "I have read this chapter", submit: "Submit answers",
    retake: "Retake test", next: "Next chapter", pass: "Chapter passed!",
    fail: "Keep learning and try again", review: "Review answers",
    correct: "Correct", incorrect: "Incorrect",
    passRule: "You need at least 7 correct answers out of 10 to pass.",
    reading: "Read the chapter", quiz: "Chapter knowledge test",
    loading: "Loading Bible content…", noBooks: "No published Bible books are available yet.",
    noChapters: "No published chapters are available for this book yet.",
    noVerses: "No published English verse text is available for this chapter yet.",
    error: "We couldn't load Bible content. Please refresh and try again.",
    sample: "Genesis 1 assessment sample",
    assessmentPending: "A reviewed assessment has not been published for this chapter yet.",
    textSource: "English reading text: World English Bible (WEB Classic), a public-domain reference translation. It is not presented as an official EOTC translation.",
    readFirst: "Read the chapter and mark it as read before taking the sample test.",
    answered: "answered", passMark: "Pass mark: 70%",
    languageNote: "Bible reading text is currently available in English only.",
    retry: "Try again"
  },
  am: {
    home: "መነሻ", bible: "መጽሐፍ ቅዱስ", progress: "የእኔ እድገት",
    search: "መጽሐፍ ፈልግ", book: "መጽሐፍ", chapter: "ምዕራፍ",
    read: "ይህን ምዕራፍ አንብቤያለሁ", submit: "መልሶችን አስገባ",
    retake: "እንደገና ውሰድ", next: "ቀጣዩ ምዕራፍ",
    pass: "ምዕራፉን አልፈዋል!", fail: "ተማርና እንደገና ሞክር",
    review: "መልሶችን ገምግም", correct: "ትክክል",
    incorrect: "ትክክል አይደለም",
    passRule: "ለማለፍ ከ10 ቢያንስ 7 ትክክለኛ መልሶች ያስፈልጋሉ።",
    reading: "ምዕራፉን አንብብ", quiz: "የምዕራፍ እውቀት ፈተና",
    loading: "የመጽሐፍ ቅዱስ ይዘት በመጫን ላይ…",
    noBooks: "የታተሙ መጻሕፍት አልተገኙም።",
    noChapters: "ለዚህ መጽሐፍ የታተሙ ምዕራፎች አልተገኙም።",
    noVerses: "ለዚህ ምዕራፍ የታተመ የእንግሊዝኛ ጽሑፍ አልተገኘም።",
    error: "ይዘቱን መጫን አልተቻለም። እባክዎ ያድሱ።",
    sample: "ዘፍጥረት 1 የፈተና ናሙና",
    assessmentPending: "ለዚህ ምዕራፍ የተገመገመ ፈተና ገና አልታተመም።",
    textSource: "የእንግሊዝኛ ጽሑፍ፡ World English Bible (WEB Classic)።",
    readFirst: "ከናሙናው ፈተና በፊት ምዕራፉን ያንብቡ።",
    answered: "ተመልሷል", passMark: "የማለፊያ ውጤት፡ 70%",
    languageNote: "የመጽሐፍ ቅዱስ ጽሑፍ አሁን በእንግሊዝኛ ብቻ ይገኛል።",
    retry: "እንደገና ሞክር"
  }
};

const questions = [
  { id: 1, q: "Who created the heavens and the earth?", a: ["Moses", "God", "The angels", "Adam"], c: 1, ref: "Genesis 1:1", why: "Genesis 1:1 identifies God as the Creator of the heavens and the earth." },
  { id: 2, q: "What was the condition of the earth described in Genesis 1:2?", a: ["Full of trees", "Covered with mountains", "Formless and empty", "Already inhabited"], c: 2, ref: "Genesis 1:2", why: "The earth is described as formless and empty, with darkness over the deep." },
  { id: 3, q: "What did God say should come into being first in the creation account?", a: ["Light", "Dry land", "Animals", "The sun"], c: 0, ref: "Genesis 1:3–5", why: "God said, 'Let there be light,' and light came into being." },
  { id: 4, q: "What did God call the light?", a: ["Morning", "Day", "Sunshine", "Heaven"], c: 1, ref: "Genesis 1:5", why: "God called the light Day and the darkness Night." },
  { id: 5, q: "What did God make to separate the waters?", a: ["A mountain", "A river", "The expanse/firmament", "A garden"], c: 2, ref: "Genesis 1:6–8", why: "God made an expanse to separate waters from waters." },
  { id: 6, q: "What appeared when the waters were gathered together?", a: ["Dry ground", "Stars", "Birds", "A rainbow"], c: 0, ref: "Genesis 1:9–10", why: "The dry ground appeared and God called it Earth." },
  { id: 7, q: "What did God command the earth to bring forth?", a: ["Only flowers", "Vegetation and fruit trees", "Fish and birds", "People"], c: 1, ref: "Genesis 1:11–13", why: "The earth brought forth vegetation, seed-bearing plants, and fruit trees." },
  { id: 8, q: "What were the lights in the heavens appointed to mark?", a: ["Only daylight", "Seasons, days, and years", "The borders of nations", "The paths of rivers"], c: 1, ref: "Genesis 1:14–18", why: "The lights were given as signs for seasons, days, and years." },
  { id: 9, q: "In whose image and likeness was humanity created?", a: ["The angels'", "The animals'", "God's", "The stars'"], c: 2, ref: "Genesis 1:26–27", why: "Genesis says humankind was created in the image and likeness of God." },
  { id: 10, q: "How did God describe everything He had made?", a: ["It was unfinished", "It was very good", "It was temporary", "It was hidden"], c: 1, ref: "Genesis 1:31", why: "God saw everything He had made, and it was very good." }
];

const STORAGE_KEY = "eotc-bqa-progress-v1";

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function App() {
  const [language, setLanguage] = useState("en");
  const [books, setBooks] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [verses, setVerses] = useState([]);
  const [bookId, setBookId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [book, setBook] = useState("");
  const [chapter, setChapter] = useState(1);
  const [view, setView] = useState("study");
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const [progress, setProgress] = useState(loadProgress);
  const [read, setRead] = useState(false);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [bookSearch, setBookSearch] = useState("");
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [error, setError] = useState("");

  // Independent expand/collapse state for the two study steps.
  const [readingExpanded, setReadingExpanded] = useState(true);
  const [quizExpanded, setQuizExpanded] = useState(true);

  const t = labels[language] || labels.en;
  const currentKey = `${book}:${chapter}`;
  const isSample = book === "Genesis" && chapter === 1;
  const completed = Object.keys(progress).filter(k => progress[k].passed).length;
  const allAnswered = questions.every(q => answers[q.id] !== undefined);

  const filteredBooks = useMemo(
    () => books.filter(b => b.name.toLowerCase().includes(bookSearch.toLowerCase())),
    [books, bookSearch]
  );

  const currentBookIndex = books.findIndex(b => b.id === bookId);
  const currentChapterIndex = chapters.findIndex(c => c.id === chapterId);

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      setLoadingBooks(true);
      setError("");

      const { data, error: queryError } = await supabase
        .from("bible_books")
        .select("id,name,canonical_number,display_order,status")
        .eq("status", "published")
        .order("canonical_number", { ascending: true });

      if (!active) return;

      if (queryError) {
        setError(`${t.error} ${queryError.message}`);
      } else {
        const published = data || [];
        setBooks(published);

        if (published.length) {
          const initial = published.find(b => b.name === "Genesis") || published[0];
          setBookId(initial.id);
          setBook(initial.name);
        }
      }

      setLoadingBooks(false);
    }

    loadBooks();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!bookId) return;

    let active = true;

    async function loadChapters() {
      setLoadingChapters(true);
      setLoadingVerses(false);
      setVerses([]);
      setChapters([]);
      setChapterId("");
      setError("");

      const { data, error: queryError } = await supabase
        .from("bible_chapters")
        .select("id,book_id,chapter_number,title,status")
        .eq("book_id", bookId)
        .eq("status", "published")
        .order("chapter_number", { ascending: true });

      if (!active) return;

      if (queryError) {
        setError(`${t.error} ${queryError.message}`);
      } else {
        const published = data || [];
        setChapters(published);

        if (published.length) {
          const first = published.find(c => c.chapter_number === chapter) || published[0];
          setChapter(first.chapter_number);
          setChapterId(first.id);
          setRead(false);
          setAnswers({});
          setResult(null);
          setReadingExpanded(true);
          setQuizExpanded(true);
        } else {
          setChapter(1);
        }
      }

      setLoadingChapters(false);
    }

    loadChapters();
    return () => { active = false; };
  }, [bookId]);

  useEffect(() => {
    if (!chapterId) return;

    let active = true;

    async function loadVerses() {
      setLoadingVerses(true);
      setVerses([]);

      const { data, error: queryError } = await supabase
        .from("bible_verses")
        .select("id,verse_number,verse_translations!inner(id,language_code,verse_text,status)")
        .eq("chapter_id", chapterId)
        .eq("verse_translations.language_code", "en")
        .eq("verse_translations.status", "published")
        .order("verse_number", { ascending: true });

      if (!active) return;

      if (queryError) {
        setError(`${t.error} ${queryError.message}`);
      } else {
        const rows = (data || []).map(v => ({
          id: v.id,
          number: v.verse_number,
          text: (v.verse_translations || []).find(
            x => x.language_code === "en" && x.status === "published"
          )?.verse_text || ""
        })).filter(v => v.text);

        setVerses(rows);
      }

      setLoadingVerses(false);
    }

    loadVerses();
    return () => { active = false; };
  }, [chapterId]);

  const selectBook = (selectedBook) => {
    setBook(selectedBook.name);
    setBookId(selectedBook.id);
    setChapter(1);
    setView("study");
    setRead(false);
    setAnswers({});
    setResult(null);
    setReadingExpanded(true);
    setQuizExpanded(true);
  };

  const selectChapter = (selectedChapter) => {
    setChapter(selectedChapter.chapter_number);
    setChapterId(selectedChapter.id);
    setView("study");
    setRead(false);
    setAnswers({});
    setResult(null);
    setReadingExpanded(true);
    setQuizExpanded(true);
  };

  const setAnswer = (id, value) =>
    setAnswers(prev => ({ ...prev, [id]: value }));

  const saveProgress = (scoreValue) => {
    const pct = Math.round(scoreValue / questions.length * 100);
    const old = progress[currentKey] || {};

    const next = {
      ...progress,
      [currentKey]: {
        passed: pct >= 70 || old.passed,
        bestScore: Math.max(old.bestScore || 0, pct),
        lastScore: pct,
        attempts: (old.attempts || 0) + 1
      }
    };

    setProgress(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setResult({ score: scoreValue, pct, passed: pct >= 70 });
  };

  const submit = () =>
    saveProgress(questions.filter(q => answers[q.id] === String(q.c)).length);

  const moveChapter = (direction) => {
    const next = chapters[currentChapterIndex + direction];
    if (next) selectChapter(next);
  };

  const totalPublishedChapters = books.length
    ? books.reduce((sum, b) =>
        sum + (b.name === "Genesis" ? 50 :
          b.name === "Exodus" ? 40 :
          b.name === "Leviticus" ? 27 :
          b.name === "Numbers" ? 36 :
          b.name === "Deuteronomy" ? 34 : 0), 0)
    : 0;

  const pctComplete = totalPublishedChapters
    ? Math.round(completed / totalPublishedChapters * 100)
    : 0;

  return (
    <div className={dark ? "app dark" : "app"}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><BookOpen /></div>
          <div>
            <div className="brand-name">EOTC <span>Biblical Q&A</span></div>
            <div className="brand-sub">ETHIOPIAN ORTHODOX TEWAHEDO CHURCH</div>
          </div>
        </div>

        <nav className="desktop-nav">
          <button onClick={() => setView("study")}>{t.home}</button>
          <button onClick={() => setView("library")}>{t.bible}</button>
          <button onClick={() => setView("progress")}>{t.progress}</button>
        </nav>

        <div className="top-actions">
          <div className="language-select">
            <Languages size={16} />
            <select value={language} onChange={e => setLanguage(e.target.value)}>
              {languages.map(l => (
                <option value={l.id} key={l.id} disabled={l.id !== "en"}>
                  {l.native} · {l.name}{l.id !== "en" ? " (coming soon)" : ""}
                </option>
              ))}
            </select>
          </div>
          <button className="icon-button" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button className="icon-button mobile-only" aria-label="Toggle menu" onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {menu && (
        <div className="mobile-menu">
          <button onClick={() => { setView("study"); setMenu(false); }}>{t.home}</button>
          <button onClick={() => { setView("library"); setMenu(false); }}>{t.bible}</button>
          <button onClick={() => { setView("progress"); setMenu(false); }}>{t.progress}</button>
        </div>
      )}

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">SCRIPTURE · TRADITION · UNDERSTANDING</div>
            <h1>Read the Word.<br /><em>Learn. Grow. Continue.</em></h1>
            <p>Read published Bible chapters, test your understanding, and progress through the Ethiopian Orthodox Tewahedo Bible.</p>
            <button className="hero-cta" onClick={() => setView("library")}>
              Choose a chapter <ArrowRight size={16} />
            </button>
          </div>
          <div className="hero-art">
            <div className="halo" />
            <div className="book-illustration">
              <div className="book-page left-page" />
              <div className="book-page right-page" />
              <div className="book-spine" />
              <div className="book-cross">✝</div>
            </div>
            <div className="art-caption">“Your word is a lamp to my feet”<small>PSALM 119:105</small></div>
          </div>
        </section>

        <section className="content-wrap">
          <div className="section-heading">
            <div>
              <div className="section-kicker">YOUR BIBLE LEARNING JOURNEY</div>
              <h2>{view === "library" ? t.bible : view === "progress" ? t.progress : `${book || "Bible"} ${chapter}`}</h2>
              <p>Reading is available for published chapters. The sample assessment requires 70% to pass.</p>
            </div>

            {view !== "progress" && books.length > 0 && (
              <div className="chapter-controls">
                <label>
                  <span>{t.book}</span>
                  <select value={bookId} onChange={e => selectBook(books.find(b => b.id === e.target.value))}>
                    {books.map(b => <option value={b.id} key={b.id}>{b.name}</option>)}
                  </select>
                </label>
                <label>
                  <span>{t.chapter}</span>
                  <select value={chapterId} onChange={e => selectChapter(chapters.find(c => c.id === e.target.value))} disabled={!chapters.length}>
                    {chapters.map(c => <option value={c.id} key={c.id}>{c.chapter_number}</option>)}
                  </select>
                </label>
              </div>
            )}
          </div>

          {error && (
            <div className="empty-state">
              <h3>Content loading issue</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>{t.retry}</button>
            </div>
          )}

          {loadingBooks && <div className="empty-state"><BookOpen /><p>{t.loading}</p></div>}

          {!loadingBooks && !error && books.length === 0 && (
            <div className="empty-state">
              <BookOpen />
              <h3>{t.noBooks}</h3>
              <p>Only books with published status are shown in this library.</p>
            </div>
          )}

          {view === "library" && !loadingBooks && (
            <>
              <div className="search-box library-search">
                <Search />
                <input value={bookSearch} onChange={e => setBookSearch(e.target.value)} placeholder={t.search} />
              </div>
              <div className="library-grid">
                {filteredBooks.map(b => (
                  <button className="book-card" key={b.id} onClick={() => selectBook(b)}>
                    <span className="book-category">Published</span>
                    <b>{b.name}</b>
                    <span>Open reading chapters</span>
                    <ChevronRight />
                  </button>
                ))}
              </div>
            </>
          )}

          {view === "progress" && !loadingBooks && (
            <div className="progress-dashboard">
              <div className="stat-grid">
                <div className="stat-card"><b>{completed}</b><span>Chapters passed</span></div>
                <div className="stat-card">
                  <b>{Object.values(progress).reduce((n, p) => n + (p.attempts || 0), 0)}</b>
                  <span>Test attempts</span>
                </div>
                <div className="stat-card"><b>{pctComplete}%</b><span>Completion of first five published books</span></div>
              </div>

              <div className="progress-panel">
                <div className="progress-top"><span>Assessment progress</span><b>{completed} chapters passed</b></div>
                <div className="progress-track"><div style={{ width: `${pctComplete}%` }} /></div>
              </div>

              <h3>Chapter history</h3>
              {Object.entries(progress).length === 0
                ? <p className="muted">Your completed chapters and scores will appear here.</p>
                : Object.entries(progress).map(([key, p]) => (
                  <div className="history-row" key={key}>
                    <span>{key}</span><b>{p.bestScore}% best</b><span>{p.attempts} attempts</span>
                    <CheckCircle2 color="#27865d" />
                  </div>
                ))}
              <p className="muted">Progress is currently stored in this browser on this device. It does not sync between phones.</p>
            </div>
          )}

          {view === "study" && !loadingBooks && books.length > 0 && (
            <>
              <div className="study-toolbar">
                <div className="chapter-title">
                  <span className="chapter-icon"><BookOpen /></span>
                  <div>
                    <b>{book} {chapter}</b>
                    <small>{verses.length ? `${verses.length} published verses` : "Published chapter reading"}</small>
                  </div>
                </div>
                <div className="pass-rule"><Trophy size={15} /> {t.passMark}</div>
              </div>

              {loadingChapters && <div className="empty-state"><p>{t.loading}</p></div>}

              {!loadingChapters && chapters.length === 0 && (
                <div className="empty-state"><BookOpen /><h3>{book}</h3><p>{t.noChapters}</p></div>
              )}

              {!loadingChapters && chapters.length > 0 && (
                <>
                  <div className="read-panel">
                    <button
                      type="button"
                      className="read-step-toggle step-toggle"
                      aria-expanded={readingExpanded}
                      aria-controls="reading-panel"
                      onClick={() => setReadingExpanded(value => !value)}
                    >
                      <span className="read-icon"><BookOpen /></span>
                      <span className="read-copy">
                        <b>Step 1 · {t.reading}</b>
                        <span>{t.textSource}</span>
                      </span>
                      <ChevronDown className={`step-chevron ${readingExpanded ? "expanded" : ""}`} />
                    </button>

                    <label className="read-check">
                      <input
                        type="checkbox"
                        checked={read}
                        disabled={loadingVerses || verses.length === 0}
                        onChange={e => setRead(e.target.checked)}
                      />
                      <span>{t.read}</span>
                    </label>
                  </div>

                  <div id="reading-panel" hidden={!readingExpanded}>
                    {loadingVerses
                      ? <div className="empty-state"><p>{t.loading}</p></div>
                      : verses.length > 0
                        ? (
                          <article className="scripture-panel">
                            <div className="scripture-heading">
                              <span>{book} {chapter}</span>
                              <small>World English Bible · WEB Classic</small>
                            </div>
                            <div className="scripture-text">
                              {verses.map(v => <p key={v.id}><sup>{v.number}</sup>{v.text}</p>)}
                            </div>
                          </article>
                        )
                        : (
                          <div className="empty-state">
                            <BookOpen /><h3>{book} {chapter}</h3><p>{t.noVerses}</p>
                          </div>
                        )}
                  </div>

                  <div className="chapter-navigation">
                    <button className="secondary-button" disabled={currentChapterIndex <= 0} onClick={() => moveChapter(-1)}>
                      Previous chapter
                    </button>
                    <button className="secondary-button" disabled={currentChapterIndex < 0 || currentChapterIndex >= chapters.length - 1} onClick={() => moveChapter(1)}>
                      Next chapter
                    </button>
                  </div>

                  {isSample ? (
                    <>
                      <button
                        type="button"
                        className="quiz-heading quiz-step-toggle step-toggle"
                        aria-expanded={quizExpanded}
                        aria-controls="quiz-panel"
                        onClick={() => setQuizExpanded(value => !value)}
                      >
                        <span className="quiz-heading-copy">
                          <b>Step 2 · {t.quiz}</b>
                          <span>10 questions · 4 choices each · one correct answer</span>
                        </span>
                        <span className="quiz-heading-actions">
                          <span className="quiz-count">{Object.keys(answers).length}/10 {t.answered}</span>
                          <ChevronDown className={`step-chevron ${quizExpanded ? "expanded" : ""}`} />
                        </span>
                      </button>

                      <div id="quiz-panel" hidden={!quizExpanded}>
                        {!result ? (
                          <>
                            <div className="quiz-list">
                              {questions.map((q, i) => (
                                <article className="quiz-card" key={q.id}>
                                  <div className="quiz-q-head">
                                    <span className="question-number">{String(i + 1).padStart(2, "0")}</span>
                                    <b>{q.q}</b>
                                  </div>
                                  <div className="answer-options">
                                    {q.a.map((a, j) => (
                                      <label className={answers[q.id] === String(j) ? "option selected" : "option"} key={j}>
                                        <input
                                          type="radio"
                                          name={`q-${q.id}`}
                                          value={j}
                                          checked={answers[q.id] === String(j)}
                                          onChange={() => setAnswer(q.id, String(j))}
                                        />
                                        <span className="option-letter">{String.fromCharCode(65 + j)}</span>
                                        <span>{a}</span>
                                      </label>
                                    ))}
                                  </div>
                                </article>
                              ))}
                            </div>

                            <div className="submit-row">
                              <span>{!read ? t.readFirst : !allAnswered ? `Please answer all ${questions.length} questions.` : t.passRule}</span>
                              <button disabled={!read || !allAnswered} onClick={submit}>
                                {t.submit} <ArrowRight size={16} />
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="result-panel">
                            <div className={result.passed ? "result-icon pass" : "result-icon fail"}>
                              {result.passed ? <Trophy /> : <RotateCcw />}
                            </div>
                            <div className="result-score">{result.pct}%</div>
                            <h3>{result.passed ? t.pass : t.fail}</h3>
                            <p>{result.passed ? "Excellent work! You passed this sample assessment." : t.passRule}</p>
                            <div className="result-bar"><div style={{ width: `${result.pct}%` }} /></div>
                            <div className="result-actions">
                              <button className="secondary-button" onClick={() => { setAnswers({}); setResult(null); setRead(true); }}>
                                <RotateCcw size={15} />{t.retake}
                              </button>
                            </div>
                            <div className="review-list">
                              <h4>{t.review}</h4>
                              {questions.map(q => {
                                const ok = answers[q.id] === String(q.c);
                                return (
                                  <div className="review-item" key={q.id}>
                                    <span className={ok ? "review-ok" : "review-bad"}>{ok ? "✓" : "×"}</span>
                                    <div>
                                      <b>{q.q}</b>
                                      <small>{ok ? t.correct : t.incorrect} · Correct answer: {q.a[q.c]} · {q.ref}</small>
                                      <p>{q.why}</p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="empty-state assessment-notice">
                      <LockKeyhole />
                      <h3>Assessment not published</h3>
                      <p>{t.assessmentPending} You can still read the published chapter above. Quiz questions will appear after they have been reviewed and published.</p>
                      <span className="status-pill">Reading available · Assessment pending</span>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </main>

      <footer>
        <div className="footer-brand"><span>☦</span><b>EOTC Biblical Q&A</b></div>
        <p>Rooted in Scripture. Presented with respect for the Ethiopian Orthodox Tewahedo tradition.</p>
        <small>Only published Bible text is displayed. Genesis 1 is the current sample assessment.</small>
      </footer>
    </div>
  );
}