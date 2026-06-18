import { useState } from "react";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import TryOnPage from "./pages/TryOnPage";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("landing");
  const [userData, setUserData] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const navigate = (to, data = null) => {
    if (data) setUserData((prev) => ({ ...prev, ...data }));
    setPage(to);
  };

  return (
    <div className="app">
      {page === "landing" && <LandingPage onStart={() => navigate("onboarding")} />}
      {page === "onboarding" && (
        <OnboardingPage onComplete={(data) => navigate("recommendations", data)} />
      )}
      {page === "recommendations" && (
        <RecommendationsPage
          userData={userData}
          onTryOn={(item) => { setSelectedItem(item); navigate("tryon"); }}
          onBack={() => navigate("onboarding")}
        />
      )}
      {page === "tryon" && (
        <TryOnPage
          userData={userData}
          item={selectedItem}
          onBack={() => navigate("recommendations")}
          onGoHome={() => navigate("landing")}
        />
      )}
    </div>
  );
}
