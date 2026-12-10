import styles from "./LandingHeader.module.css";
import global from "../../css/Global.module.css";
import OffcutLogo from "../../components/ui/OffcutLogo.jsx";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ThemeIcon } from "../../components/ui/SmallComponents.jsx";
import { ArrowUpRight, Menu } from "lucide-react";
import { useState, useRef } from "react";

export default function Header({ theme, setTheme }) {
  const nav = useNavigate();
  const mobileMenuRef = useRef(null);

  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;

    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: "smooth" });
  }, [hash, key]);

  const [toggleMobileMenu, setToggleMobileMenu] = useState(false);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setToggleMobileMenu(window.innerWidth < 768);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // stop the page behind the panel from scrolling
  useEffect(() => {
    document.body.style.overflow = openMobileMenu ? "hidden" : "";
  }, [openMobileMenu]);

  useEffect(() => {
    const closeMobileMenu = (e) => {
      const mobileMenuButtonClick = mobileMenuRef.current?.contains(e.target);

      if (!mobileMenuButtonClick) {
        setOpenMobileMenu(false);
      }
    };

    window.addEventListener("click", closeMobileMenu);

    return () => {
      window.removeEventListener("click", closeMobileMenu);
    };
  }, []);

  return (
    <header>
      <header className={styles.headerContainer}>
        <div className={`${styles.headerTop} ${global.container}`}>
          <div className={styles.headerBrand}>
            <OffcutLogo className={styles.logo} />
            <h1 onClick={() => nav("/")}>OFFCUT</h1>
          </div>

          {openMobileMenu && toggleMobileMenu && (
            <div className={styles.mobileMenu}>
              <div className={styles.mobileNav}>
                <Link to="/#about">About</Link>
                <Link to="/#features">Features</Link>
                <a onClick={() => nav("/support")}>Support</a>
              </div>

              <div className={styles.mobileMenuFooter}>
                <a
                  className={`${global.btn} ${global.btnPrimary} ${styles.action}`}
                  onClick={() => nav("/login")}
                >
                  <span>Try now</span>
                  <ArrowUpRight className={styles.actionIcon} />
                </a>

                <button
                  className={`${global.themeBtn} ${styles.themeBtn}`}
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                >
                  <ThemeIcon theme={theme} />
                </button>
              </div>
            </div>
          )}

          {toggleMobileMenu ? (
            <Menu
              ref={mobileMenuRef}
              className={styles.toggleMobileMenu}
              onClick={() => setOpenMobileMenu(!openMobileMenu)}
            />
          ) : (
            <>
              <div className={styles.headerNav}>
                <nav className={styles.nav}>
                  <Link to="/#about">About</Link>
                  <Link to="/#features">Features</Link>
                  <a onClick={() => nav("/support")}>Support</a>
                </nav>
              </div>

              <div className={styles.headerActions}>
                <button
                  className={`${global.themeBtn} ${styles.themeBtn}`}
                  onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                >
                  <ThemeIcon theme={theme} />
                </button>

                <a
                  className={`${global.btn} ${global.btnPrimary} ${styles.action}`}
                  onClick={() => nav("/login")}
                >
                  <span>Try now</span>
                  <ArrowUpRight className={styles.actionIcon} />
                </a>
              </div>
            </>
          )}
        </div>
      </header>

      <div className={styles.headerSpacer}></div>
    </header>
  );
}
