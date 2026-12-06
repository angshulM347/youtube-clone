import { NavLink, Link, useLocation, useSearchParams } from "react-router-dom";
import {
  MdHome,
  MdOutlineSubscriptions,
  MdOutlineVideoLibrary,
  MdHistory,
  MdOutlineWatchLater,
  MdThumbUpOffAlt,
  MdOutlineMusicNote,
  MdOutlineSportsEsports,
  MdOutlineMovie,
  MdOutlineSchool,
  MdOutlineCode,
  MdOutlineLocalFireDepartment,
  MdOutlineSettings,
  MdOutlineFlag,
  MdHelpOutline,
  MdOutlineFeedback,
  MdOutlineForest,
} from "react-icons/md";
import { SiYoutubeshorts } from "react-icons/si";
import { FaRegUserCircle } from "react-icons/fa";
import { RiVideoLine } from "react-icons/ri";
import { useAuth } from "../context/AuthContext.jsx";
import "./Sidebar.css";

const explore = [
  { label: "Trending", icon: MdOutlineLocalFireDepartment, to: "/" },
  { label: "Music", icon: MdOutlineMusicNote, category: "Music" },
  { label: "Movies", icon: MdOutlineMovie, category: "Movies" },
  { label: "Gaming", icon: MdOutlineSportsEsports, category: "Gaming" },
  { label: "Programming", icon: MdOutlineCode, category: "Programming" },
  { label: "Education", icon: MdOutlineSchool, category: "Education" },
  { label: "Nature", icon: MdOutlineForest, category: "Nature" },
];

const Item = ({ to, icon: Icon, label, active, onClick }) => (
  <Link to={to} className={`side-item ${active ? "active" : ""}`} onClick={onClick}>
    <Icon className="side-icon" />
    <span>{label}</span>
  </Link>
);

// mode: "docked" (pushes content, can collapse to mini) or "drawer" (overlay)
const Sidebar = ({ open, mode, onClose }) => {
  const { isAuthenticated, channelId } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const activeCategory = location.pathname === "/" ? params.get("category") : null;
  const isHome = location.pathname === "/" && !activeCategory && !params.get("search");
  const closeIfDrawer = mode === "drawer" ? onClose : undefined;

  // Collapsed docked sidebar = the narrow icon rail YouTube shows.
  if (mode === "docked" && !open) {
    return (
      <nav className="mini-sidebar" aria-label="Main">
        <NavLink to="/" end className={`mini-item ${isHome ? "active" : ""}`}>
          <MdHome />
          <span>Home</span>
        </NavLink>
        <Link to="/" className="mini-item">
          <SiYoutubeshorts />
          <span>Shorts</span>
        </Link>
        <Link to="/" className="mini-item">
          <MdOutlineSubscriptions />
          <span>Subscriptions</span>
        </Link>
        <Link to={channelId ? `/channel/${channelId}` : isAuthenticated ? "/create-channel" : "/login"} className="mini-item">
          <MdOutlineVideoLibrary />
          <span>You</span>
        </Link>
      </nav>
    );
  }

  return (
    <>
      {mode === "drawer" && open && <div className="sidebar-backdrop" onClick={onClose} />}
      <nav
        className={`sidebar ${mode} ${open ? "open" : ""}`}
        aria-label="Main"
        aria-hidden={mode === "drawer" && !open}
      >
        <div className="side-section">
          <Item to="/" icon={MdHome} label="Home" active={isHome} onClick={closeIfDrawer} />
          <Item to="/" icon={SiYoutubeshorts} label="Shorts" onClick={closeIfDrawer} />
          <Item to="/" icon={MdOutlineSubscriptions} label="Subscriptions" onClick={closeIfDrawer} />
        </div>

        <div className="side-section">
          <h4>You &rsaquo;</h4>
          {isAuthenticated ? (
            <>
              <Item
                to={channelId ? `/channel/${channelId}` : "/create-channel"}
                icon={RiVideoLine}
                label={channelId ? "Your channel" : "Create a channel"}
                active={location.pathname === `/channel/${channelId}`}
                onClick={closeIfDrawer}
              />
              <Item to="/" icon={MdHistory} label="History" onClick={closeIfDrawer} />
              <Item to="/" icon={MdOutlineWatchLater} label="Watch later" onClick={closeIfDrawer} />
              <Item to="/" icon={MdThumbUpOffAlt} label="Liked videos" onClick={closeIfDrawer} />
            </>
          ) : (
            <div className="side-signin">
              <p>Sign in to like videos, comment and subscribe.</p>
              <Link to="/login" className="signin-btn" onClick={closeIfDrawer}>
                <FaRegUserCircle size={20} />
                <span>Sign in</span>
              </Link>
            </div>
          )}
        </div>

        <div className="side-section">
          <h4>Explore</h4>
          {explore.map((e) => (
            <Item
              key={e.label}
              to={e.category ? `/?category=${encodeURIComponent(e.category)}` : e.to}
              icon={e.icon}
              label={e.label}
              active={Boolean(e.category) && activeCategory === e.category}
              onClick={closeIfDrawer}
            />
          ))}
        </div>

        <div className="side-section">
          <Item to="/" icon={MdOutlineSettings} label="Settings" onClick={closeIfDrawer} />
          <Item to="/" icon={MdOutlineFlag} label="Report history" onClick={closeIfDrawer} />
          <Item to="/" icon={MdHelpOutline} label="Help" onClick={closeIfDrawer} />
          <Item to="/" icon={MdOutlineFeedback} label="Send feedback" onClick={closeIfDrawer} />
        </div>

        <p className="side-footer">
          A MERN stack project.
          <br />
          Built for learning, not affiliated with YouTube.
        </p>
      </nav>
    </>
  );
};

export default Sidebar;
