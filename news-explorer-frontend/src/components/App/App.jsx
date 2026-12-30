import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Main from "../Main/Main.jsx";
import SavedNews from "../SavedNews/SavedNews.jsx";
import ProtectedRoute from "../ProtectedRoute/ProtectedRoute.jsx";
import "./App.css";

const sessionKey = "news-explorer:demo";

function readDemoSession() {
  try {
    const articles = JSON.parse(sessionStorage.getItem(sessionKey));
    return Array.isArray(articles) ? articles : null;
  } catch {
    return null;
  }
}

function App() {
  // An empty list is a signed-in demo with no saved articles.
  const [savedArticles, setSavedArticles] = useState(readDemoSession);
  const isLoggedIn = savedArticles !== null;
  const currentUser = { name: isLoggedIn ? "Demo User" : "" };

  useEffect(() => {
    try {
      if (isLoggedIn) {
        sessionStorage.setItem(sessionKey, JSON.stringify(savedArticles));
      } else {
        sessionStorage.removeItem(sessionKey);
      }
    } catch {
      // Keep the demo usable in memory when browser storage is unavailable.
    }
  }, [isLoggedIn, savedArticles]);

  function handleLogin() {
    setSavedArticles([]);
  }

  function handleLogout() {
    setSavedArticles(null);
  }

  function handleDeleteArticle(articleToDelete) {
    setSavedArticles((currentArticles) =>
      currentArticles.filter((article) => article.url !== articleToDelete.url),
    );
  }

  function handleSaveArticle(articleToSave) {
    setSavedArticles((currentArticles) => {
      const articleIsSaved = currentArticles.some(
        (article) => article.url === articleToSave.url,
      );

      if (articleIsSaved) {
        return currentArticles.filter(
          (article) => article.url !== articleToSave.url,
        );
      }

      return [...currentArticles, articleToSave];
    });
  }

  return (
    <div className="page">
      <Routes>
        <Route
          path="/"
          element={
            <Main
              isLoggedIn={isLoggedIn}
              currentUser={currentUser}
              onLogin={handleLogin}
              onLogout={handleLogout}
              savedArticles={savedArticles ?? []}
              onSaveArticle={handleSaveArticle}
            />
          }
        />
        <Route
          path="/saved-news"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <SavedNews
                isLoggedIn={isLoggedIn}
                currentUser={currentUser}
                onLogout={handleLogout}
                savedArticles={savedArticles ?? []}
                onDeleteArticle={handleDeleteArticle}
              />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
