import { useEffect, useRef } from "react";
import styles from "./FileExplorer.module.css";
import { RiFile2Fill, RiPushpinFill } from "react-icons/ri";
import { MoreVertical } from "lucide-react";

export default function FileItem({
  file,
  selectItem,
  updateItemPinStatus,
  handleContextMenu,
  editingTarget,
  setEditingTarget,
  renameItem,
  pendingName,
  setPendingName,
  selectedItem,
  contextMenu,
    setMovingTarget,
  movingTarget,
  page,
}) {
  const editingInputRef = useRef(null);

 

  useEffect(() => {
    if (editingTarget && editingTarget.id === file.id) {
      editingInputRef.current?.focus();
    }
  }, [editingTarget, file.id]);

  return (
    <div
      id={`FILE-${file.id}`}
      className={styles.fileItem}
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        setMovingTarget("FILE");
        e.dataTransfer.setData("item", JSON.stringify(file));
      }}
    >
      <div
        className={`${styles.fileHeader} ${selectedItem?.data?.id === file?.id ? styles.selectedItem : ""}`}
        onClick={() => selectItem(file, "FILE")}
        onContextMenu={(e) => handleContextMenu(e, file, "FILE")}
      >
        <RiFile2Fill className={styles.fileIcon} />

        {file.isPinned && (
          <RiPushpinFill
               className = {styles.pinIcon}
            onClick={(e) => {
              e.stopPropagation();

              updateItemPinStatus(file, "FILE");
            }}
          />
        )}

        {editingTarget && editingTarget.id === file.id ? (
          <form
            onSubmit={(e) => {
              e.stopPropagation();
              e.preventDefault();
              renameItem(file, "FILE", pendingName);
              setEditingTarget(null);
            }}
          >
            <input
              value={pendingName}
              onChange={(e) => setPendingName(e.target.value)}
              ref={editingInputRef}
            />
          </form>
        ) : (
          <p className={styles.fileName}>{file.name}</p>
        )}



<div className = {styles.itemActions}>

  {page.itemActions.includes("contextMenu")  &&
   selectedItem?.data?.id === file?.id && (
  <MoreVertical
    className={styles.itemAction}
    onClick={(e) => {
      e.stopPropagation();

      contextMenu
        ? handleContextMenu(e, file, "FILE", false)
        : handleContextMenu(e, file, "FILE");
    }}
  />
)}
</div>
        {page.showExpiration && (
       <span className={styles.daysRemaining}>
  <span>{file?.daysRemaining}</span>
  <span>days</span>
</span>
        )}
      </div>
    </div>
  );
}
