import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import Button from "../components/common/Button";

const NotFound = () => {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sunset-soft text-sunset">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-sunset">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ocean sm:text-5xl">
        Looks like you wandered off the map.
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600 sm:text-base">
        The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
      </p>
      <Link to="/" className="mt-8">
        <Button variant="primary" size="md">
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
