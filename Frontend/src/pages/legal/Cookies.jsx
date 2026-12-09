import global from "../../css/Global.module.css";
import styles from "./Legal.module.css";

import Header from "../../components/landing/LandingHeader";
import Footer from "../../components/landing/LandingFooter";

export default function CookiesPolicy({theme, setTheme}) {
  return (
    <main className={global.page}>
      <Header theme = {theme} setTheme={setTheme}/>

      <div className={`${global.container} ${styles.legalContainer}`}>
        <section>
          <h1>Offcut Cookie Policy</h1>
          <p>
            Offcut stores in your browser only what it needs to work, with no
            analytics or tracking.
          </p>
        </section>

        <section>
          <h2>What is stored</h2>
          <span>In cookies or local storage:</span>
          <ul>
            <li>A sign-in token, to keep you logged in</li>
            <li>
              Your email address after sign-up, so you can resend the
              verification message
            </li>
            <li>Your light or dark theme choice</li>
          </ul>

          <p>
            These are needed for features you ask for, so there is no consent
            banner. Offcut sets no third-party cookies.
          </p>
        </section>

        <section>
          <h2>Your choices</h2>
          <p>
            You can clear them in your browser settings, which may sign you out.
            Questions go to{" "}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href="mailto:contact@useoffcut.online"
            >
              contact@useoffcut.online
            </a>
            .
          </p>
        </section>
      </div>
      <Footer />
    </main>
  );
}
