import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Btn from "../ui-components/Btn";
import Icon from "../ui-components/Icon";
import { useAuth } from "../hooks/useAuth";

const publicNavItems = [{ label: "Home", to: "/" }];
const privateNavItems = [
  { label: "My posts", to: "/my-posts" },
  { label: "Liked posts", to: "/liked-posts" },
  { label: "Saved posts", to: "/saved-posts" },
  { label: "Messages", to: "/chats" },
  { label: "Add post", to: "/add-post" },
];

function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 ring-1 ring-orange-200">
            <span className="font-bold">V</span>
          </div>
          <div>
            <Link
              to="/"
              className="text-lg font-semibold text-stone-900 hover:text-orange-500"
            >
              VoyageVault
            </Link>
            <p className="text-xs text-stone-500">Travel memories dashboard</p>
          </div>
        </div>

        <nav className="hidden items-center gap-3 md:flex">
          {publicNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
          {user && privateNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-stone-700">
            Hello,{" "}
            <span className="font-semibold">
              {user?.username || "Traveler"}
            </span>
          </div>
          {user ? (
            <Btn variant="ghost" onClick={handleLogout}>
              <Icon.Logout /> Logout
            </Btn>
          ) : (
            <Link to="/auth">
              <Btn variant="ghost">Login</Btn>
            </Link>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 transition hover:bg-slate-50 md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Icon.Menu />
        </button>
      </div>

      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-slate-50 px-5 py-6 shadow-2xl transition duration-300 ease-in-out md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-stone-900">Menu</p>
            <p className="text-xs text-stone-500">
              Welcome back, {user?.username || "Traveler"}
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <Icon.X />
          </button>
        </div>

        <div className="space-y-3">
          {publicNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={handleLinkClick}
              className="block rounded-2xl px-4 py-3 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
          {user && privateNavItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={handleLinkClick}
              className="block rounded-2xl px-4 py-3 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5">
          {user ? (
            <Btn className="w-full justify-center" onClick={handleLogout}>
              <Icon.Logout /> Logout
            </Btn>
          ) : (
            <Link to="/auth">
              <Btn className="w-full justify-center">Login</Btn>
            </Link>
          )}
        </div>
      </div>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/20 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close overlay"
        />
      )}
    </header>
  );
}

export default Navbar;
