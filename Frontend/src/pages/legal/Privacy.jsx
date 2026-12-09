import global from "../../css/Global.module.css";
import styles from "./Legal.module.css";

import Header from "../../components/landing/LandingHeader";
import Footer from "../../components/landing/LandingFooter";

export default function PrivacyPolicy({theme, setTheme}) {
  return (
    <main className={global.page}>
      <Header theme = {theme} setTheme={setTheme}/>
      <div className={`${global.container} ${styles.legalContainer}`}>
        <section>
          <h1>Offcut Privacy Policy</h1>
          <p>
            Offcut is a personal project that stores your account and files so
            the app works. I do not sell your data or track you.
          </p>
        </section>

        <section>
          <h2>Who runs it</h2>
          <p>
            Xhibril, based in Albania. Contact: {""}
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

        <section>
          <h2>What I collect and why</h2>

          <ul>
            <li>
              Username, email and password, to create your account and sign you
              in. All three are required. Your password is stored hashed.
            </li>

            <li>Files and folders, to save them and show them to you.</li>

            <li>
              IP address and basic request details, to rate limit and stop
              abuse.
            </li>
          </ul>

          <p>
            Account details and files are needed to provide the service you
            signed up for. IP addresses are used out of a legitimate interest in
            keeping Offcut secure. I only send account emails, such as
            verification and password reset.
          </p>
        </section>

        <section>
          <h2>Who can see it</h2>

          <p>
            Other users cannot see your files. Files are not end-to-end
            encrypted, so as the server admin I can technically access them. I
            do not read them unless you ask for help, there is a report of
            abuse, or the law requires it.
          </p>

          <p>
            Companies that host the app and database and send its emails process
            data for me, and may be outside Albania. Apart from them, I share
            data only if the law requires it.
          </p>
        </section>

        <section>
          <h2>How long I keep it</h2>
          <p>
            Your account and files are kept until you delete them. Deleting your
            account removes them from the live database immediately and cannot
            be undone. Copies may remain in backups and logs until routinely
            overwritten, and ban records may be kept to stop repeat abuse.
          </p>
        </section>

        <section>
          <h2>Your rights</h2>
          <p>
            You can export your data with the export button in the app and
            delete your account at any time. You also have the right to correct
            or restrict your data, and to object to how it is used.
          </p>

          <p>
            You can complain to Albania's Information and Data Protection
            Commissioner{" "}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href="https://www.idp.al"
            >
              idp.al
            </a>{" "}
            or your local data protection authority.
          </p>
        </section>
        <section>
          <h2>Age and changes</h2>
          <p>
            Offcut is not for anyone under 16. I will update this page if how I
            handle data changes.
          </p>
        </section>
      </div>

      <Footer />
    </main>
  );
}
