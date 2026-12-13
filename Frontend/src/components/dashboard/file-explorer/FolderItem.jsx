import styles from "./FileExplorer.module.css";
import { useEffect, useRef } from "react";
import { FiChevronUp, FiChevronDown } from "react-icons/fi";
import { RiFolderFill, RiPushpinFill } from "react-icons/ri";
import FileItem from "./FileItem";
import NewItem from "../../ui/NewItemInput";
import { MoreVertical } from "lucide-react";
export default function FolderItem({
  folder,
  folders,
  files,

  index,
  isOpen,
  setOpenFolders,
  page,

  selectedItem,
  selectItem,

  updateItemPinStatus,
  moveSnippet,
  handleContextMenu,
  contextMenu,

  editingTarget,
  setEditingTarget,
  renameItem,
  pendingName,
  setPendingName,

  creationType,
  setCreationType,
  inputRef,
  createItem,
  setSelectedItem,
  setContextMenu,
}) {
  const folderFiles = files.filter((file) => file.folderId === folder.id);

  const folderChildren = folders.filter((f) => folder.id === f.parentId);

  const editingInputRef = useRef(null);

  useEffect(() => {
    if (editingTarget && editingTarget.id === folder.id) {
      editingInputRef.current?.focus();
    }
  }, [editingTarget, folder.id]);

  return (
    <div
      id={`FOLDER-${folder.id}`}
      className={styles.folderItem}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.stopPropagation();

        const file = JSON.parse(e.dataTransfer.getData("file"));

        if (file.folderId !== folder.id) {
          moveSnippet(
            {
              ...file,
              folderId: folder.id,
            },
            file?.folderId,
            folder.id,
          );
        }
      }}
    >
      <div
        className={`${styles.folderHeader} ${
          selectedItem?.data?.id === folder?.id ? styles.selectedItem : ""
        }`}
        onClick={() => {
          selectItem(folder, "FOLDER");

          setOpenFolders((prev) =>
            prev.includes(index)
              ? prev.filter((i) => i !== index)
              : [...prev, index],
          );
        }}
        onContextMenu={(e) => handleContextMenu(e, folder, "FOLDER")}
      >
        <div className={styles.folderHeaderTop}>
          <RiFolderFill className={styles.folderIcon} />

          {folder.isPinned && (
            <RiPushpinFill
              className={styles.pinIcon}
              onClick={(e) => {
                e.stopPropagation();

                updateItemPinStatus(folder, "FOLDER");
              }}
            />
          )}

          {editingTarget && editingTarget.id === folder.id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                renameItem(folder, "FOLDER", pendingName);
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
            <p className={styles.folderName}>{folder.name}</p>
          )}

          <div className={styles.itemActions}>
            {page.itemActions.includes("contextMenu") &&
              selectedItem?.data?.id === folder?.id && (
                <MoreVertical
                  className={styles.itemAction}
                  onClick={(e) => {
                    e.stopPropagation();

                    contextMenu
                      ? handleContextMenu(e, folder, "FOLDER", false)
                      : handleContextMenu(e, folder, "FOLDER");
                  }}
                />
              )}

            {page.itemActions.includes("openFolders") && (
              <>
                {isOpen ? (
                  <FiChevronUp className={styles.itemAction} />
                ) : (
                  <FiChevronDown className={styles.itemAction} />
                )}
              </>
            )}
          </div>

          {page.showExpiration && (
            <span className={styles.daysRemaining}>
              <span>{folder?.daysRemaining}</span>
              <span>days</span>
            </span>
          )}
        </div>

        <div className={styles.folderChildren}>
          {folderChildren.map((folder) => (
            <FolderItem
              key={folder.id}
              folder={folder}
              folders={folders}
              files={files}
              index={index}
              isOpen={true}
              setOpenFolders={setOpenFolders}
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              selectItem={selectItem}
              updateItemPinStatus={updateItemPinStatus}
              moveSnippet={moveSnippet}
              handleContextMenu={handleContextMenu}
              editingTarget={editingTarget}
              setEditingTarget={setEditingTarget}
              renameItem={renameItem}
              pendingName={pendingName}
              setPendingName={setPendingName}
              creationType={creationType}
              setCreationType={setCreationType}
              inputRef={inputRef}
              createItem={createItem}
              page={page}
              contextMenu={contextMenu}
              setContextMenu={setContextMenu}
            />
          ))}
        </div>
      </div>

      {page.itemActions.includes("openFolders") && isOpen && (
        <div className={styles.folderFiles}>
          {folderFiles.map((file) => (
            <FileItem
              key={file.id}
              file={file}
              selectedItem={selectedItem}
              selectItem={selectItem}
              updateItemPinStatus={updateItemPinStatus}
              handleContextMenu={handleContextMenu}
              page={page}
              renameItem={renameItem}
              pendingName={pendingName}
              setPendingName={setPendingName}
              editingTarget={editingTarget}
              setEditingTarget={setEditingTarget}
              contextMenu={contextMenu}
            />
          ))}
        </div>
      )}

      {creationType &&
        selectedItem?.type === "FOLDER" &&
        selectedItem?.data?.id === folder.id && (
          <NewItem
            creationType={creationType}
            setCreationType={setCreationType}
            page={page}
            inputRef={inputRef}
            createItem={createItem}
          />
        )}
    </div>
  );
}
