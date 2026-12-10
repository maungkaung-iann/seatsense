import React from "react";
import { createRoot } from "react-dom/client";
import {
BrowserRouter,
Navigate,
Route,
Routes
} from "react-router-dom";
import { Login } from "./auth/Login";
import { home } from "./format";
import { Screen } from "./layouts/Screen";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      {["dashboard", "handy"].map((b) => (
        <React.Fragment key={b}>
          <Route path={"/" + b + "/table/:id"} element={<Screen />} />
          <Route path={"/" + b + "/*"} element={<Screen />} />
        </React.Fragment>
      ))}
      <Route path="/developer/simulation" element={<Screen />} />
      <Route path="*" element={<Navigate to={home()} replace />} />
    </Routes>
  </BrowserRouter>,
);
