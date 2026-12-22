import styles from "./FileExplorer.module.css";
import SearchFiles from "../../utils/Search.jsx";
import ExplorerToolBar from "./ExplorerToolBar";
import SearchBar from "./SearchBar";
import FolderItem from "./FolderItem.jsx";
import FileItem from "./FileItem.jsx";
import ContextMenu from "./ContextMenu.jsx";
import { PAGE_CONFIG } from "../../../config/PageConfig.jsx";
import NewItem from "../../ui/NewItemInput.jsx";
import useFileExplorerActions from "./useFileExplorerActions";

import { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

export default function FileExplorer({
  folders,
  setFolders,
  files,
  setFiles,
  notify,
  selectedItem,
  setSelectedItem,
  activePage,
  openFile,
  creationType,
  setCreationType,
  setOpenFileId,
}) {
  const [toggleSearchFilter, setToggleSearchFilter] = useState(false);
  const [filterTags, setFilterTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [openFolders, setOpenFolders] = useState([]);
  const [subFolders, setSubFolders] = useState([]);
  const [copy, setCopy] = useState([]);
  const [editingTarget, setEditingTarget] = useState(null);
  const [movingTarget, setMovingTarget] = useState(null);
  const [pendingName, setPendingName] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);

  const inputRef = useRef(null);

  const [isExpanded, setIsExpanded] = useState(true);

  const nav = useNavigate();
  const page = PAGE_CONFIG[activePage] ?? PAGE_CONFIG.ALL;

  const fileExplorerRef = useRef(null);


function isInsidePinned(item){
  let parent = folders.some((folder) => folder.id === item.parentId);

  while(parent){    
    if(parent.isPinned) return true;
    const nextId = parent.parentId;
    parent = folders.some((folder) => folder.id === nextId);
  }
  return false;
}


function isTopLevel(item){
  if(activePage === "PINNED"){
    // show item top lvl if pinned and not already inside pinned folder
    return item.isPinned && !isInsidePinned(item)
  }

  // root items or whose parent doesnt exist (bin)
  return !folders.some((folder) => folder.id === item.parentId);
}


  // compare two folders/files at a time
  // pinned = 1 gets placed before unpinned = 0
  const sortedFolders = useMemo(
    () =>
      folders
        .filter(isTopLevel).sort((a, b) => b.isPinned - a.isPinned),
    [folders, activePage],
  );
  

  const sortedFiles = useMemo(() => files.filter(isTopLevel).
  sort((a, b) => b.isPinned - a.isPinned), [files, folders, activePage])

  const isSearching = searchQuery.trim() !== "" || filterTags.length > 0;

  const displayedItems = useMemo(() => {
    if (!isSearching) {
      return;
    }

    const itemsToSearch = () => {
      const filesToSearch = files
        .filter((file) => !file.isDeleted)
        .map((file) => ({ ...file, type: "FILE" }));

      const foldersToSearch = folders
        .filter((folder) => !folder.isDeleted)
        .map((folder) => ({ ...folder, type: "FOLDER" }));

      return [...filesToSearch, ...foldersToSearch];
    };

    const result = itemsToSearch();

    return SearchFiles(result, searchQuery, filterTags);
  }, [files, sortedFiles, isSearching, searchQuery, filterTags]);

  const displayedFolders = isSearching
    ? displayedItems.filter((item) => item.type === "FOLDER")
    : sortedFolders;
  const displayedFiles = isSearching
    ? displayedItems.filter((item) => item.type === "FILE")
    : sortedFiles;

  const {
    updateItemPinStatus,
    deleteItem,
    recoverFiles,
    moveItem,
    renameItem,
    emptyRecycleBin,
    pasteItem,
    createItem,
  } = useFileExplorerActions({
    folders,
    setFolders,
    files,
    setFiles,
    notify,
    nav,
    page,
    selectedItem,
    setSelectedItem,
    setOpenFileId,
    setPendingName,
    setEditingTarget,
    creationType,
    openFile,
    setMovingTarget,
    movingTarget,
    subFolders,
    setSubFolders
  });

  useEffect(() => {
    setSelectedItem(null);
    setOpenFolders([]);
    setOpenFileId(null);
  }, [activePage]);

  //  closes context menu
  useEffect(() => {
    const closeMenu = () => {
      setEditingTarget(null);
      setContextMenu(null);
      document.removeEventListener("click", closeMenu);
    };

    document.addEventListener("click", closeMenu);

    return () => {
      document.removeEventListener("click", closeMenu);
    };
  }, [contextMenu]);

  function handleContextMenu(e, file, type, toggle = true) {
    if (!toggle) {
      setContextMenu(null);
      return;
    }

    e.preventDefault();
    setCreationType(null);
    setEditingTarget(null);

    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item: file,
      type: type,
    });
  }

  function selectItem(item, type) {
    if (isSearching) {
      setSearchQuery("");

      if (type === "FILE" && item.parentId) {
        openFolder(item.parentId);
      }

      // let react finish updating before scrolling to item
      // (timeout runs after this func finishes)
      setTimeout(() => {
        const target = document.getElementById(`${type}-${item.id}`);
        const container = fileExplorerRef.current;

        if (!target || !container) return;

        const top =
          target.getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop;

        container.scrollTo({ top, behavior: "smooth" });
      }, 0);
    }

    setSelectedItem({ type: type, data: item });
    if (type === "FILE") {
      setOpenFileId(item.id);
    }

    if (window.innerWidth <= 480) {
      setIsExpanded(false);
    }
  }

  function onOpen(item, type) {
    selectItem(item, type);

    if (type === "FOLDER") {
      openFolder(item.id);
    }
    setContextMenu(null);
  }

  function openFolder(id) {
    const index = sortedFolders.findIndex((folder) => folder.id === id);

    if (index !== -1) {
      setOpenFolders((prev) =>
        prev.includes(index) ? prev : [...prev, index],
      );
    }
  }

  return (
    <div
      className={`${styles.fileExplorer} ${!isExpanded ? styles.collapsed : ""}`}
    >
      {page.showExplorerToolBar && (
        <ExplorerToolBar
          creationType={creationType}
          setCreationType={setCreationType}
          inputRef={inputRef}
          createItem={createItem}
          selectedItem={selectedItem}
          deleteItem={deleteItem}
          updateItemPinStatus={updateItemPinStatus}
          emptyRecycleBin={emptyRecycleBin}
          page={page}
          isExpanded={isExpanded}
          setIsExpanded={setIsExpanded}
        />
      )}

      {isExpanded && (
        <>
          {page.showSearch && (
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              toggleSearchFilter={toggleSearchFilter}
              setToggleSearchFilter={setToggleSearchFilter}
              filterTags={filterTags}
              setFilterTags={setFilterTags}
              page={page}
            />
          )}

          <div
            ref={fileExplorerRef}
            onContextMenu={(e) => {
              /*if file is clicked instead of panel stop the handler */
              if (e.target !== e.currentTarget) return;

              setSelectedItem(null);
              setCreationType(null);

              e.preventDefault();
              handleContextMenu(e, null, "PANEL");
            }}
            className={styles.snippetFiles}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const item = {...JSON.parse(e.dataTransfer.getData("item")), };

              // move snippet outside of folder


     if(!movingTarget) return;

     moveItem(item, item?.parentId, null)
            }}
          >
            {page.showFolders &&
              displayedFolders.map((folder, index) => {
                return (
                  <FolderItem
                    key={folder.id}
                    folder={folder}
                    folders = {folders}
                    files={files}
                    index={index}
                    isOpen={openFolders.includes(folder?.id)}
                    openFolders={openFolders}
                    setOpenFolders={setOpenFolders}
                    selectedItem={selectedItem}
                    setSelectedItem={setSelectedItem}
                    selectItem={selectItem}
                    updateItemPinStatus={updateItemPinStatus}
                    moveItem={moveItem}
                    handleContextMenu={handleContextMenu}
                    editingTarget={editingTarget}
                    setEditingTarget={setEditingTarget}
                    renameItem={renameItem}
                    pendingName={pendingName}
                    setPendingName={setPendingName}
                    creationType={creationType}
                    setCreationType={setCreationType}
                    inputRef={inputRef}
                    setMovingTarget={setMovingTarget}
                    movingTarget={movingTarget}
                    createItem={createItem}
                    page={page}
                    contextMenu={contextMenu}
                    setContextMenu={setContextMenu}
                  />
                );
              })}

            {displayedFiles.map((file) => {
              return (
                <FileItem
                  key={file.id}
                  file={file}
                  selectedItem={selectedItem}
                  selectItem={selectItem}
                  updateItemPinStatus={updateItemPinStatus}
                  handleContextMenu={handleContextMenu}
                  editingTarget={editingTarget}
                  movingTarget={movingTarget}
                  setMovingTarget={setMovingTarget}
                  setEditingTarget={setEditingTarget}
                  renameItem={renameItem}
                  pendingName={pendingName}
                  setPendingName={setPendingName}
                  page={page}
                  contextMenu={contextMenu}
                />
              );
            })}

            {creationType && selectedItem?.type !== "FOLDER" && (
              <NewItem
                creationType={creationType}
                setCreationType={setCreationType}
                inputRef={inputRef}
                createItem={createItem}
                page={page}
              />
            )}
          </div>

          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              file={contextMenu.item}
              type={contextMenu.type}
              contextMenu={contextMenu}
              onDelete={deleteItem}
              onRecover={recoverFiles}
              onOpen={onOpen}
              onRename={renameItem}
              updatePinStatus={updateItemPinStatus}
              setSelectedItem={setSelectedItem}
              setContextMenu={setContextMenu}
              editingTarget={editingTarget}
              setEditingTarget={setEditingTarget}
              setCreationType={setCreationType}
              copy={copy}
              setCopy={setCopy}
              pasteItem={pasteItem}
              page={page}
              setPendingName={setPendingName}
            />
          )}
        </>
      )}
    </div>
  );
}
