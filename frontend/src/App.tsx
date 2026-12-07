
import { createContext, useCallback, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import {
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import Detail from "./Detail";
import Home from "./Home";
import Mypage from "./Mypage";
import Search from "./Search";
import SearchResultPage from "./pages/SearchResultPage";
import HowToUse from "./pages/HowToUse";
import Settings from "./pages/Settings";
import FavoriteEdit from "./pages/FavoriteEdit";

import "./App.css";

type NavigationHandler = (path: string) => void;

type NavigationContextType = {
  requestNavigation: (path: string) => void;
  registerNavigationHandler: (handler: NavigationHandler | null) => void;
};

export const NavigationGuardContext =
  createContext<NavigationContextType | null>(null);

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const navigationHandler = useRef<NavigationHandler | null>(null);

  const registerNavigationHandler = useCallback(
    (handler: NavigationHandler | null) => {
      navigationHandler.current = handler;
    },
    []
  );

  const requestNavigation = useCallback(
    (path: string) => {
      if (navigationHandler.current) {
        navigationHandler.current(path);
      } else {
        navigate(path);
      }
      setSidebarOpen(false);
    },
    [navigate]
  );

  return (
    <NavigationGuardContext.Provider
      value={{ requestNavigation, registerNavigationHandler }}
    >
      <main className="screen-shell">
        <Sidebar
          sidebarOpen={sidebarOpen}
          closeSidebar={() => setSidebarOpen(false)}
        />

        <header className="screen-header">
          <button
            type="button"
            className="header-menu-button"
            aria-label="メニューを開く"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <span className="header-title">ちょこはこ</span>
          <span className="header-spacer" aria-hidden="true" />
        </header>

        <section className="screen-content">
          <Outlet />
        </section>

        <nav className="bottom-nav" aria-label="画面切り替え">
          <NavLink
            to="/home"
            className={({ isActive }) =>
              `bottom-link ${isActive ? "is-active" : ""}`
            }
            onClick={(event) => {
              event.preventDefault();
              requestNavigation("/home");
            }}
          >
            ホーム
          </NavLink>

          <NavLink
            to="/search"
            className={({ isActive }) =>
              `bottom-link ${isActive ? "is-active" : ""}`
            }
            onClick={(event) => {
              event.preventDefault();
              requestNavigation("/search");
            }}
          >
            検索
          </NavLink>

          <NavLink
            to="/mypage"
            className={({ isActive }) =>
              `bottom-link ${isActive ? "is-active" : ""}`
            }
            onClick={(event) => {
              event.preventDefault();
              requestNavigation("/mypage");
            }}
          >
            マイページ
          </NavLink>
        </nav>
      </main>
    </NavigationGuardContext.Provider>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/stores/:storeId" element={<Detail />} />

      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/search-result" element={<SearchResultPage />} />
        <Route path="/how-to-use" element={<HowToUse />} />
        <Route path="/mypage" element={<Mypage />} />
        <Route
          path="/mypage/favorites/edit"
          element={<FavoriteEdit />}
        />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  );
}

export default App;