import { useState, useEffect } from "react";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";

function App() {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    const cachedUser = localStorage.getItem("user");
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {
        console.error("Failed to parse cached user", e);
      }
    }
  }, []);

  const handleLogin = (data) => {
    if (data.user) {
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  if (user) {
    return <Dashboard
      user={user}
      setUser={setUser}
      onLogout={handleLogout}
    />;
  }

  return isLogin ? (
    <Login onLogin={handleLogin} onNavigateRegister={() => setIsLogin(false)} />
  ) : (
    <Register onRegister={() => setIsLogin(true)} onNavigateLogin={() => setIsLogin(true)} />
  );
}

export default App;