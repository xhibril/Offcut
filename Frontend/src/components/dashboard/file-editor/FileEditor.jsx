import styles from "./FileEditor.module.css";
import { useState, useEffect, useRef } from "react";
import apiFetch from "../../utils/Api";
import { ValidateInput } from "../../utils/Validation";
import { useNavigate } from "react-router-dom";
import TagInput from "../../ui/TagInput";
import { Tag } from "lucide-react";
import {
  ChevronDown,
  ChevronUp,
  Save,
  CircleDot,
  Download,
  Copy,
} from "lucide-react";

const copyText = (text) => {
  navigator.clipboard.writeText(text);
};

export default function FileEditor({ setFiles, file, notify, page }) {
  const [isLoading, setIsLoading] = useState(false);
  const [toggleTags, setToggleTags] = useState(false);
  const readOnlyMode = page === "DELETED";

  const nav = useNavigate();

  const [draft, setDraft] = useState({
    title: file.title || "",
    body: file.body || "",
    tags: file.tags || [],
  });

  const [original, setOriginal] = useState({
    title: file.title || "",
    body: file.body || "",
    tags: file.tags || [],
  });

  const dirty = JSON.stringify(draft) !== JSON.stringify(original);

  function validateDraft(draft) {


    if(!draft.title){
         notify("File title cannot be empty", "ERROR");
      return false;
    }


    if (draft.title.length > 120) {
      notify("File title cannot be more than 120 characters", "ERROR");
      return false;
    }
    if (draft.body.length > 100_000) {
      notify("File body limit exceeded", "ERROR");
      return false;
    }

    for (const tag of draft.tags ?? []) {
      if (ValidateInput(tag, "TAG") !== "VALID") {
        notify(`${tag} is not a valid tag`, "ERORR");
        return false;
      }
    }

    return true;
  }

  const latest = useRef({ dirty, draft, file });
  latest.current = { dirty, draft, file };

  // save when changing snippets
  useEffect(
    () => () => {
      if (latest.current.dirty) {
        updateSnippet({
          ...latest.current.file,
          ...latest.current.draft,
        });
      }
    },
    [],
  );



useEffect(() => {
  if (!dirty) return;

  const handleBeforeUnload = (event) => {
    event.preventDefault();
    event.returnValue = "";
  };

  window.addEventListener("beforeunload", handleBeforeUnload);

  return () => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  };
}, [dirty]);



  // auto save
  useEffect(() => {
  const timer = setTimeout(() => {
    if (!dirty || !validateDraft(draft)) return;


      const snippet = {
        ...file,
        ...draft,
      };
      updateSnippet(snippet);
    }, 5000);
    return () => clearTimeout(timer);
  }, [draft, file]);

  async function updateSnippet(snippet) {
    if (isLoading) return;
    const previousSnippet = file;
    const previousOriginal = original;

    if (!validateDraft(snippet)) return;

    // opt update
    setFiles((prev) =>
      prev.map((file) => (file.id === snippet.id ? snippet : file)),
    );

    const { title, body, tags } = snippet;

    const optOriginal = {
      title: title,
      body: body,
      tags: tags,
    };

    setOriginal(optOriginal);

    try {
      setIsLoading(true);

      const res = await apiFetch(
        "/snippets",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: snippet.id,
            body: snippet.body,
            title: snippet.title,
            tags: snippet.tags,
            parentId: snippet.parentId,
          }),
        },
        notify,
        nav,
      );

      if (!res) {
        rollbackSave(previousSnippet, previousOriginal);

        return;
      }
      const data = await res.json();

      if (!res.ok) {
        notify(data.message || "Could not update snippet", "ERROR");
        rollbackSave(previousSnippet, previousOriginal);

        return;
      }
    } finally {
      setIsLoading(false);
    }
  }

  function rollbackSave(previousSnippet, previousOriginal) {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === previousSnippet.id ? previousSnippet : file,
      ),
    );
    setOriginal(previousOriginal);
  }

  return (
    <>
      <div
        className={styles.file}
        onKeyDown={(e) => {
          if (e.ctrlKey && e.key === "s") {
            e.preventDefault();

            if (dirty) {
              const snippet = {
                ...file,
                ...draft,
              };
              updateSnippet(snippet);
            }
          }
        }}
      >
        <div className={styles.fileInfo}>
          <textarea
            disabled={readOnlyMode}
            type="text"
            className={styles.fileTitle}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />

          <div className={styles.fileActions}>
            <div
              className={styles.toggleTags}
              onClick={() => setToggleTags(!toggleTags)}
            >
              <div className={styles.toggleTagsInfo}>
                <Tag className={styles.tagsIcon} />
                <span> Tags ({draft?.tags?.length ?? 0})</span>
              </div>

              {toggleTags ? (
                <ChevronUp className={styles.toggleTagsBtn} />
              ) : (
                <ChevronDown className={styles.toggleTagsBtn} />
              )}
            </div>

            {toggleTags && (
              <TagInput
                className={styles.tagInput}
                tags={draft?.tags}
                onChange={setDraft}
                maxTags={5}
                readOnlyMode={readOnlyMode}
              />
            )}

            <button
              className={styles.action}
              onClick={() => {
                copyText(file?.body);
              }}
            >
              <Copy className={styles.actionIcon} />
              Copy
            </button>
          </div>
        </div>

        <textarea
          className={styles.fileContent}
          disabled={readOnlyMode}
          value={draft.body}
          onChange={(e) => setDraft({ ...draft, body: e.target.value })}
        >
          {draft.body}
        </textarea>

        {dirty && (
          <div className={styles.saveContainer}>
            <div className={styles.saveStatus}>
              <span className={styles.status}>Unsaved changes</span>
            </div>

            <span className={styles.divider}></span>

            <button
              className={styles.saveBtn}
              onClick={() => {
                const snippet = {
                  ...file,
                  ...draft,
                };
                updateSnippet(snippet);
              }}
            >
              <Save className={styles.saveBtnIcon} />
              <span className={styles.saveBtnText}>Save</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
