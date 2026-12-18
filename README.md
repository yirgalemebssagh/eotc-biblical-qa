# EOTC Biblical Q&A — Prototype

A responsive React + Vite front-end prototype for an Ethiopian Orthodox Tewahedo Church Biblical Q&A application.

## Included in this prototype
- Responsive desktop, tablet, and mobile layout
- Language selector for English, Amharic, Ge'ez, Tigrinya, and Afaan Oromo
- Bible book and chapter selectors
- 10 sample questions and answers for Genesis 1 (English source content)
- Expand/collapse answers, search, bookmarks, and dark mode
- Content-status messaging for chapters and translations that have not yet been reviewed/published

## Run locally
Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build
```bash
npm run build
npm run preview
```

## Important content note
This is a UI prototype, not a complete or approved EOTC Bible database. The book list is an illustrative starter list and must be reconciled against the official EOTC canon and its accepted book/chapter structure before production. Genesis 1 contains ten English sample Q&As. Other chapters and the four additional language versions are marked as not yet published/reviewed.

Before launch:
1. Confirm the canon and chapter numbering with EOTC clergy/scholars.
2. Confirm Bible text/publication rights and source editions for all languages.
3. Have each answer and translation reviewed by qualified EOTC reviewers.
4. Add a production database, authentication, editorial workflow, and audited source citations.

## Suggested next architecture
- Frontend: React + Vite
- Database/API: Supabase (PostgreSQL)
- Core tables: `books`, `chapters`, `questions`, `answers`, `languages`, `translations`, `scripture_references`, `sources`, `review_records`, `user_bookmarks`
- Content model: one canonical question ID per chapter question, with separately reviewed language-specific question/answer translations.
- AI: retrieval from approved EOTC sources only; return citations and clearly distinguish direct Scripture quotations from commentary.


## Chapter quiz progression (prototype update)
- 10 multiple-choice questions, four options each, one correct answer for Genesis 1.
- User must confirm they read the chapter before starting/submitting.
- Score calculated automatically; 70% (7/10) passes.
- Failed attempts can be retaken; answer explanations and references appear after submission.
- Passing unlocks the next chapter in sequence.
- Progress, best score, last score, and attempt count are saved in browser localStorage on that browser/device.
- Other chapters remain unavailable until reviewed question content is authored and published.
- This local browser progress is not yet synced across devices or user accounts; production requires Supabase authentication and server-side progress tables.
