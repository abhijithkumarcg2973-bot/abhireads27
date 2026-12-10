import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addArticle,
  deleteArticle,
  fetchArticles,
  updateArticle,
} from "./articlesSlice.js";

const emptyForm = {
  title: "",
  description: "",
  season: "",
  episodeNumber: "",
};

function ArticleForm({ article, onClose, onSave }) {
  const [form, setForm] = useState(
    article
      ? {
          title: article.title,
          description: article.description,
          season: article.season,
          episodeNumber: article.episodeNumber,
        }
      : emptyForm,
  );

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      season: form.season.trim() || "—",
      episodeNumber: form.episodeNumber.trim() || "—",
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{article ? "Editing" : "New article"}</p>
            <h2 id="dialog-title">{article ? "Update article" : "Create an article"}</h2>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close form">
            ×
          </button>
        </div>
        <form className="article-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              autoFocus
              required
              maxLength={140}
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Give your article a title"
            />
          </label>
          <label>
            Description
            <textarea
              required
              rows="5"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Write a short description..."
            />
          </label>
          <div className="form-row">
            <label>
              Season
              <input
                name="season"
                value={form.season}
                onChange={handleChange}
                placeholder="e.g. 1"
              />
            </label>
            <label>
              Episode number
              <input
                name="episodeNumber"
                value={form.episodeNumber}
                onChange={handleChange}
                placeholder="e.g. 3"
              />
            </label>
          </div>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              {article ? "Save changes" : "Add article"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ArticleCard({ article, onRead, onEdit, onDelete }) {
  return (
    <article className="article-card">
      <div className="card-topline">
        <span className="episode-tag">Season {article.season} · Episode {article.episodeNumber}</span>
        <div className="card-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(article)} aria-label={`Edit ${article.title}`} title="Edit article">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.8 3.2a1.7 1.7 0 0 1 2.4 2.4L8 13.8l-3.2.8.8-3.2 8.2-8.2Z" /><path d="M11.8 5.2 14.8 8.2" /></svg>
          </button>
          <button className="icon-button delete-button" type="button" onClick={() => onDelete(article)} aria-label={`Delete ${article.title}`} title="Delete article">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2m2.5 0-.7 10H6.2l-.7-10m3 2.5v5m3-5v5" /></svg>
          </button>
        </div>
      </div>
      <h2 className="article-title">{article.title}</h2>
      <p className="article-description">{article.description}</p>
      <button className="read-link" type="button" onClick={() => onRead(article)}>
        Read article <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}

function ArticleReader({ article, onClose }) {
  return (
    <div
      className="modal-backdrop reader-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        className="reader-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-title"
      >
        <div className="reader-topline">
          <span className="episode-tag">
            Season {article.season} · Episode {article.episodeNumber}
          </span>
          <button
            className="icon-button close-button"
            type="button"
            onClick={onClose}
            aria-label="Close article"
          >
            ×
          </button>
        </div>
        <div className="reader-content">
          <p className="reader-kicker">ABHIREADS · TAKE YOUR TIME</p>
          <h2 id="reader-title">{article.title}</h2>
          <div className="reader-divider" />
          <p className="reader-description">{article.description}</p>
        </div>
        <div className="reader-footer">
          <span>End of article</span>
          <button className="button button-secondary" type="button" onClick={onClose}>
            Back to the list
          </button>
        </div>
      </article>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.articles);
  const [search, setSearch] = useState("");
  const [readingArticle, setReadingArticle] = useState(null);
  const [editingArticle, setEditingArticle] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    dispatch(fetchArticles());
  }, [dispatch]);

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return items;
    return items.filter((article) => article.title.toLocaleLowerCase().includes(query));
  }, [items, search]);

  function saveArticle(values) {
    if (editingArticle) {
      dispatch(updateArticle({ ...editingArticle, ...values }));
      setNotice("Article updated");
    } else {
      dispatch(addArticle({ ...values, id: `local-${Date.now()}` }));
      setNotice("Article added");
    }
    setEditingArticle(null);
    setIsAdding(false);
  }

  function removeArticle(article) {
    if (!window.confirm(`Delete "${article.title}"?`)) return;
    dispatch(deleteArticle(article.id));
    setNotice("Article deleted");
  }

  const isLoading = status === "idle" || status === "loading";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="AbhiReads home">
          <span className="brand-mark" aria-hidden="true">a</span>
          <span>AbhiReads</span>
        </a>
        <div className="sidebar-label">My library</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#articles">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3.5h8l4 4v9H4v-13Z" /><path d="M12 3.5v4h4M7 11h6M7 14h6" /></svg>
            <span>Articles</span>
            <span className="nav-count">{items.length}</span>
          </a>
        </nav>
      </aside>

      <main className="main-content" id="articles">
        <section className="content-wrap">
          <div className="page-heading">
            <div>
              <h1>AbhiReads</h1>
              <p className="page-subtitle">A little space for episode summaries and stories of your own.</p>
            </div>
            <button className="button button-primary add-button" onClick={() => setIsAdding(true)}>
              <span className="plus-icon">+</span> Add article
            </button>
          </div>

          <section className="reading-note" aria-label="Welcome to AbhiReads">
            <div className="reading-note-copy">
              <p className="reading-note-kicker">A READING ROOM</p>
              <h2>Pull up a chair.</h2>
              <p>Find something interesting, and read at your own pace.</p>
            </div>
            <div className="reading-note-art" aria-hidden="true">
              <span className="book-page book-page-left" />
              <span className="book-page book-page-right" />
            </div>
          </section>

          <div className="toolbar">
            <label className="search-box">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13.2 13.2 4 4" /></svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find an article..."
                aria-label="Search articles by title"
              />
              {search && <button className="clear-search" type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
            </label>
            <div className="results-label">
              {search
                ? `${filteredArticles.length} ${filteredArticles.length === 1 ? "match" : "matches"}`
                : `${items.length} ${items.length === 1 ? "article" : "articles"}`}
            </div>
          </div>

          {notice && <div className="visually-hidden" role="status">{notice}</div>}

          {isLoading ? (
            <div className="article-grid" aria-label="Loading articles">
              {Array.from({ length: 6 }, (_, index) => <div className="skeleton-card" key={index}><div className="skeleton-line short" /><div className="skeleton-line title" /><div className="skeleton-line" /><div className="skeleton-line medium" /></div>)}
            </div>
          ) : status === "failed" ? (
            <div className="state-panel error-panel">
              <span className="state-icon">!</span>
              <h2>We couldn’t load your articles</h2>
              <p>{error}</p>
              <button className="button button-secondary" onClick={() => dispatch(fetchArticles())}>Try again</button>
            </div>
          ) : filteredArticles.length > 0 ? (
            <div className="article-grid">
              {filteredArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onRead={setReadingArticle}
                  onEdit={setEditingArticle}
                  onDelete={removeArticle}
                />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <span className="empty-icon"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 8h16l8 8v24H12V8Z" /><path d="M28 8v9h8M18 25h12M18 31h12" /></svg></span>
              <h2>{search ? "No articles found" : "Nothing here yet"}</h2>
              <p>{search ? "Try a different title, or clear your search." : "Add an article and it’ll show up here."}</p>
              {search ? <button className="button button-secondary" onClick={() => setSearch("")}>Clear search</button> : <button className="button button-primary" onClick={() => setIsAdding(true)}>Create an article</button>}
            </div>
          )}
        </section>
        <footer className="page-footer">Episode details provided by the Futurama sample API.</footer>
      </main>

      {(isAdding || editingArticle) && (
        <ArticleForm
          article={editingArticle}
          onClose={() => {
            setIsAdding(false);
            setEditingArticle(null);
          }}
          onSave={saveArticle}
        />
      )}
      {readingArticle && (
        <ArticleReader
          article={readingArticle}
          onClose={() => setReadingArticle(null)}
        />
      )}
    </div>
  );
}
