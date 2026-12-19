
import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen, Search, ChevronRight, ChevronDown, Languages, Menu, X,
  Sun, Moon, ArrowRight, CheckCircle2, LockKeyhole, RotateCcw, Trophy
} from "lucide-react";
import { languages } from "./data";
import { supabase } from "./supabaseClient";

const labels = {
  en: {
    home: "Home",
    bible: "Bible Library",
    progress: "My Progress",
    search: "Search a book",
    book: "Book",
    chapter: "Chapter",
    read: "I have read this chapter",
    submit: "Submit answers",
    retake: "Retake test",
    next: "Next chapter",
    pass: "Chapter passed!",
    fail: "Keep learning and try again",
    review: "Review answers",
    correct: "Correct",
    incorrect: "Incorrect",
    passRule: "You need at least 7 correct answers out of 10 to pass.",
    reading: "Read",
    quiz: "Knowledge Check",
    loading: "Loading Bible content…",
    noBooks: "No published Bible books are available yet.",
    noChapters: "No published chapters are available for this book yet.",
    noVerses: "No published English verse text is available for this chapter yet.",
    error: "We couldn't load Bible content. Please refresh and try again.",
    assessmentPending: "A reviewed assessment has not been published for this chapter yet.",
    textSource: "",
    readFirst: "Read the chapter and mark it as read before taking the test.",
    answered: "answered",
    passMark: "Pass mark: 70%",
    languageNote: "Bible reading text is currently available in English only.",
    retry: "Try again"
  },
  am: {
    home: "መነሻ",
    bible: "መጽሐፍ ቅዱስ",
    progress: "የእኔ እድገት",
    search: "መጽሐፍ ፈልግ",
    book: "መጽሐፍ",
    chapter: "ምዕራፍ",
    read: "ይህን ምዕራፍ አንብቤያለሁ",
    submit: "መልሶችን አስገባ",
    retake: "እንደገና ውሰድ",
    next: "ቀጣዩ ምዕራፍ",
    pass: "ምዕራፉን አልፈዋል!",
    fail: "ተማርና እንደገና ሞክር",
    review: "መልሶችን ገምግም",
    correct: "ትክክል",
    incorrect: "ትክክል አይደለም",
    passRule: "ለማለፍ ከ10 ቢያንስ 7 ትክክለኛ መልሶች ያስፈልጋሉ።",
    reading: "ምዕራፉን አንብብ",
    quiz: "የምዕራፍ እውቀት ፈተና",
    loading: "የመጽሐፍ ቅዱስ ይዘት በመጫን ላይ…",
    noBooks: "የታተሙ መጻሕፍት አልተገኙም።",
    noChapters: "ለዚህ መጽሐፍ የታተሙ ምዕራፎች አልተገኙም።",
    noVerses: "ለዚህ ምዕራፍ የታተመ የእንግሊዝኛ ጽሑፍ አልተገኘም።",
    error: "ይዘቱን መጫን አልተቻለም። እባክዎ ያድሱ።",
    assessmentPending: "ለዚህ ምዕራፍ የተገመገመ ፈተና ገና አልታተመም።",
    textSource: "የእንግሊዝኛ ጽሑፍ፡ World English Bible (WEB Classic)።",
    readFirst: "ከፈተናው በፊት ምዕራፉን ያንብቡ።",
    answered: "ተመልሷል",
    passMark: "የማለፊያ ውጤት፡ 70%",
    languageNote: "የመጽሐፍ ቅዱስ ጽሑፍ አሁን በእንግሊዝኛ ብቻ ይገኛል።",
    retry: "እንደገና ሞክር"
  }
};

const STORAGE_KEY = "eotc-bqa-progress-v1";

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

function getProgressKey(bookName, chapterNumber) {
  return `${bookName}:${chapterNumber}`;
}

export default function App() {
  const [language, setLanguage] = useState("en");

  const [books, setBooks] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [verses, setVerses] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);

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
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const [error, setError] = useState("");
  const [quizError, setQuizError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [quizReloadKey, setQuizReloadKey] = useState(0);

  const [readingExpanded, setReadingExpanded] = useState(true);
  const [quizExpanded, setQuizExpanded] = useState(true);

  const t = labels[language] || labels.en;

  const currentKey = getProgressKey(book, chapter);
  const currentChapterProgress = progress[currentKey] || {};

  const completed = Object.values(progress).filter(
    item => item && item.passed
  ).length;

  const allAnswered =
    quizQuestions.length > 0 &&
    quizQuestions.every(q => answers[q.id] !== undefined);

  const filteredBooks = useMemo(
    () =>
      books.filter(b =>
        b.name.toLowerCase().includes(bookSearch.toLowerCase())
      ),
    [books, bookSearch]
  );

  const currentChapterIndex = chapters.findIndex(
    c => c.id === chapterId
  );

  const isCurrentChapterPassed = Boolean(
    currentChapterProgress.passed
  );

  // Chapter 1 is available. Other chapters require the preceding
  // chapter in the same book to have been passed.
  const isChapterUnlocked = (chapterRecord, index) => {
    if (index <= 0) return true;

    const previousChapter = chapters[index - 1];
    const previousKey = getProgressKey(
      book,
      previousChapter.chapter_number
    );

    return Boolean(progress[previousKey]?.passed);
  };

  const nextChapter = chapters[currentChapterIndex + 1] || null;

  const canMoveNext =
    Boolean(nextChapter) && isCurrentChapterPassed;

  // Load published Bible books.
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
          const initial =
            published.find(b => b.name === "Genesis") || published[0];

          setBookId(initial.id);
          setBook(initial.name);
        }
      }

      setLoadingBooks(false);
    }

    loadBooks();

    return () => {
      active = false;
    };
  }, []);

  // Load published chapters for the selected book.
  useEffect(() => {
    if (!bookId) return;

    let active = true;

    async function loadChapters() {
      setLoadingChapters(true);
      setLoadingVerses(false);
      setLoadingQuiz(false);

      setVerses([]);
      setQuizQuestions([]);
      setChapters([]);
      setChapterId("");

      setError("");
      setQuizError("");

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
          // Always start a newly selected book at chapter 1.
          const first = published[0];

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

    return () => {
      active = false;
    };
  }, [bookId]);

  // Load published English Bible verses.
  useEffect(() => {
    if (!chapterId) return;

    let active = true;

    async function loadVerses() {
      setLoadingVerses(true);
      setVerses([]);

      const { data, error: queryError } = await supabase
        .from("bible_verses")
        .select(
          "id,verse_number,verse_translations!inner(id,language_code,verse_text,status)"
        )
        .eq("chapter_id", chapterId)
        .eq("verse_translations.language_code", "en")
        .eq("verse_translations.status", "published")
        .order("verse_number", { ascending: true });

      if (!active) return;

      if (queryError) {
        setError(`${t.error} ${queryError.message}`);
      } else {
        const rows = (data || [])
          .map(v => ({
            id: v.id,
            number: v.verse_number,
            text: (v.verse_translations || []).find(
              x =>
                x.language_code === "en" &&
                x.status === "published"
            )?.verse_text || ""
          }))
          .filter(v => v.text);

        setVerses(rows);
      }

      setLoadingVerses(false);
    }

    loadVerses();

    return () => {
      active = false;
    };
  }, [chapterId]);

  // Load published quiz questions and translations.
  // The browser never queries question_answer_keys.
  useEffect(() => {
    if (!chapterId) return;

    let active = true;

    async function loadQuiz() {
      setLoadingQuiz(true);
      setQuizError("");
      setQuizQuestions([]);
      setAnswers({});
      setResult(null);

      const { data: questionRows, error: questionError } = await supabase
        .from("quiz_questions")
        .select("id,question_number,status")
        .eq("chapter_id", chapterId)
        .eq("status", "published")
        .order("question_number", { ascending: true });

      if (!active) return;

      if (questionError) {
        setQuizError(questionError.message);
        setLoadingQuiz(false);
        return;
      }

      const questions = questionRows || [];

      if (questions.length === 0) {
        setQuizQuestions([]);
        setLoadingQuiz(false);
        return;
      }

      const questionIds = questions.map(q => q.id);

      const [
        { data: questionTranslations, error: translationError },
        { data: optionRows, error: optionError }
      ] = await Promise.all([
        supabase
          .from("question_translations")
          .select(
            "question_id,language_code,question_text,explanation,scripture_reference"
          )
          .in("question_id", questionIds)
          .eq("language_code", language),

        supabase
          .from("quiz_options")
          .select("id,question_id,option_number")
          .in("question_id", questionIds)
          .order("option_number", { ascending: true })
      ]);

      if (!active) return;

      if (translationError || optionError) {
        setQuizError(
          translationError?.message ||
          optionError?.message ||
          "Unable to load quiz data."
        );
        setLoadingQuiz(false);
        return;
      }

      const options = optionRows || [];
      const optionIds = options.map(o => o.id);

      let optionTranslations = [];

      if (optionIds.length > 0) {
        const {
          data,
          error: optionTranslationError
        } = await supabase
          .from("option_translations")
          .select("option_id,language_code,option_text")
          .in("option_id", optionIds)
          .eq("language_code", language);

        if (!active) return;

        if (optionTranslationError) {
          setQuizError(optionTranslationError.message);
          setLoadingQuiz(false);
          return;
        }

        optionTranslations = data || [];
      }

      const questionTranslationMap = new Map(
        (questionTranslations || []).map(row => [
          row.question_id,
          row
        ])
      );

      const optionTranslationMap = new Map(
        optionTranslations.map(row => [
          row.option_id,
          row.option_text
        ])
      );

      const assembled = questions.map(q => {
        const translation = questionTranslationMap.get(q.id);

        const questionOptions = options
          .filter(option => option.question_id === q.id)
          .map(option => ({
            id: option.id,
            number: option.option_number,
            text: optionTranslationMap.get(option.id) || ""
          }))
          .filter(option => option.text);

        return {
          id: q.id,
          number: q.question_number,
          question: translation?.question_text || "",
          explanation: translation?.explanation || "",
          reference: translation?.scripture_reference || "",
          options: questionOptions
        };
      });

      const incomplete = assembled.find(
        q => !q.question || q.options.length !== 4
      );

      if (incomplete) {
        setQuizError(
          `Question ${incomplete.number} is missing its translated question or four translated options. Check the published quiz translations in Supabase.`
        );
        setQuizQuestions([]);
      } else {
        setQuizQuestions(assembled);
      }

      setLoadingQuiz(false);
    }

    loadQuiz();

    return () => {
      active = false;
    };
  }, [chapterId, language, quizReloadKey]);

  const selectBook = selectedBook => {
    if (!selectedBook) return;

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

  const selectChapter = selectedChapter => {
    if (!selectedChapter) return;

    const selectedIndex = chapters.findIndex(
      c => c.id === selectedChapter.id
    );

    if (
      selectedIndex < 0 ||
      !isChapterUnlocked(selectedChapter, selectedIndex)
    ) {
      return;
    }

    setChapter(selectedChapter.chapter_number);
    setChapterId(selectedChapter.id);

    setView("study");
    setRead(false);
    setAnswers({});
    setResult(null);

    setReadingExpanded(true);
    setQuizExpanded(true);
  };

  const setAnswer = (questionId, optionId) => {
    setAnswers(previous => ({
      ...previous,
      [questionId]: optionId
    }));
  };

  // Submit selected option IDs through the secure database function.
  const submit = async () => {
    if (
      !read ||
      !allAnswered ||
      submitting ||
      !chapterId
    ) {
      return;
    }

    setSubmitting(true);
    setQuizError("");

    try {
      const { data, error: rpcError } = await supabase.rpc(
        "submit_chapter_quiz",
        {
          p_chapter_id: chapterId,
          p_answers: answers
        }
      );

      if (rpcError) throw rpcError;

      if (
        !data ||
        typeof data.score === "undefined" ||
        !Array.isArray(data.results)
      ) {
        throw new Error(
          "The quiz service returned an unexpected response. Please check the submit_chapter_quiz database function."
        );
      }

      const total = Number(data.total_questions);
      const correct = Number(data.correct_answers);
      const pct = Math.round(Number(data.score));
      const passed = Boolean(data.passed);

      if (
        !Number.isFinite(total) ||
        !Number.isFinite(correct) ||
        !Number.isFinite(pct) ||
        total !== quizQuestions.length ||
        data.results.length !== quizQuestions.length
      ) {
        throw new Error(
          "The quiz result is incomplete. Please verify that every published question has one answer key in Supabase."
        );
      }

      const resultMap = new Map(
        data.results.map(row => [row.question_id, row])
      );

      const review = quizQuestions.map(q => {
        const row = resultMap.get(q.id);

        if (
          !row ||
          !row.correct_option_id ||
          !row.selected_option_id
        ) {
          throw new Error(
            `The answer review for question ${q.number} is incomplete. Check its answer key in Supabase.`
          );
        }

        return {
          questionId: q.id,
          selectedOptionId: row.selected_option_id,
          correctOptionId: row.correct_option_id,
          isCorrect: Boolean(row.is_correct),
          question: q.question,
          explanation: q.explanation,
          reference: q.reference,
          options: q.options
        };
      });

      const old = progress[currentKey] || {};

      const nextProgress = {
        ...progress,
        [currentKey]: {
          passed: passed || Boolean(old.passed),
          bestScore: Math.max(
            Number(old.bestScore) || 0,
            pct
          ),
          lastScore: pct,
          attempts: (Number(old.attempts) || 0) + 1
        }
      };

      setProgress(nextProgress);

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(nextProgress)
        );
      } catch (storageError) {
        console.error("Unable to save local progress:", storageError);
      }

      setResult({
        score: correct,
        total,
        pct,
        passed,
        review
      });
    } catch (submitError) {
      setQuizError(
        submitError.message ||
        "Unable to submit your answers. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const moveChapter = direction => {
    if (direction === 1) {
      if (!canMoveNext) return;
      selectChapter(nextChapter);
      return;
    }

    const previous = chapters[currentChapterIndex - 1];

    if (previous) {
      selectChapter(previous);
    }
  };

  // The first five books are currently the published reading collection.
  const publishedChapterCounts = {
    Genesis: 50,
    Exodus: 40,
    Leviticus: 27,
    Numbers: 36,
    Deuteronomy: 34
  };

  const totalPublishedChapters = books.reduce(
    (sum, b) => sum + (publishedChapterCounts[b.name] || 0),
    0
  );

  const pctComplete = totalPublishedChapters
    ? Math.min(
        100,
        Math.round(
          (completed / totalPublishedChapters) * 100
        )
      )
    : 0;

  return (
    <div className={dark ? "app dark" : "app"}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <BookOpen />
          </div>
          <div>
            <div className="brand-name">
              EOTC <span>Biblical Q&A</span>
            </div>
            <div className="brand-sub">
              ETHIOPIAN ORTHODOX TEWAHEDO CHURCH
            </div>
          </div>
        </div>

        <nav className="desktop-nav">
          <button onClick={() => setView("study")}>
            {t.home}
          </button>
          <button onClick={() => setView("library")}>
            {t.bible}
          </button>
          <button onClick={() => setView("progress")}>
            {t.progress}
          </button>
        </nav>

        <div className="top-actions">
          <div className="language-select">
            <Languages size={16} />
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
            >
              {languages.map(l => (
                <option
                  value={l.id}
                  key={l.id}
                  disabled={l.id !== "en"}
                >
                  {l.native} · {l.name}
                  {l.id !== "en" ? " (coming soon)" : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            className="icon-button"
            aria-label="Toggle dark mode"
            onClick={() => setDark(value => !value)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>

          <button
            className="icon-button mobile-only"
            aria-label="Toggle menu"
            onClick={() => setMenu(value => !value)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {menu && (
        <div className="mobile-menu">
          <button
            onClick={() => {
              setView("study");
              setMenu(false);
            }}
          >
            {t.home}
          </button>
          <button
            onClick={() => {
              setView("library");
              setMenu(false);
            }}
          >
            {t.bible}
          </button>
          <button
            onClick={() => {
              setView("progress");
              setMenu(false);
            }}
          >
            {t.progress}
          </button>
        </div>
      )}

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              SCRIPTURE · TRADITION · UNDERSTANDING
            </div>

            <h1>
              Read the Word.<br />
              <em>Learn. Grow. Continue.</em>
            </h1>

            <p>
              Read published Bible chapters, test your understanding,
              and progress through the Ethiopian Orthodox Tewahedo Bible.
            </p>

            <button
              className="hero-cta"
              onClick={() => setView("library")}
            >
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
            <div className="art-caption">
              “Your word is a lamp to my feet”
              <small>PSALM 119:105</small>
            </div>
          </div>
        </section>

        <section className="content-wrap">
          <div className="section-heading">
            <div>
              <div className="section-kicker">
                YOUR BIBLE LEARNING JOURNEY
              </div>

              <h2>
                {view === "library"
                  ? t.bible
                  : view === "progress"
                    ? t.progress
                    : `${book || "Bible"} ${chapter}`}
              </h2>

              <p>
                Reading is available for published chapters.
                Published assessments require 70% to pass.
              </p>
            </div>

            {view !== "progress" && books.length > 0 && (
              <div className="chapter-controls">
                <label>
                  <span>{t.book}</span>
                  <select
                    value={bookId}
                    onChange={e =>
                      selectBook(
                        books.find(b => b.id === e.target.value)
                      )
                    }
                  >
                    {books.map(b => (
                      <option value={b.id} key={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>{t.chapter}</span>
                  <select
                    value={chapterId}
                    onChange={e =>
                      selectChapter(
                        chapters.find(c => c.id === e.target.value)
                      )
                    }
                    disabled={!chapters.length || loadingChapters}
                  >
                    {chapters.map((c, index) => {
                      const unlocked = isChapterUnlocked(c, index);

                      return (
                        <option
                          value={c.id}
                          key={c.id}
                          disabled={!unlocked}
                        >
                          {c.chapter_number}
                          {!unlocked ? " 🔒" : ""}
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>
            )}
          </div>

          {error && (
            <div className="empty-state">
              <h3>Content loading issue</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>
                {t.retry}
              </button>
            </div>
          )}

          {loadingBooks && (
            <div className="empty-state">
              <BookOpen />
              <p>{t.loading}</p>
            </div>
          )}

          {!loadingBooks && !error && books.length === 0 && (
            <div className="empty-state">
              <BookOpen />
              <h3>{t.noBooks}</h3>
              <p>
                Only books with published status are shown in this library.
              </p>
            </div>
          )}

          {view === "library" && !loadingBooks && (
            <>
              <div className="search-box library-search">
                <Search />
                <input
                  value={bookSearch}
                  onChange={e => setBookSearch(e.target.value)}
                  placeholder={t.search}
                />
              </div>

              <div className="library-grid">
                {filteredBooks.map(b => (
                  <button
                    className="book-card"
                    key={b.id}
                    onClick={() => selectBook(b)}
                  >
                    <span className="book-category">
                      Published
                    </span>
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
                <div className="stat-card">
                  <b>{completed}</b>
                  <span>Chapters passed</span>
                </div>

                <div className="stat-card">
                  <b>
                    {Object.values(progress).reduce(
                      (n, p) => n + (Number(p?.attempts) || 0),
                      0
                    )}
                  </b>
                  <span>Test attempts</span>
                </div>

                <div className="stat-card">
                  <b>{pctComplete}%</b>
                  <span>
                    Completion of first five published books
                  </span>
                </div>
              </div>

              <div className="progress-panel">
                <div className="progress-top">
                  <span>Assessment progress</span>
                  <b>{completed} chapters passed</b>
                </div>

                <div className="progress-track">
                  <div style={{ width: `${pctComplete}%` }} />
                </div>
              </div>

              <h3>Chapter history</h3>

              {Object.entries(progress).length === 0 ? (
                <p className="muted">
                  Your completed chapters and scores will appear here.
                </p>
              ) : (
                Object.entries(progress).map(([key, p]) => (
                  <div className="history-row" key={key}>
                    <span>{key}</span>
                    <b>{p.bestScore}% best</b>
                    <span>{p.attempts} attempts</span>
                    {p.passed && (
                      <CheckCircle2 color="#27865d" />
                    )}
                  </div>
                ))
              )}

              <p className="muted">
                Progress is currently stored in this browser on this
                device. It does not sync between phones.
              </p>
            </div>
          )}

          {view === "study" && !loadingBooks && books.length > 0 && (
            <>
              <div className="study-toolbar">
                <div className="chapter-title">
                  <span className="chapter-icon">
                    <BookOpen />
                  </span>

                  <div>
                    <b>{book} {chapter}</b>
                    <small>
                      {verses.length
                        ? `${verses.length} published verses`
                        : "Published chapter reading"}
                    </small>
                  </div>
                </div>

                <div className="pass-rule">
                  <Trophy size={15} /> {t.passMark}
                </div>
              </div>

              {loadingChapters && (
                <div className="empty-state">
                  <p>{t.loading}</p>
                </div>
              )}

              {!loadingChapters && chapters.length === 0 && (
                <div className="empty-state">
                  <BookOpen />
                  <h3>{book}</h3>
                  <p>{t.noChapters}</p>
                </div>
              )}

              {!loadingChapters && chapters.length > 0 && (
                <>
                  <div className="read-panel">
                    <button
                      type="button"
                      className="read-step-toggle step-toggle"
                      aria-expanded={readingExpanded}
                      aria-controls="reading-panel"
                      onClick={() =>
                        setReadingExpanded(value => !value)
                      }
                    >
                      <span className="read-icon">
                        <BookOpen />
                      </span>

                      <span className="read-copy">
                        <b>Step 1 · {t.reading}</b>
                        <span>{t.textSource}</span>
                      </span>

                      <ChevronDown
                        className={`step-chevron ${
                          readingExpanded ? "expanded" : ""
                        }`}
                      />
                    </button>

                    <label className="read-check">
                      <input
                        type="checkbox"
                        checked={read}
                        disabled={
                          loadingVerses || verses.length === 0
                        }
                        onChange={e => setRead(e.target.checked)}
                      />
                      <span>{t.read}</span>
                    </label>
                  </div>

                  <div
                    id="reading-panel"
                    hidden={!readingExpanded}
                  >
                    {loadingVerses ? (
                      <div className="empty-state">
                        <p>{t.loading}</p>
                      </div>
                    ) : verses.length > 0 ? (
                      <article className="scripture-panel">
                        <div className="scripture-heading">
                          <span>{book} {chapter}</span>
                          <small>
                            World English Bible · WEB Classic
                          </small>
                        </div>

                        <div className="scripture-text">
                          {verses.map(v => (
                            <p key={v.id}>
                              <sup>{v.number}</sup>{v.text}
                            </p>
                          ))}
                        </div>
                      </article>
                    ) : (
                      <div className="empty-state">
                        <BookOpen />
                        <h3>{book} {chapter}</h3>
                        <p>{t.noVerses}</p>
                      </div>
                    )}
                  </div>

                  <div className="chapter-navigation">
                    <button
                      className="secondary-button"
                      disabled={currentChapterIndex <= 0}
                      onClick={() => moveChapter(-1)}
                    >
                      Previous chapter
                    </button>

                    <button
                      className="secondary-button"
                      disabled={!canMoveNext}
                      onClick={() => moveChapter(1)}
                    >
                      {t.next}
                      {!isCurrentChapterPassed &&
                        nextChapter &&
                        " 🔒"}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="quiz-heading quiz-step-toggle step-toggle"
                    aria-expanded={quizExpanded}
                    aria-controls="quiz-panel"
                    onClick={() =>
                      setQuizExpanded(value => !value)
                    }
                  >
                    <span className="quiz-heading-copy">
                      <b>Step 2 · {t.quiz}</b>
                      <span>
                        {loadingQuiz
                          ? "Loading assessment…"
                          : quizQuestions.length
                            ? `${quizQuestions.length} questions · 4 choices each · one correct answer`
                            : "Assessment availability"}
                      </span>
                    </span>

                    <span className="quiz-heading-actions">
                      <span className="quiz-count">
                        {Object.keys(answers).length}/
                        {quizQuestions.length} {t.answered}
                      </span>

                      <ChevronDown
                        className={`step-chevron ${
                          quizExpanded ? "expanded" : ""
                        }`}
                      />
                    </span>
                  </button>

                  <div id="quiz-panel" hidden={!quizExpanded}>
                    {loadingQuiz ? (
                      <div className="empty-state">
                        <p>Loading published assessment…</p>
                      </div>
                    ) : quizError ? (
                      <div className="empty-state">
                        <LockKeyhole />
                        <h3>Unable to load assessment</h3>
                        <p>{quizError}</p>
                        <button
                          onClick={() =>
                            setQuizReloadKey(value => value + 1)
                          }
                        >
                          {t.retry}
                        </button>
                      </div>
                    ) : quizQuestions.length === 0 ? (
                      <div className="empty-state assessment-notice">
                        <LockKeyhole />
                        <h3>Assessment not published</h3>
                        <p>
                          {t.assessmentPending} You can still read
                          the published chapter above. Quiz questions
                          will appear after they have been reviewed
                          and published.
                        </p>
                        <span className="status-pill">
                          Reading available · Assessment pending
                        </span>
                      </div>
                    ) : !result ? (
                      <>
                        <div className="quiz-list">
                          {quizQuestions.map((q, i) => (
                            <article
                              className="quiz-card"
                              key={q.id}
                            >
                              <div className="quiz-q-head">
                                <span className="question-number">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <b>{q.question}</b>
                              </div>

                              <div className="answer-options">
                                {q.options.map((option, j) => (
                                  <label
                                    className={
                                      answers[q.id] === option.id
                                        ? "option selected"
                                        : "option"
                                    }
                                    key={option.id}
                                  >
                                    <input
                                      type="radio"
                                      name={`q-${q.id}`}
                                      value={option.id}
                                      checked={
                                        answers[q.id] === option.id
                                      }
                                      onChange={() =>
                                        setAnswer(q.id, option.id)
                                      }
                                    />

                                    <span className="option-letter">
                                      {String.fromCharCode(65 + j)}
                                    </span>

                                    <span>{option.text}</span>
                                  </label>
                                ))}
                              </div>
                            </article>
                          ))}
                        </div>

                        <div className="submit-row">
                          <span>
                            {!read
                              ? t.readFirst
                              : !allAnswered
                                ? `Please answer all ${quizQuestions.length} questions.`
                                : t.passRule}
                          </span>

                          <button
                            disabled={
                              !read ||
                              !allAnswered ||
                              submitting
                            }
                            onClick={submit}
                          >
                            {submitting
                              ? "Submitting…"
                              : t.submit}
                            <ArrowRight size={16} />
                          </button>
                        </div>

                        {quizError && (
                          <div className="empty-state">
                            <p>{quizError}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="result-panel">
                        <div
                          className={
                            result.passed
                              ? "result-icon pass"
                              : "result-icon fail"
                          }
                        >
                          {result.passed
                            ? <Trophy />
                            : <RotateCcw />}
                        </div>

                        <div className="result-score">
                          {result.pct}%
                        </div>

                        <h3>
                          {result.passed ? t.pass : t.fail}
                        </h3>

                        <p>
                          {result.score} correct out of {result.total}.
                          {result.passed
                            ? " Excellent work! You passed this assessment."
                            : " You need at least 70% to pass. You can retake the test."}
                        </p>

                        <div className="result-bar">
                          <div
                            style={{
                              width: `${result.pct}%`
                            }}
                          />
                        </div>

                        <div className="result-actions">
                          <button
                            className="secondary-button"
                            onClick={() => {
                              setAnswers({});
                              setResult(null);
                              setRead(true);
                              setQuizError("");
                            }}
                          >
                            <RotateCcw size={15} />
                            {t.retake}
                          </button>

                          {result.passed && nextChapter && (
                            <button
                              className="secondary-button"
                              onClick={() => moveChapter(1)}
                            >
                              {t.next}
                              <ArrowRight size={15} />
                            </button>
                          )}
                        </div>

                        <div className="review-list">
                          <h4>{t.review}</h4>

                          {result.review.map((item, index) => {
                            const selected = item.options.find(
                              option =>
                                option.id === item.selectedOptionId
                            );

                            const correct = item.options.find(
                              option =>
                                option.id === item.correctOptionId
                            );

                            return (
                              <div
                                className="review-item"
                                key={item.questionId}
                              >
                                <span
                                  className={
                                    item.isCorrect
                                      ? "review-ok"
                                      : "review-bad"
                                  }
                                >
                                  {item.isCorrect ? "✓" : "×"}
                                </span>

                                <div>
                                  <b>
                                    {index + 1}. {item.question}
                                  </b>

                                  <small>
                                    {item.isCorrect
                                      ? t.correct
                                      : t.incorrect}
                                    {" · "}
                                    Your answer: {selected?.text || "—"}
                                    {" · "}
                                    Correct answer: {correct?.text || "—"}
                                    {item.reference
                                      ? ` · ${item.reference}`
                                      : ""}
                                  </small>

                                  {item.explanation && (
                                    <p>{item.explanation}</p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          <span>☦</span>
          <b>EOTC Biblical Q&A</b>
        </div>

        <p>
          Rooted in Scripture. Presented with respect for the Ethiopian
          Orthodox Tewahedo tradition.
        </p>

        <small>
          Only published Bible text and reviewed assessments are displayed.
        </small>
      </footer>
    </div>
  );
}
