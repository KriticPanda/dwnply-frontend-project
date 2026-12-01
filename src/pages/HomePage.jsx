import { useSearchParams } from "react-router-dom";
import OpenRequestsList from "../components/OpenRequestsList";

function HomePage() {
  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get("search") || "").trim();

  return (
    <main>
      <h1>Welcome to Dwnplay</h1>
      <p>Find players for the games you love.</p>
      <div className="requests-page">
        <OpenRequestsList searchTerm={searchTerm} />
      </div>
    </main>
  );
}

export default HomePage;