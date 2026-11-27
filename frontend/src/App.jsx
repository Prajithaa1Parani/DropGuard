import { useEffect, useState } from "react";
import { getHealth, getModelInfo } from "./api.js";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Predict from "./pages/Predict.jsx";
import About from "./pages/About.jsx";

export default function App() {
  const [page, setPage] = useState("dashboard");          // which page is showing
  const [apiStatus, setApiStatus] = useState("checking"); // "checking" | "online" | "offline"
  const [modelInfo, setModelInfo] = useState(null);
  const [history, setHistory] = useState([]);             // predictions made in this session

  // When the app opens: check the backend and load the model facts.
  useEffect(() => {
    getHealth()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));

    getModelInfo()
      .then(setModelInfo)
      .catch(() => setModelInfo(null));
  }, []);

  function goTo(newPage) {
    setPage(newPage);
    window.scrollTo(0, 0);
  }

  // Called by the Predict page every time the API returns a prediction
  function addToHistory(entry) {
    setHistory((old) => [entry, ...old].slice(0, 6));
  }

  return (
    <div className="app">
      <Sidebar page={page} goTo={goTo} apiStatus={apiStatus} modelInfo={modelInfo} />

      <div className="main">
        <main className="content">
          {apiStatus === "offline" && (
            <div className="notice notice-error" role="alert">
              <strong>The backend is not reachable.</strong> Start it with <code>python app.py</code> in
              the <code>backend</code> folder, then refresh this page.
            </div>
          )}

          {page === "dashboard" && <Dashboard modelInfo={modelInfo} goTo={goTo} />}
          {page === "predict" && <Predict history={history} addToHistory={addToHistory} />}
          {page === "about" && <About modelInfo={modelInfo} />}
        </main>

        <footer className="footer">
          <span>DropGuard · CSE305 Machine Learning Fundamentals</span>
          <span>A prediction supports an advisor's judgement. It does not replace it.</span>
        </footer>
      </div>
    </div>
  );
}
