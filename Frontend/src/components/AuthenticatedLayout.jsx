import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

function AuthenticatedLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-stone-900">
      <Navbar />
      <main className="min-h-screen pt-7">
        <Outlet />
      </main>
    </div>
  );
}

export default AuthenticatedLayout;
