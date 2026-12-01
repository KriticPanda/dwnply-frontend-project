import { useSearchParams } from "react-router-dom";
import OpenRequestsList from "../components/OpenRequestsList";

function RequestsPage() {
  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get("search") || "").trim();

  return (
    <main className="requests-page">
      <h1>All requests</h1>
      <OpenRequestsList searchTerm={searchTerm} />
    </main>
  );
}

export default RequestsPage;
