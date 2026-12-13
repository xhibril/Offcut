import global from "../../css/Global.module.css";
import apiFetch from "../../components/utils/Api";

import { useState } from "react";
import {
  BrandHeader,
  UsernameField,
  PasswordField,
} from "../../components/ui/SmallComponents";
import { useNavigate } from "react-router-dom";
import { ValidateInput } from "../../components/utils/Validation";
import { HandleBack, BackButton } from "../../components/ui/SmallComponents";

export default function UpdateUsername({ notify, auth, setAuth }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const nav = useNavigate();

  async function updateUsername() {
    const trimmedName = username.trim();

    if (!trimmedName) {
      notify("Username cannot be empty", "ERROR");
      return;
    }

    const nameRes = ValidateInput(trimmedName, "USERNAME");

    if (nameRes !== "VALID") {
      notify(
        "Username can only contain letters, numbers, underscores, and periods.",
        "ERROR",
      );
      return;
    }
    if (trimmedName.length < 3) {
      notify("Username cannot be shorter than 3 characters", "ERROR");
      return;
    }

    if (
      trimmedName.toLocaleLowerCase() ===
      auth?.user?.username.toLocaleLowerCase()
    ) {
      notify("Username cannot be same as old", "ERROR");
      return;
    }

    try {
      setIsLoading(true);
      const res = await apiFetch(
        "/account/profile",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: trimmedName, password: password }),
        },
        notify,
        nav,
      );

      if(!res){
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        notify(
          data.message || "Something went wrong, please try again",
          "ERROR",
        );
        return;
      }

      setAuth((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          username: trimmedName,
        },
      }));
      setUsername("");
      setPassword("");

      notify("Username successfully changed", "SUCCESS");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={global.formPage}>
      <form
        onSubmit={(e) => {
          updateUsername();
          e.preventDefault();
        }}
        className={global.formCard}
      >
        <BrandHeader title="Update username" />

        <UsernameField
          title="Username"
          username={username}
          setUsername={setUsername}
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
            {isLoading ? "Changing..." : "Change username"}
          </button>


          <BackButton to = "/dashboard" />
      </form>
    </div>
  );
}
