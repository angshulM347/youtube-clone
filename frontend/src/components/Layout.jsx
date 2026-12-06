import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";
import "./Layout.css";

const MOBILE_QUERY = "(max-width: 1000px)";

const useIsNarrow = () => {
  const [narrow, setNarrow] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setNarrow(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
};

// App shell: fixed header, toggleable sidebar and the routed page.
// On wide screens the sidebar is docked (full <-> mini rail).
// On the watch page and on narrow screens it becomes an overlay drawer.
const Layout = () => {
  const location = useLocation();
  const narrow = useIsNarrow();
  const isWatch = location.pathname.startsWith("/watch");
  const mode = narrow || isWatch ? "drawer" : "docked";

  const [dockedOpen, setDockedOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const toggle = () => {
    if (mode === "drawer") setDrawerOpen((o) => !o);
    else setDockedOpen((o) => !o);
  };

  const open = mode === "drawer" ? drawerOpen : dockedOpen;

  let contentClass = "content";
  if (mode === "docked") contentClass += dockedOpen ? " with-sidebar" : " with-mini";
  // Tablets keep the icon rail; CSS removes the margin again on phones.
  else if (!isWatch && narrow) contentClass += " with-mini";

  return (
    <>
      <Header onToggleSidebar={toggle} />
      <Sidebar open={open} mode={mode} onClose={() => setDrawerOpen(false)} />
      {/* On tablets the icon rail stays visible under the drawer */}
      {mode === "drawer" && !isWatch && narrow && <Sidebar open={false} mode="docked" />}
      <main className={contentClass}>
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
