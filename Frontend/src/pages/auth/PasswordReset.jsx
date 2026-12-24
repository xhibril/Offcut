import global from "../../css/Global.module.css";
import {
  ValidateEmail,
  ValidateCode,
  ValidatePassword,
} from "../../components/utils/Validation";
import { useState } from "react";
import {
  EmailField,
  PasswordField,
  CodeField,
  BrandHeader,
  BackButton,
  goToPreviousStep,
} from "../../components/ui/SmallComponents";
import apiFetch from "../../components/utils/Api";
import { useNavigate } from "react-router-dom";

export default function PasswordReset({ notify }) {
  const nav = useNavigate();

  const [step, setStep] = useState("EMAIL");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState("");

  const steps = ["EMAIL", "CODE", "RESET"];

  async function resetPassword() {
    if (step === "EMAIL") {
      const validateEmail = ValidateEmail(email);

      if (validateEmail !== "VALID") {
        notify(validateEmail, "ERROR");
        return;
      }

      try {
        setIsLoading(true);
        const emailRes = await apiFetch(
          "/password/reset/init",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          },
          notify,
          nav,
        );

        if (!emailRes) {
          return;
        }

        const data = await emailRes.json();

        if (!emailRes.ok) {
          notify(
            data.message || "Something went wrong, please try again",
            "ERROR",
          );
          return;
        }

        notify(data.message || "Verification code has been sent", "SUCCESS");
        setStep("CODE");
        return;
      } finally {
        setIsLoading(false);
      }
    }

    if (step === "CODE") {
      const validateCode = ValidateCode(code);

      if (validateCode !== "VALID") {
        notify(validateCode, "ERROR");
        return;
      }

      try {
        setIsLoading(true);
        const codeRes = await apiFetch(
          "/password/reset/verify",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, code }),
          },
          notify,
          nav,
        );

        if (!codeRes) {
          return;
        }

        const data = await codeRes.json();

        if (!codeRes.ok) {
          notify(
            data.message || "Something went wrong, please try again",
            "ERROR",
          );
          return;
        }

        setResetToken(data.resetToken);
        setStep("RESET");
        return;
      } finally {
        setIsLoading(false);
      }
    }

    if (step === "RESET") {
      const validatePassword = ValidatePassword(newPassword);

      if (validatePassword !== "VALID") {
        notify(validatePassword, "ERROR");
        return;
      }

      if (newPassword !== confirmPassword) {
        notify("Passwords must match", "ERROR");
        return;
      }

      try {
        setIsLoading(true);
        const passwordRes = await apiFetch(
          "/password/reset/complete",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              newPassword,
              confirmPassword,
              resetToken,
            }),
          },
          notify,
          nav,
        );

        if (!passwordRes) {
          return;
        }

        const data = await passwordRes.json();

        if (!passwordRes.ok) {
          notify(
            data.message || "Something went wrong, please try again",
            "ERROR",
          );
          return;
        }

        notify(data.message || "Password successfully changed", "SUCCESS");
        setNewPassword("");
        setConfirmPassword("");
        setStep("COMPLETED");
        return;
      } finally {
        setIsLoading(false);
      }
    }
  }

  return (
    <div className={global.formPage}>
      <form
        className={global.formCard}
        onSubmit={(e) => {
          e.preventDefault();
          resetPassword();
        }}
      >
        <BrandHeader title={"Reset Password"} />

        {step === "EMAIL" && (
          <EmailField email={email} setEmail={setEmail} title={"Email"} />
        )}

        {step === "CODE" && (
          <CodeField code={code} setCode={setCode} title={"Code"} />
        )}

        {step === "RESET" && (
          <>
            <PasswordField
              password={newPassword}
              setPassword={setNewPassword}
              title={"New Password"}
            />
            <PasswordField
              password={confirmPassword}
              setPassword={setConfirmPassword}
              title={"Confirm Password"}
            />
          </>
        )}

        <button
          className={`${global.btn} ${global.btnPrimary} ${global.fullWidthBtn}`}
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Loading..." : "Continue"}
        </button>

        <BackButton
          onClick={() => goToPreviousStep(steps, step, setStep, nav, "/login")}
        />
      </form>
    </div>
  );
}
