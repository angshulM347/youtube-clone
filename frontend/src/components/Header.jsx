import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MdMenu, MdSearch, MdArrowBack, MdOutlineVideoCall, MdLogout, MdClose } from "react-icons/md";
import { IoNotificationsOutline } from "react-icons/io5";
import { FaRegUserCircle } from "react-icons/fa";
import { RiVideoLine, RiAddCircleLine } from "react-icons/ri";
import Logo from "./Logo.jsx";
import Avatar from "./Avatar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./Header.css";

const Header = ({ onToggleSidebar }) => {
  const { user, isAuthenticated, channelId, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [mobileSearch, setMobileSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Keep the box in sync when the URL changes (e.g. clicking the logo clears it).
  useEffect(() => {
    setQuery(searchParams.get("search") || "");
  }, [searchParams]);

  // Close the account menu on outside click.
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const term = query.trim();
    const params = new URLSearchParams();
    if (term) params.set("search", term);
    navigate(term ? `/?${params.toString()}` : "/");
    setMobileSearch(false);
  };

  const handleCreate = () => {
    if (channelId) navigate(`/channel/${channelId}?upload=1`);
    else navigate("/create-channel");
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  return (
    <header className={`header ${mobileSearch ? "searching" : ""}`}>
      <div className="header-start">
        <button className="icon-btn" onClick={onToggleSidebar} aria-label="Toggle sidebar">
          <MdMenu />
        </button>
        <Logo />
      </div>

      <div className="header-center">
        {mobileSearch && (
          <button
            className="icon-btn back-btn"
            onClick={() => setMobileSearch(false)}
            aria-label="Close search"
          >
            <MdArrowBack />
          </button>
        )}
        <form className="search-form" onSubmit={submitSearch} role="search">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search videos by title"
            />
            {query && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <MdClose />
              </button>
            )}
          </div>
          <button type="submit" className="search-btn" aria-label="Search">
            <MdSearch />
          </button>
        </form>
      </div>

      <div className="header-end">
        <button
          className="icon-btn mobile-search-btn"
          onClick={() => setMobileSearch(true)}
          aria-label="Search"
        >
          <MdSearch />
        </button>

        {isAuthenticated ? (
          <>
            <button className="pill-btn create-btn" onClick={handleCreate} title="Upload a video">
              <MdOutlineVideoCall size={22} />
              <span>Create</span>
            </button>
            <button className="icon-btn hide-sm" aria-label="Notifications">
              <IoNotificationsOutline />
            </button>
            <div className="account" ref={menuRef}>
              <button
                className="account-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
              >
                <Avatar src={user.avatar} name={user.username} size={32} />
                <span className="account-name">{user.username}</span>
              </button>
              {menuOpen && (
                <div className="account-menu">
                  <div className="account-menu-head">
                    <Avatar src={user.avatar} name={user.username} size={40} />
                    <div>
                      <strong>{user.username}</strong>
                      <span>{user.email}</span>
                    </div>
                  </div>
                  {channelId ? (
                    <Link to={`/channel/${channelId}`} onClick={() => setMenuOpen(false)}>
                      <RiVideoLine /> Your channel
                    </Link>
                  ) : (
                    <Link to="/create-channel" onClick={() => setMenuOpen(false)}>
                      <RiAddCircleLine /> Create a channel
                    </Link>
                  )}
                  <button onClick={handleLogout}>
                    <MdLogout /> Sign out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" className="signin-btn">
            <FaRegUserCircle size={20} />
            <span>Sign in</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
