import styles from "./Landing.module.css";
import global from "../../css/Global.module.css";
import { Folder } from "lucide-react";
import { SiPython, SiJavascript } from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/landing/LandingHeader.jsx";
import Footer from "../../components/landing/LandingFooter.jsx";
import { RiFile2Fill } from "react-icons/ri";

const effectSnippet = `const [value, setValue] = useState(0);
const [isSaving, setIsSaving] = useState(false);

useEffect(() => {
  const timer = setTimeout(() => {
    console.log(value);
    setIsSaving(false);
  }, 500);
  return () => clearTimeout(timer);
}, [value]);`;

const mergerSnippet = `defaults = {"theme": "dark", "lang": "en"}
user = {"lang": "fr", "font_size": 16}

merged = defaults.copy()
merged.update(user)
merged["updated_at"] = "today"

print(f"Theme: {merged['theme']}")
print(f"Language: {merged['lang']}")
print(merged)`;

const apiSnippet = `export async function getSnippets() {
  const response = await fetch("/api/snippets");

  if (!response.ok) {
    throw new Error("Could not load snippets");
  }

  const snippets = await response.json();
  return snippets;
}`;

const javaSnippet = `public class App {
  public static void main(String[] args) {
    String name = "Snipr";
    int snippetCount = 4;
    
    String message = "Welcome to " + name;
    System.out.println(message);
    System.out.println("Saved snippets: " + snippetCount);
    System.out.println("Your library is ready");
  }
}`;

const sections = {
  organize: {
    label: "Organize",
    features: [
      {
        title: "Folders & nesting",
        desc: "Folders inside folders, like your file tree.",
      },
      { title: "Tags", desc: "Label snippets and filter by them." },
      { title: "Favorites", desc: "Star the ones you use all the time." },
      {
        title: "Pin to top",
        desc: "Keep a few snippets above the rest of a folder.",
      },
      { title: "Drag & drop", desc: "Move snippets between folders." },
    ],
  },

  search: {
    label: "Search",
    features: [
      {
        title: "Instant search",
        desc: "Find by title, code or tag as you type.",
      },
      {
        title: "Filter by language",
        desc: "Show only Python, only React, and so on.",
      },
      {
        title: "Recent snippets",
        desc: "The last ones you opened or copied.",
      },
    ],
  },

  storage: {
    label: "Storage & account",
    features: [
      {
        title: "Saved to your account",
        desc: "Snippets are stored on the server, not in your browser, so clearing your cache won't delete them.",
      },
      {
        title: "Login from anywhere",
        desc: "Log in on any device and your whole library is there.",
      },
      {
        title: "Export your data",
        desc: "Download everything as JSON whenever you want.",
      },
    ],
  },
};

export default function Landing({ theme, setTheme }) {
  const [code, setCode] = useState(effectSnippet);
  const [selectedCategory, setSelectedCategory] = useState("organize");
  const [title, setTitle] = useState("useEffect.js");
  const nav = useNavigate();

  return (
    <>
      <Header theme={theme} setTheme={setTheme} />
      <main className = {styles.landingContainer}>
        <section>
          <div className={global.container}>
            <div className={styles.heroContent}>
              <h1>Stop digging through old projects for that one snippet.</h1>
              <p>
                Save your snippets, group them in folders, copy them when you
                need them.
              </p>

              <div className={styles.heroActions}>
                <a
                  className={`${global.btn} ${global.btnPrimary} ${styles.action}`}
                  onClick={() => nav("/dashboard")}
                >
                  <span> Get started</span>
                </a>
                <a
                  className={`${global.btn} ${global.btnSecondary} ${styles.action}`}
                  href="#features"
                >
                  <span> Explore features</span>
                </a>
              </div>
            </div>

            <div className={styles.preview}>
              <aside className={styles.previewFiles}>
                
                <ul className={styles.fileList}>
                  <li className={styles.fileItem}>
                    <Folder className={styles.folderIcon} />
                    <span>Javascript</span>
                  </li>

                  <li className={styles.fileItem}>
                    <Folder className={styles.folderIcon} />
                    <span>React</span>
                  </li>

                  <li
                    className={styles.fileItem}
                    onClick={() => {
                      setTitle("useEffect.js");
                      setCode(effectSnippet);
                    }}
                  >
                    <RiFile2Fill className={styles.fileIcon} />
                    <span>useEffect.js</span>
                  </li>

                  <li
                    className={styles.fileItem}
                    onClick={() => {
                      setTitle("Merger.py");
                      setCode(mergerSnippet);
                    }}
                  >
                    <RiFile2Fill className={styles.fileIcon} />
                    <span>Merger.py</span>
                  </li>

                  <li
                    className={styles.fileItem}
                    onClick={() => {
                      setTitle("api.js");
                      setCode(apiSnippet);
                    }}
                  >
                    <RiFile2Fill className={styles.fileIcon} />
                    <span>api.js</span>
                  </li>

                  <li
                    className={styles.fileItem}
                    onClick={() => {
                      setTitle("App.java");
                      setCode(javaSnippet);
                    }}
                  >
                    <RiFile2Fill className={styles.fileIcon} />
                    <span>App.java</span>
                  </li>
                </ul>
              </aside>

              <div className={styles.previewCode}>
                <h4 className={styles.previewCodeTitle}>{title}</h4>
                <p className={styles.previewCodeBody}>{code}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="about">
          <div className={global.container}>
            <h2 className={styles.sectionTitle}>ABOUT</h2>

            <div className={styles.aboutGrid}>
              <article className={styles.aboutArticle}>
                <h2>Why Offcut?</h2>
                <p>
                  {`Offcut was made to make life a little easier for developers.
                  Save snippets, find them when you need them, and reuse them
                  without having to dig through old projects or files.`}
                </p>
              </article>

              <article className={styles.aboutArticle}>
                <h2>The idea</h2>
                <p>
                  {`Keep the interface simple, avoid unnecessary clutter, and
                  focus on getting things done. And you don't have to be a
                  developer to use it. Offcut works just as well for keeping
                  notes and other useful information.`}
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="features">
          <div className={global.container}>
            <h2 className={styles.sectionTitle}>FEATURES</h2>

            <div className={styles.features}>
              <aside className={styles.featureSidebar}>
                <ul className={styles.featuresCategory}>
                  {Object.entries(sections).map(([key, section]) => (
                    <li
                      key={key}
                      className={`${styles.categoryItem} ${selectedCategory === key ? styles.selectedCategory : ""}`}
                      onClick={() => setSelectedCategory(key)}
                    >
                      <span>{section.label}</span>
                      <span>{section.features.length}</span>
                    </li>
                  ))}
                </ul>
              </aside>

              <div className={styles.featuresList}>
                {sections[selectedCategory].features.map((f) => (
                  <div key={f.title} className={styles.featureItem}>
                    <h4>{f.title}</h4>
                    <span>{f.desc}</span>
                  </div>
                ))}

                <div className={styles.categoryDetails}>
                  <h3>{sections[selectedCategory].label}</h3>
                  <span>{sections[selectedCategory].features.length}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
