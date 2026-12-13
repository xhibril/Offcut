import styles from "../file-editor/FileEditor.module.css";
import {
  RiFileAddLine,
  RiFolderAddLine,
  RiFileSearchLine,
} from "react-icons/ri";

export default function DefaultMenu({ setCreationType }) {
  return (
    <div className={styles.defaultMenu}>
      <div className={styles.defaultWrapper}>
        <h1>OFFCUT</h1>

        <div className={styles.defaultMenuActions}>
          <p>Start</p>
          <div
            className={styles.newFile}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => {
              
              setCreationType((prev) => (prev === "FILE" ? null : "FILE"));
            }}
          >
            <RiFileAddLine /> <a>New File</a>
          </div>

          <div
            className={styles.newFolder}
              onMouseDown={(e) => e.stopPropagation()}
            onClick={() => {
              setCreationType((prev) => (prev === "FOLDER" ? null : "FOLDER"));
            }}
          >
            <RiFolderAddLine />
            <a>New Folder</a>
          </div>
        </div>
      </div>
    </div>
  );
}
