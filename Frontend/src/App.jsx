import { useState, useRef, useEffect, lazy, Suspense } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/landing/Landing.jsx";
import Login from "./pages/auth/Login.jsx";
import Signup from "./pages/auth/SignUp.jsx";
import Notification from "./components/ui/Notification.jsx";
import Default from "./components/layout/Default.jsx";
import AuthGate from "./components/layout/AuthGate.jsx";
import CookiesPolicy from "./pages/legal/Cookies.jsx";

const Dashboard = lazy(() => import("./pages/dashboard/Dashboard.jsx"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail.jsx"));
const PasswordReset = lazy(() => import("./pages/auth/PasswordReset.jsx"));
const UpdateUsername = lazy(
  () => import("./pages/account-settings/UpdateUsername.jsx"),
);
const UpdatePassword = lazy(
  () => import("./pages/account-settings/UpdatePassword.jsx"),
);
const UpdateEmail = lazy(
  () => import("./pages/account-settings/UpdateEmail.jsx"),
);
const DeleteAccount = lazy(
  () => import("./pages/account-settings/DeleteAccount.jsx"),
);
const Support = lazy(() => import("./pages/support/Support.jsx"));
const TermsOfService = lazy(() => import("./pages/legal/Terms.jsx"));
const PrivacyPolicy = lazy(() => import("./pages/legal/Privacy.jsx"));

const ExportData = lazy(
  () => import("./pages/account-settings/ExportData.jsx"),
);

function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") ?? "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", handler);

    return () => window.removeEventListener("keydown", handler);
  }, []);

  const [message, setMessage] = useState(null);
  const [type, setType] = useState(null);
  const [id, setId] = useState(null);

  const [auth, setAuth] = useState({
    authenticated: null,
    user: null,
  });



  let messageTimeout = useRef(null);

  function notify(message, type) {
    if (messageTimeout.current !== null) {
      clearTimeout(messageTimeout.current);
    }

    setMessage(message);
    setType(type);
    setId(Date.now());

    messageTimeout.current = setTimeout(() => {
      setMessage(null);
      messageTimeout.current = null;
    }, 3000);
  }

  useEffect(() => {
    checkAuth();
    async function checkAuth() {
      try {
        const res = await fetch("http://localhost:8080/api/auth/status", {
          method: "POST",
          credentials: "include",
        });

        const data = await res.json();
        setAuth({
          authenticated: data.isAuthenticated,
          user: data.user ?? null,
        });
      } catch (err) {
        setAuth({
          authenticated: false,
          user: null,
        });
      }
    }
  }, []);

  return (
    <>
      <Notification message={message} type={type} key={id} />

      <BrowserRouter>
        <Suspense fallback={null}>
          <Routes>
            <Route element={<Default small = {true}/>}>
              <Route
                path="/"
                element={<Landing theme={theme} setTheme={setTheme} />}
              />

              <Route
                path="/support"
                element={
                  <Support notify={notify} theme={theme} setTheme={setTheme} />
                }
              />

              <Route
                path="/terms"
                element={<TermsOfService theme={theme} setTheme={setTheme} />}
              />
              <Route
                path="/privacy"
                element={<PrivacyPolicy theme={theme} setTheme={setTheme} />}
              />
              <Route
                path="/cookies"
                element={<CookiesPolicy theme={theme} setTheme={setTheme} />}
              />


        
            </Route>

            <Route element={<Default />}>
              <Route element={<AuthGate isAuth={auth.authenticated} />}>
             
               
                <Route
                  path="/dashboard"
                  element={
                    <Dashboard
                      notify={notify}
                      setAuth={setAuth}
                      auth={auth}
                      theme={theme}
                      setTheme={setTheme}
                    />
                  }
                />


                       <Route
                  path="/verify/email"
                  element={<VerifyEmail notify={notify} />}
                />


                   <Route
                  path="/login"
                  element={<Login notify={notify} setAuth={setAuth} />}
                />
                <Route path="/signup" element={<Signup notify={notify} />} />
                <Route
                  path="/password/reset"
                  element={<PasswordReset notify={notify} />}
                />


 <Route
                  path="/account/profile"
                  element={
                    <UpdateUsername
                      notify={notify}
                      auth={auth}
                      setAuth={setAuth}
                    />
                  }
                />


                     <Route
                  path="/account/password"
                  element={<UpdatePassword notify={notify} />}
                />
                <Route
                  path="/account/email"
                  element={<UpdateEmail notify={notify} setAuth={setAuth} />}
                />

                <Route
                  path="/account/delete"
                  element={<DeleteAccount notify={notify} setAuth={setAuth} />}
                />

                <Route
                  path="/account/data"
                  element={<ExportData notify={notify} />}
                />

               

           
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
