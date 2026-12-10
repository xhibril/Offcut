import { useNavigate } from "react-router-dom";
import {
  BrandHeader,
  EmailField,
  PasswordField,
  UsernameField,
} from "../../components/ui/SmallComponents.jsx";
import apiFetch from "../utils/Api.jsx";
import {
  ValidateEmail,
  ValidatePassword,
  ValidateUsername,
} from "../utils/Validation.jsx";
import global from "../../css/Global.module.css";
import styles from "./Auth.module.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Auth({ mode, notify, setAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const nav = useNavigate();
  const isLogin = mode === "LOGIN";

  function checkIfVerified() {
    const params = new URLSearchParams(window.location.search);
    const isVerified = params.get("verified");

    if (isVerified === "true") {
      notify("Successfully verified", "SUCCESS");
    }

    if (isVerified === "false") {
      notify("Verification failed", "ERROR");
    }
  }

  useEffect(() => {
    checkIfVerified();
  }, []);

  async function submitCredentials(path) {
    if (!isLogin) {
      const usernameRes = ValidateUsername(username);
      if (usernameRes !== "VALID") {
        notify(usernameRes, "ERROR");
        return;
      }
    }

    const emailRes = ValidateEmail(email);
    if (emailRes !== "VALID") {
      notify(emailRes, "ERROR");
      return;
    }

    const passwordRes = ValidatePassword(password, "required");
    if (passwordRes !== "VALID") {
      notify(passwordRes, "ERROR");
      return;
    }

    try {
      const credentials = {
        email,
        password,
        rememberMe,
        ...(!isLogin && { username }),
      };

      setIsLoading(true);

      const res = await apiFetch(
        path,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        },
        notify,
        nav,
      );

      if (!res) return;

      const data = await res.json();

      if (!res.ok) {
        notify(
          data.message || "Something went wrong, please try again",
          "ERROR",
        );
        return;
      }

      if (isLogin) {
        localStorage.removeItem("email");
        setAuth({
          authenticated: data.IsAuthenticated,
          user: data.user ?? null,
        });

        nav("/dashboard");
      } else {
        localStorage.setItem("email", email);
        setEmail("");
        setPassword("");
        nav("/verify/email");
      }
    } catch (err) {
      notify("Something went wrong. Please try again.", "ERROR");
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
            submitCredentials(isLogin ? "/login" : "/signup");
          }}
        >
          <BrandHeader title={isLogin ? "Login" : "Sign up"} />

          {!isLogin && (
            <UsernameField
              username={username}
              setUsername={setUsername}
              title={"Username"}
            />
          )}

          <EmailField email={email} setEmail={setEmail} title={"Email"} />
          <PasswordField
            password={password}
            setPassword={setPassword}
            title={"Password"}
          />

          <label className={styles.remember}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button
            className={`${global.btn} ${global.btnPrimary} ${global.fullWidthBtn}`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : isLogin ? "Login" : "Sign up"}
          </button>

          {isLogin && (
            <a className={styles.forgot} onClick={() => nav("/password/reset")}>
              Forgot your password?{" "}
            </a>
          )}

          {!isLogin && (
            <p className={styles.legal}>
              By signing up, you agree to our{" "}
              <Link to="/terms">Terms of Service</Link> and{" "}
              <Link to="/privacy">Privacy Policy</Link>.
            </p>
          )}
          {isLogin ? (
            <div className={styles.redirect}>
              <p>Don't have an account? </p>
              <a onClick={() => nav("/signup")}>Sign up</a>
            </div>
          ) : (
            <div className={styles.redirect}>
              <p>Already have an account? </p>
              <a onClick={() => nav("/login")}>Login</a>
            </div>
          )}
        </form>
      </main>

  );
}
