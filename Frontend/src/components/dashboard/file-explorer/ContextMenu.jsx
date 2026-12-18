import styles from "./FileExplorer.module.css";
import { useRef } from "react";
import {
  FolderOpen,
  FilePlus2,
  FolderPlus,
  Pin,
  PinOff,
  Pencil,
  Copy,
  ClipboardPaste,
  Trash2,
  RotateCcw,
} from "lucide-react";

export default function ContextMenu({
  x,
  y,
  file,
  onDelete,
  setContextMenu,
  onRecover,
  type,
  setSelectedItem,
  onOpen,
  setEditingTarget,
  page,
  updatePinStatus,

  setCreationType,
  pasteItem,
  copy,
  setCopy,
  setPendingName
}) {

  const isItem = type !== "PANEL";
  const can = (action) => page.itemActions.includes(action);

  // adjust menu if its outside of screen
  const menuRef = useRef(null);

  const menuHeight = menuRef.current?.offsetHeight || 100;

  const adjustedY = y + menuHeight > window.innerHeight ? y - menuHeight : y;


  // call funcs n close context menu
  const close = (firstFn) => () => {
    firstFn();
    setContextMenu(null);
  };

  const startCreate = (kind) => {
    setSelectedItem({
      data: file,
      type: type,
    });

  setCreationType((prev) => (prev === kind ? null : kind));
  setContextMenu(null);
      
  };

  const handlePaste = () => {
    if (copy?.type === "FOLDER" && type === "PANEL") pasteItem(copy.data, "FOLDER", null, "PANEL");
    if(copy?.type === "FOLDER" && type === "FOLDER") pasteItem(copy.data, "FOLDER", file?.id, "FOLDER");

    if (copy?.type === "FILE" && type === "PANEL") pasteItem(copy.data, "FILE", null, "PANEL");
    if (copy?.type === "FILE" && type === "FOLDER") pasteItem(copy.data, "FILE", file?.id);
  };

  const groups = [
    [
      {
        label: "Open",
        icon: <FolderOpen size = {16}/>,
        show: isItem,
        onClick: () => onOpen(file, type),
      },
    ],

    [
      {
        label: "New File",
        show: type !== "FILE" && can("create"),
        icon: <FilePlus2 size = {16}/>,
        onClick: () => startCreate("FILE"),
      },
      {
        label: "New Folder",
        show: type !== "FILE" && can("create"),
        icon: <FolderPlus size = {16}/>,
        onClick: () => startCreate("FOLDER"),
      },
    ],

    [
      {
        label: file?.isPinned ? "Unpin" : "Pin",
        show: isItem && can("pin"),
        icon: file?.isPinned ? <PinOff size = {16}/> : <Pin size = {16}/>,
        onClick: () => updatePinStatus(file, type),
      },
      {
        label: "Rename",
        icon: <Pencil size = {16}/>,
        show: isItem && can("rename"),
        onClick: () => {
          setEditingTarget({
            id: file.id,
            type: type,
          });

          setPendingName(file.name);
        },
      },
    ],

    [
      {
        label: "Copy",
        icon: <Copy size = {16}/>,
        show: isItem && can("copy"),
        onClick: () =>
          setCopy({
            data: file,
            type: type,
          }),
      },

      {
        label: "Paste",
        icon: <ClipboardPaste size = {16}/>,
        show: can("paste") && type !== "FILE",
        onClick: handlePaste,
      },
    ],

    [
      {
        label: "Delete",
        icon: <Trash2 size = {16}/>,
        show: isItem && can("delete"),
        onClick: () => onDelete(file, type),
        danger: true
      },

      {
        label: "Recover",
        icon: <RotateCcw size = {16}/>,
        show: isItem && can("recover"),
        onClick: () => onRecover(file, type),
      },
    ],
  ]
    .map((group) => group.filter((item) => item.show))
    .filter((group) => group.length > 0);

  return (
    <div
    ref = {menuRef}
      className={styles.contextMenu}
      style={{
        position: "fixed",
        left: x,
        top: adjustedY,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className = {styles.menuGroupContainer}>
      {groups.map((group, i) => (
        <div className={styles.menuGroup} key={i}>
          {group.map((item) => (
            <button
              className={`${styles.menuItem} ${item.danger ? styles.danger : undefined}`}
              onClick={close(item.onClick)}
              key={item.label}
            >


              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ))}
      </div>
    </div>
  );
}
