import { DEFAULT_FAILURE_MESSAGE } from "../../ui/SmallComponents.jsx";
import apiFetch from "../../utils/Api.jsx";
import { ValidateItemName } from "../../utils/Validation.jsx";

export default function useFileExplorerActions({
  folders,
  setFolders,
  files,
  setFiles,
  notify,
  nav,
  page,
  setSelectedItem,
  selectedItem,
  setOpenFileId,
  openFile,
  setPendingName,
  setEditingTarget,
  creationType,
  setMovingTarget,
  movingTarget,
}) {
  function getItemConfig(type) {
    const isFolder = type === "FOLDER";
    const collection = isFolder ? folders : files;
    const setCollection = isFolder ? setFolders : setFiles;
    const basePath = isFolder ? "/folders" : "/snippets";


    return { isFolder, collection, setCollection, basePath };
  }

  function rollBack(isFolder, previous) {
    if (isFolder) {
      setFolders(previous);
    } else {
      setFiles(previous);
    }
  }

  async function updateItemPinStatus(item, type) {
    const { isFolder, basePath, collection, setCollection } =
      getItemConfig(type);

    const status = !item.isPinned;

    const path = `${basePath}/${item.id}/pin`;

    const previous = collection;

    // remove item if user is in pinned panel and item got unpinned
    if(status === false && page.pinNewItems){
      setCollection((prev) => prev.filter((currentItem) => currentItem.id !== item.id))
    } else {

    

    setCollection((prev) =>
      prev.map((currentItem) =>
        currentItem.id === item.id
          ? {
              ...currentItem,
              isPinned: status,
            }
          : currentItem,
      ),
    );
  }

    const res = await apiFetch(path, { method: "PATCH" }, notify, nav);

    if (!res) {
      rollBack(isFolder, previous);
      return;
    }

    if (!res.ok) {
      const data = await res.json();
      notify(data.message || "Could not pin, please try again", "ERROR");
      rollBack(isFolder, previous);
      return;
    }
  }

  function findSubFolders(item, subFolders) {
    // find current subfolders
    const currentSubFolders = folders.filter(
      (folder) => folder.parentId === item.id,
    );

    if (currentSubFolders.length <= 0) {
      return;
    }

    // add those subfolders to an array
    subFolders.push(...currentSubFolders);

    // repeat same thing for those subfolders too
    currentSubFolders.forEach((subFolder) => {
      findSubFolders(subFolder, subFolders);
    });
  }

  async function deleteAndRecoverHelper(
    item,
    type,
    method,
    suffix,
    failureMessage,
  ) {
    const { isFolder, basePath } = getItemConfig(type);
    const path = `${basePath}/${item.id}${suffix}`;

    const previousFolders = folders;
    const previousFiles = files;

    // opt update
    if (isFolder) {
      let foldersArr = [];
      findSubFolders(item, foldersArr);

      foldersArr.unshift(item); // add root folder

      // filter out the root folder, subfolders and files
      foldersArr.forEach((subFolder) => {
        setFolders((prev) =>
          prev.filter((folder) => folder.id !== subFolder.id),
        );
        setFiles((prev) =>
          prev.filter((file) => file.parentId !== subFolder.id),
        );
      });
    } else {
      setFiles((prev) => prev.filter((file) => file.id !== item.id));
    }

    const res = await apiFetch(path, { method: method }, notify, nav);

    if (!res) {
      setFolders(previousFolders);
      setFiles(previousFiles);
      return;
    }

    if (!res.ok) {
      const data = await res.json();
      notify(data.message || failureMessage, "ERROR");
      setFolders(previousFolders);
      setFiles(previousFiles);
      return;
    }

    // if item was selected or open when deleting or recovering unselect it
    if (selectedItem?.type === type && selectedItem?.data.id === item.id) {
      setSelectedItem(null);
    }

    if (openFile?.id === item.id) {
      setOpenFileId(null);
    }
  }

  async function deleteItem(item, type) {
    // if no item passed from context menu delete selected item
    if (!item || !type) {
      item = selectedItem?.data;
      type = selectedItem?.type;
    }

    const suffix = page.deleteMode === "permanent" ? "/permanent" : "";
    const isFolder = type === "FOLDER";

    deleteAndRecoverHelper(
      item,
      type,
      "DELETE",
      suffix,
      `Could not delete ${isFolder ? "folder" : "file"}, please try again`,
    );
  }

  async function recoverFiles(item, type) {
    const isFolder = type === "FOLDER";

    deleteAndRecoverHelper(
      item,
      type,
      "PATCH",
      "/recover",
      `Could not recover ${isFolder ? "folder" : "file"}, please try again`,
    );
  }

  function canPutInside(item, movingId) {
    // prevent a parent folder from being moved into its child n depth
     // check from bottom to top

    let depth = 0;

    while (item != null) {
      if (item.id === movingId) {
        return false;
      }

      if (++depth >= 5) {
        notify("Folders can only go 5 levels deep", "ERROR");
        return false;
      }

      item = folders.find((folder) => folder?.id === item?.parentId);
    }

    return true;
  }

  async function moveItem(item, previousParentId, newParentId) {
    const isFolder = movingTarget === "FOLDER";

    // moved around in same space, or folder dropped in itself
    if (previousParentId === newParentId || newParentId === item.id) return;

    if (isFolder) {
      const parent = folders.find((folder) => folder.id === newParentId);

      if (!canPutInside(parent, item.id)) {
        return;
      }
    }

    // get files in same space
    let itemsInSameSpace;

    if (!isFolder) {
      itemsInSameSpace = files.filter(
        (file) => (file?.parentId ?? null) === newParentId,
      );
    } else {
      itemsInSameSpace = folders.filter(
        (folder) => (folder?.parentId ?? null) === newParentId,
      );
    }

    const nameRes = ValidateItemName(
      item?.name,
      itemsInSameSpace,
      isFolder ? "FOLDER" : "FILE",
    );

    if (!nameRes) {
      notify(`This ${isFolder ? " folder" : "file"} already exists`, "ERROR");
      return;
    }

    const path = isFolder ? `/folders/${item.id}` : `/snippets/${item.id}`;

    const previousItems = isFolder ? folders : files;

    // opt update

    if (isFolder) {
      setFolders((prev) =>
        prev.map((folder) =>
          folder?.id === item?.id
            ? { ...folder, parentId: newParentId }
            : folder,
        ),
      );
    } else {
      setFiles((prev) =>
        prev.map((file) =>
          file.id === item.id ? { ...file, parentId: newParentId } : file,
        ),
      );
    }

    const res = await apiFetch(
      path,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parentId: newParentId }),
      },
      notify,
      nav,
    );

    if (!res) {
      isFolder ? setFolders(previousItems) : setFiles(previousItems);

      return;
    }

    if (!res.ok) {
      const data = await res.json();
      notify(
        data.message ||
          `Could not move ${isFolder ? "folder" : "file"}, please try again`,
        "ERROR",
      );
      isFolder ? setFolders(previousItems) : setFiles(previousItems);
      return;
    }
  }

  async function renameItem(item, type, pendingName) {
    // same name
    if (item?.name === pendingName) {
      return;
    }

    const { isFolder, basePath, collection, setCollection } =
      getItemConfig(type);

    if (pendingName.length > 255) {
      notify(
        `${isCreatingFolder ? "Folder" : "File"} cannot be more than 255 characters`,
      );
      return;
    }

    const path = `${basePath}/${item.id}/rename`;

    let filesInSameSpace;

    // get files in same space
    if (!isFolder) {
      const parentId = !isFolder ? (item?.parentId ?? null) : null;

      filesInSameSpace = files.filter(
        (file) => (file?.parentId ?? null) === parentId,
      );
    } else {
      // folders
      filesInSameSpace = [...folders];
    }

    const finalName = ValidateItemName(pendingName, filesInSameSpace, type);

    if (!finalName) {
      notify(`This ${isFolder ? "folder" : "file"} already exists`, "ERROR");
      return;
    }

    const previous = collection;

    // opt update
    setCollection((prev) =>
      prev.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, name: finalName }
          : currentItem,
      ),
    );

    // update file name if its a selected item
    if (!isFolder && selectedItem?.data?.id === item.id) {
      setSelectedItem((prev) => ({
        ...prev,
        data: {
          ...prev.data,
          name: finalName,
        },
      }));
    }
    const res = await apiFetch(
      path,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: finalName }),
      },
      notify,
      nav,
    );

    if (!res) {
      notify(DEFAULT_FAILURE_MESSAGE, "ERROR");
      rollBack(isFolder, previous);
      return;
    }

    if (!res.ok) {
      const data = await res.json();
      notify(
        data.message ||
          `Could not change name of ${isFolder ? "folder" : "file"}`,
        "ERROR",
      );
      rollBack(isFolder, previous);
      return;
    }

    setPendingName(null);
    setEditingTarget(null);
  }

  async function emptyRecycleBin() {
    const path = "/bin";

    const previousFolders = folders;
    const previousFiles = files;

    setFolders([]);
    setFiles([]);

    const res = await apiFetch(
      path,
      {
        method: "DELETE",
      },
      notify,
      nav,
    );

    if (!res) {
      setFolders(previousFolders);
      setFiles(previousFiles);
      return;
    }

    if (!res.ok) {
      const data = await res.json();
      notify(data.message || "Could not empty recycle bin", "ERROR");
      setFolders(previousFolders);
      setFiles(previousFiles);
      return;
    }
  }

  async function pasteItem(item, type, parentId, space) {
    const { isFolder, basePath } = getItemConfig(type);

    const path = `${basePath}/${item.id}/copy`;

    let itemsInSameSpace;

    // get files in same space
    if (!isFolder) {
      itemsInSameSpace = files.filter(
        (file) => (file?.parentId ?? null) === parentId,
      );
    } else {
      itemsInSameSpace = folders.filter(
        (folder) => (folder?.parentId ?? null) === parentId,
      );
    }

    let counter = 2;
    let itemName = item.name;

    if (space === "PANEL") {
      itemName = `${item.name} - Copy`;
    }

    while (itemsInSameSpace.some((existing) => existing.name === itemName)) {
      itemName = `${item.name} - Copy (${counter})`;
      counter++;
    }

    const previousFolders = folders;
    const previousFiles = files;

    // store placeholder id alongside real folder id

    const placeholderId = crypto.randomUUID();
    const newIds = { [item.id]: placeholderId };

    // opt update
    if (isFolder) {
      let subFolders = [];
      findSubFolders(item, subFolders);

      const optimisticFolders = [
        { id: placeholderId, name: itemName, parentId: parentId ?? null,  isPinned: page.pinNewItems },
      ];

      subFolders.forEach((sub) => {
        // create new placeholder id w folder id
        newIds[sub.id] = crypto.randomUUID();

        optimisticFolders.push({
          id: newIds[sub.id],
          name: sub.name,
          parentId: newIds[sub.parentId], // get placeholder id of its parent

        });
      });

      const optimisticFiles = [];

      [item, ...subFolders].forEach((sub) => {
        const filteredFiles = files.filter((file) => file.parentId === sub.id);

        filteredFiles.map((file) =>
          optimisticFiles.push({
            ...file,
            id: crypto.randomUUID(),
            parentId: newIds[sub.id],
            
          }),
        );
      });

      setFiles((prev) => [...prev, ...optimisticFiles]);
      setFolders((prev) => [...prev, ...optimisticFolders]);
    } else {
      const optimisticFile = {
        parentId: parentId,
        name: itemName,
        id: placeholderId,
            isPinned: page.pinNewItems
      };

      setFiles((prev) => [...prev, optimisticFile]);
    }

    const res = await apiFetch(
      path,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: itemName, parentId: parentId }),
      },
      notify,
      nav,
    );

    if (!res) {
      setFolders(previousFolders);
      setFiles(previousFiles);
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      setFolders(previousFolders);
      setFiles(previousFiles);
      notify(data.message || `Could not copy ${isFolder ? "folder" : "file"}`);
      return;
    }

    // replace folders n files
    if (isFolder) {
      // filter out folders n files w a placeholder id
      setFolders((prev) =>
        prev.filter((folder) => !Object.values(newIds).includes(folder.id)),
      );
      setFiles((prev) =>
        prev.filter((file) => !Object.values(newIds).includes(file.parentId)),
      );

      setFolders((prev) => [...prev, ...data.folders]);
      setFiles((prev) => [...prev, ...data.snippets]);
    } else {
      setFiles((prev) =>
        prev.map((file) => (file.id === placeholderId ? data : file)),
      );
    }
  }

  async function createItem(itemName) {
    const { isFolder, basePath, collection, setCollection } =
      getItemConfig(creationType);

    if (itemName.length > 255) {
      notify(
        `${isFolder ? "Folder" : "File"} cannot be more than 255 characters`,
      );
      return;
    }

    const parentId = selectedItem?.data?.id ?? null;

    if (isFolder) {
      const parent = folders.find((folder) => folder.id === parentId);

      if (!canPutInside(parent, null)) {
        return;
      }
    }

    let filesInSameSpace;

    // get folders in same space
    if (isFolder) {
      filesInSameSpace = folders.filter(
        (folder) => (folder?.parentId ?? null) === parentId,
      );
    } else {
      // get files in same space
      filesInSameSpace = files.filter(
        (file) => (file?.parentId ?? null) === parentId,
      );
    }

    const finalName = ValidateItemName(
      itemName,
      filesInSameSpace,
      creationType,
    );

    if (!finalName) {
      notify(`This ${isFolder ? "folder" : "file"} already exists`);
      return;
    }

    const previous = collection;

    const newItem = { name: finalName, parentId: parentId, isPinned: page.pinNewItems };

    setCollection((prev) => [...prev, newItem]);

    const res = await apiFetch(
      basePath,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      },
      notify,
      nav,
    );

    if (!res) {
      rollBack(isFolder, previous);
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      notify(
        data.message ||
          `Something went wrong while creating ${isFolder ? "folder" : "file"}`,
        "ERROR",
      );

      rollBack(isFolder, previous);
      return;
    }

    setCollection((prev) =>
      prev.map((currentItem) => (currentItem === newItem ? data : currentItem)),
    );
  }

  return {
    updateItemPinStatus,
    deleteItem,
    recoverFiles,
    moveItem,
    renameItem,
    emptyRecycleBin,
    pasteItem,
    createItem,
  };
}
