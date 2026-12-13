import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../store.jsx";
import { Avatar } from "./ui.jsx";
import { Icon } from "./Icon.jsx";
import { BRAND } from "../data.js";

// Brauzer "ilovani örnatiş"ga ruxsat bersa, tugma çiqadi
function InstallBtn() {
  const [ev, setEv] = useState(null);
  useEffect(() => {
    const on = (e) => {
      e.preventDefault();
      setEv(e);
    };
    const done = () => setEv(null);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", on);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  if (!ev) return null;
  return (
    <button
      className="btn ghost install"
      title="Telefonga örnatiş"
      onClick={async () => {
        ev.prompt();
        await ev.userChoice;
        setEv(null);
      }}
    >
      <Icon name="download" size={16} />
      <span>Örnatiş</span>
    </button>
  );
}

export default function Navbar() {
  const { me, user, role, isManager, isStaff, logout, theme, setTheme } =
    useApp();
  const nav = useNavigate();
  return (
    <header className="nav">
      <div className="container nav-in">
        <Link to="/" className="logo" aria-label={BRAND}>
          <img
            className="logo-img logo-for-dark"
            src="/logo-white.png"
            alt={BRAND}
          />
          <img
            className="logo-img logo-for-light"
            src="/logo-blue.png"
            alt=""
            aria-hidden="true"
          />
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">
            Kurslar
          </NavLink>
          {me && (
            <NavLink
              to={user ? "/panel/reyting" : "/reyting"}
              className="nav-link"
            >
              Reyting
            </NavLink>
          )}
          {isManager && (
            <NavLink to="/admin" className="nav-link">
              Admin panel
            </NavLink>
          )}
          {isStaff && (
            <NavLink to="/ustoz" className="nav-link">
              Vazifalar
            </NavLink>
          )}
        </nav>
        <div className="nav-right">
          <InstallBtn />
          <button
            className="icon-btn"
            aria-label="Oq/qora rejim"
            title="Oq/qora rejim"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>
          {me ? (
            <>
              <Link
                to={user ? "/panel" : "/profil"}
                className="chip"
                title="Kabinet"
              >
                <Avatar p={me} size={26} />{" "}
                <span className="chip-t">
                  {me.firstName}
                  {role === "student"
                    ? ""
                    : " • " +
                      (role === "owner"
                        ? "Egasi"
                        : role === "admin"
                          ? "Admin"
                          : "Öqituvçi")}
                </span>
              </Link>
              <button
                className="btn ghost"
                onClick={() => {
                  logout();
                  nav("/");
                }}
              >
                Çiqiş
              </button>
            </>
          ) : (
            <>
              <Link className="btn ghost" to="/kiris">
                Kiriş
              </Link>
              <Link className="btn solid" to="/royxat">
                Röyxatdan ötiş
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
