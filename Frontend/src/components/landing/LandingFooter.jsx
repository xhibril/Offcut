import styles from "./LandingFooter.module.css";
import global from "../../css/Global.module.css";
import { useNavigate } from "react-router-dom";

export default function Footer() {
  const nav = useNavigate();

  return (
    <div className={styles.footerContainer}>
      <div className={`${global.container} ${styles.footer}`}>
        <div className={styles.footerBrand}>
          <h2>OFFCUT</h2>

          <span>© {new Date().getFullYear()} Offcut. All rights reserved.</span>
        </div>

        <div className={styles.footerInfo}>
         
            <a   href="https://github.com/xhibril/Offcut"
              target="_blank"
              rel="noopener noreferrer">
              GitHub
            </a>

       
        <a href="mailto:contact@useoffcut.online"
            target="_blank" rel="noopener noreferrer">
              Contact
            </a>

            <a target="_blank" rel="noopener noreferrer" onClick={() => nav("/terms")}>
              Terms of Service
            </a>

            <a
              onClick={() => nav("/privacy")}
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>

            <a
              onClick={() => nav("/cookies")}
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
