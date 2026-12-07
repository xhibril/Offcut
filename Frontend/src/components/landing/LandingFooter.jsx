import styles from "./LandingFooter.module.css";
import global from "../../css/Global.module.css";

export default function Footer() {
  return (
    <div className={styles.footerContainer}>
      <div className={`${global.container} ${styles.footer}`}>
        <div className={styles.footerBrand}>
          <h2>OFFCUT</h2>

          <span>© {new Date().getFullYear()} Offcut. All rights reserved.</span>
        </div>

        <div className={styles.footerInfo}>
         
            <a target="_blank" rel="noopener noreferrer">
              GitHub
            </a>

            <a target="_blank" rel="noopener noreferrer">
              Contact
            </a>

            <a target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>

            <a
              href="https://github.com/xhibril"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>

            <a
              href="https://github.com/xhibril"
              target="_blank"
              rel="noopener noreferrer"
            >
              Cookie Policy
            </a>
      
        </div>
      </div>
    </div>
  );
}
