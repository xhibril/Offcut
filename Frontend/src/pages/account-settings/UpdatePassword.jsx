import { useState } from "react";
import global from "../../css/Global.module.css";
import { ValidatePassword } from "../../components/utils/Validation";
import apiFetch from "../../components/utils/Api";
import {
  BrandHeader,
  PasswordField,
} from "../../components/ui/SmallComponents";
import { useNavigate } from "react-router-dom";
import { HandleBack, BackButton } from "../../components/ui/SmallComponents";

export default function UpdatePassword({ notify }) {
  const [newPassword, setNewPassword] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const nav = useNavigate();

  async function updatePassword() {

    if(!oldPassword){
      notify("Password is required", "ERROR");
      return;
    }

    const newPasswordRes = ValidatePassword(newPassword);

    if (newPasswordRes !== "VALID") {
      notify(newPasswordRes, "ERROR");
      return;
    }

    const confirmPasswordRes = ValidatePassword(confirmPassword);

    if (confirmPasswordRes !== "VALID") {
      notify(confirmPasswordRes, "ERROR");
      return;
    }

    if (newPassword !== confirmPassword) {
      notify("Passwords do not match", "ERROR");
      return;
    }

    if (oldPassword === newPassword) {
      notify("New password must be different from the old password", "ERROR");
      return;
    }

    try {
      setIsLoading(true);

      const res = await apiFetch(
        "/account/password",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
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

      notify(data.message || "Password successfully changed", "SUCCESS");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={global.formPage}>
      <form
        onSubmit={(e) => {
          updatePassword();
          e.preventDefault();
        }}
        className={global.formCard}
      >
        <BrandHeader title="Update Password" />

        <PasswordField
          password={oldPassword}
          setPassword={setOldPassword}
          title="Old Password"
        />
        <PasswordField
          password={newPassword}
          setPassword={setNewPassword}
          title="New Password"
        />
        <PasswordField
          password={confirmPassword}
          setPassword={setConfirmPassword}
          title="Confirm Password"
        />

      
      
          <button
            className={`${global.btn} ${global.btnPrimary} ${global.fullWidthBtn}`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Changing..." : "Change password"}
          </button>


          <BackButton to = "/dashboard" />
 
      </form>
    </div>
  );
}
