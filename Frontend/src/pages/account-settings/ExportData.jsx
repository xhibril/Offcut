import {
  BrandHeader,
  PasswordField,
  BackButton,
} from "../../components/ui/SmallComponents";
import global from "../../css/Global.module.css";
import apiFetch from "../../components/utils/Api";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ExportData({ notify }) {
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const nav = useNavigate();

  async function exportData() {
    if (isLoading) return;

    try {
      setIsLoading(true);

      const res = await apiFetch(
        "/account/data",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: password }),
        },
        notify,
        nav,
      );

      if (!res) {
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        notify(
          data.message || "Could not export your data, please try again",
          "ERROR",
        );
        return;
      }

      notify(data.message || 
        "Your data export will be sent to your email shortly.", "SUCCESS");
      
      return;
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className={global.formPage}>
      <form
        className={global.formCard}
        onSubmit={(e) => {
          e.preventDefault();
          exportData();
        }}
      >
        <BrandHeader
          title="Export your data"
          description="Download your account info, folders and files as a JSON file."
        />

        <PasswordField
          title="Password"
          password={password}
          setPassword={setPassword}
        />

        <button
          className={`${global.btn} ${global.btnPrimary} ${global.fullWidthBtn}`}
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Please wait..." : "Export data"}
        </button>

        <BackButton to="/dashboard" />
      </form>
    </main>
  );
}
