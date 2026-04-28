import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Card from "../ui-components/Card";
import Btn from "../ui-components/Btn";

function PrivateRoute({ children }) {
  const { loading, token } = useAuth();
  const location = useLocation();

  if (loading)
    return <p className="px-4 py-10 text-center text-stone-500">Loading...</p>;

  if (token) return children;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-10">
      <Card className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">Login required</h1>
        <p className="mt-3 text-sm text-stone-500">
          You need to sign in to access this page and interact with posts.
        </p>
        <Link to="/auth" state={{ from: location.pathname }}>
          <Btn className="mt-6">Go to login / register</Btn>
        </Link>
      </Card>
    </div>
  );
}

export default PrivateRoute;
