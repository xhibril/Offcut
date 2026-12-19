export const PAGE_CONFIG = {
  ALL: {
    showFolders: true,
    showSearch: true,
    showExplorerToolBar: true,
    itemActions: ["pin", "contextMenu", "move", "delete", "openFolders", "create", "share", "rename", "copy", "paste"],
    deleteMode: "trash",
  },

  PINNED: {
    showFolders: true,
    showSearch: true,
    showExplorerToolBar: true,
    itemActions: ["pin", "contextMenu", "move", "delete", "openFolders" ,"share", "rename"],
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