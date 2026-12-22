export const PAGE_CONFIG = {
  ALL: {
    showFolders: true,
    showSearch: true,
    showExplorerToolBar: true,
    itemActions: ["pin", "contextMenu", "move", "delete", "openFolders", "create",  "rename", "copy", "paste"],
    deleteMode: "trash",
  },

  PINNED: {
    showFolders: true,
    showSearch: true,
    showExplorerToolBar: true,
    pinNewItems: true,
    itemActions: ["pin", "contextMenu", "move", "delete", "openFolders", "rename", "create", "copy", "paste"],
    deleteMode: "trash",
  },

  DELETED: {
    showFolders: true,
    showSearch: true,
    showExplorerToolBar: true,
    showExpiration: true,
    itemActions: ["recover", "delete"],
    deleteMode: "permanent",
  },
};