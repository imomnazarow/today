import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES, ALL, money, BRAND } from "../data.js";
import { useApp } from "../store.jsx";
import { Avatar, Stars, StarInput, Modal } from "../components/ui.jsx";

export function CourseCard({ c }) {
  const { hasAccess, teacherOf, courseRating, isStaff } = useApp();
  const t = teacherOf(c);
  const r = courseRating(c.id);
  const owned = !isStaff && hasAccess(c.id);
  return (
    <Link to={`/kurs/${c.id}`} className="course-card">
      <div className="cc-top">
        <div className="cc-tags">
          <span className="tag">{c.category}</span>
          {owned ? (
            <span className="badge own">✓ SOTIB OLINGAN</span>
          ) : (
            c.badge && <span className="badge">{c.badge}</span>
          )}
        </div>
        <h3>{c.title}</h3>
      </div>
      <div className="cc-body">
        <div className="mentor">
          <Avatar p={t} />
          <div>
            <b>{t ? `${t.firstName} ${t.lastName}` : "—"}</b>
            {r.n > 0 && <Stars value={r.avg} n={r.n} />}
          </div>
        </div>
        <div className="cc-meta">
          <div>
            <small>Davomiyligi</small>
            <b>{c.months} oy</b>
          </div>
          <div>
            <small>Daraja</small>
            <b className="acc">{c.level}</b>
          </div>
        </div>
        <div className="cc-foot">
          <strong>{money(c.price)}</strong>
          <span className="acc">Batafsil →</span>
        </div>
      </div>
    </Link>
  );
}

function RateModal({ onClose }) {
  const { ratePlatform, pReviews, user } = useApp();
  const mine = pReviews.find((p) => p.userId === user?.id);
  const [stars, setStars] = useState(mine?.stars || 0);
  const [text, setText] = useState(mine?.text || "");
  const [err, setErr] = useState("");
  const send = () => {
    const r = ratePlatform(stars, text);
    r.ok ? onClose() : setErr(r.error);
  };
  return (
    <Modal title={`${BRAND}'ni baholang`} onClose={onClose}>
      <StarInput value={stars} onChange={setStars} />
      <label>
        Fikringiz (ixtiyoriy)
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
        />
      </label>
      {err && <div className="error">{err}</div>}
      <button className="btn accent block" onClick={send}>
        Yuboriş
      </button>
    </Modal>
  );
}

export default function Home() {
  const { courses, platformRating, user } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState(ALL);
  const [rate, setRate] = useState(false);
  const pr = platformRating();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (cat === ALL || c.category === cat) &&
        c.title.toLowerCase().includes(s),
    );
  }, [courses, q, cat]);
  const { teacherOf } = useApp();
  const shown = q.trim()
    ? courses.filter(
        (c) =>
          (cat === ALL || c.category === cat) &&
          `${c.title} ${teacherOf(c)?.firstName} ${teacherOf(c)?.lastName}`
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
      )
    : list;

  return (
    <main>
      <section className="hero">
        <div className="container hero-in">
          <h1>
            Dasturlaş va Dizaynni <span className="grad">Professional</span>{" "}
            darajada örganing
          </h1>
          <label className="search">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Kurslar yoki öqituvçilar böyiça qidiriş…"
            />
          </label>
          {user && (
            <div className="platform-rate">
              {pr.n > 0 && <Stars value={pr.avg} n={pr.n} />}
              <button className="link-btn" onClick={() => setRate(true)}>
                {BRAND}'ni baholaş
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="container catalog" id="kurslar">
        <div className="cat-head">
          <h2>Katalogdagi Kurslarimiz</h2>
          <div className="filters">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={"filter" + (c === cat ? " active" : "")}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        {shown.length ? (
          <div className="grid">
            {shown.map((c) => (
              <CourseCard key={c.id} c={c} />
            ))}
          </div>
        ) : (
          <div className="empty">
            Heç narsa topilmadi. Boşqa söz bilan qidirib körin.
          </div>
        )}
      </section>
      {rate && <RateModal onClose={() => setRate(false)} />}
    </main>
  );
}
