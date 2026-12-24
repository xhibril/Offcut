import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiFetch from "../../components/utils/Api.jsx";
import FileExplorer from "../../components/dashboard/file-explorer/FileExplorer.jsx";
import FileEditor from "../../components/dashboard/file-editor/FileEditor.jsx";
import Sidebar from "../../components/dashboard/sidebar/Sidebar.jsx";
import DefaultMenu from "../../components/dashboard/default-menu/DefaultMenu.jsx";

export default function Dashboard({ notify, auth, setAuth, theme, setTheme }) {
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [openFileId, setOpenFileId] = useState(false);
  const [creationType, setCreationType] = useState(null);
  const nav = useNavigate();

  const openFile = files.find((file) => file.id === openFileId);

  const [activePage, setActivePage] = useState("ALL");
  const view = activePage === "DELETED" ? "DELETED" : "ALL";

  const endpointSnippet = `/snippets?view=${view}`;
  const endpointFolders = `/folders?view=${view}`;
  
  useEffect(() => {
    fetchFolders();
    fetchFiles();
  }, [view]);

  async function fetchFolders() {
    const res = await apiFetch(endpointFolders, { method: "GET" }, notify, nav);

    if (!res) {
      return;
    }

    if (!res.ok) {
      notify("Could not fetch folders, please try again", "ERROR");
      return;
    }

    const data = await res.json();
    setFolders(data);
  }

  async function fetchFiles() {
    const res = await apiFetch(endpointSnippet, { method: "GET" }, notify, nav);

    if (!res) {
      return;
    }

    if (!res.ok) {
      notify("Could not fetch snippets, please try again", "ERROR");
      return;
    }

    const data = await res.json();
    setFiles(data);
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto auto 1fr",
        minHeight: 0,
        height: "100%",
        overflow: "hidden",
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Sidebar
        setActivePage={setActivePage}
        auth={auth}
        notify={notify}
        theme={theme}
        setTheme={setTheme}
        setAuth={setAuth}
      />

      <FileExplorer
        folders={folders}
        setFolders={setFolders}
        files={files}
        openFile={openFile}
        setFiles={setFiles}
        notify={notify}
        selectedItem={selectedItem}
        setSelectedItem={setSelectedItem}
        openFileId={openFileId}
        setOpenFileId={setOpenFileId}
        activePage={activePage}
        creationType={creationType}
        setCreationType={setCreationType}
      />

      {openFile ? (
        <FileEditor
          notify={notify}
          file={openFile}
          setFiles={setFiles}
          key={openFile?.id}
          page={activePage}
        />
      ) : (
        <DefaultMenu setCreationType={setCreationType} />
      )}
    </div>
  );
}
