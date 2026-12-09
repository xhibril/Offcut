import Header from "../../components/landing/LandingHeader";
import Footer from "../../components/landing/LandingFooter";
import global from "../../css/Global.module.css";
import styles from "./Legal.module.css";

export default function TermsOfService({theme, setTheme}) {
  return (
    <main className={global.page}>
      <Header theme = {theme} setTheme={setTheme}/>

      <div className={`${global.container} ${styles.legalContainer}`}>
        <section>
          <h1>Offcut Terms of Service</h1>

          <p>
            Offcut is a free personal project run by Xhibril in Albania. By
            creating an account you accept these terms.
          </p>
        </section>

        <section>
          <h2>Your account</h2>
          <p>You must be at least 16. Keep your password private.</p>
        </section>

        <section>
          <h2>Your files</h2>

          <p>
            They stay yours. You let me store and back them up only to run
            Offcut. Keep your own copy of anything important, and do not store
            passwords or API keys.
          </p>
        </section>

        <section>
          <h2>Do not</h2>

          <ul className={styles.lists}>
            <li>
              Store anything illegal or anything that infringes someone's rights
            </li>

            <li>Spread malware or attack others</li>

            <li>
              Attack or overload Offcut, or access other people's accounts
            </li>

            <li>Get around rate limits or bans</li>
          </ul>
        </section>

        <section>
          <h2>Bans and reports</h2>

          <p>
            I may rate limit or ban accounts and IP addresses, or remove
            content, for breaking these rules. Where I can, I will email account
            holders the reason, and you can reply to contest it. Report abuse or
            illegal content to{" "}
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
          <h2>Deleting your account</h2>
          <p>
            You can delete your account at any time. Your account and files are
            removed immediately and cannot be recovered. Use the export button
            first if you want a copy.
          </p>
        </section>

        <section>
          <h2>No guarantees</h2>
          <p>
            Offcut is provided as is. It may break, change or shut down; if I
            shut it down, I will try to email you first. To the extent the law
            allows, I am not liable for lost data or other losses. Nothing here
            limits rights or liability that cannot legally be limited.
          </p>
        </section>

        <section>
          <h2>Code, law and changes</h2>
          <p>
            The source code is at{" "}
            <a
              href="https://github.com/xhibril/Offcut"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/xhibril/Offcut
            </a>{" "}
            under the license shown there; these terms cover only the hosted
            service. Albanian law applies, without removing consumer protections
            where you live. I will email you about significant changes to these
            terms.
          </p>
        </section>
      </div>

      <Footer />
    </main>
  );
}
