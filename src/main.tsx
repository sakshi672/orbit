import { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const App = lazy(() => import("./App"));
createRoot(document.getElementById("root")!).render(
  <Suspense
    fallback={
      <div className="loading">
        <img src="/brand/wordmark.svg" alt="ORBIT" />
        <span>PREPARING YOUR PERSPECTIVE</span>
      </div>
    }
  >
    <App />
  </Suspense>,
);
