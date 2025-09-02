import React, { useEffect, useState } from "react";

const Login = () => {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if already logged in
    if (localStorage.getItem("isLoggedIn") === "true") {
      window.location.href = `${window.location.origin}/dashboard.html`;
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username === "admin" && password === "admin123") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("currentUser", username);

      // Add animation effect
      const loginCard = document.querySelector(".login-card");
      if (loginCard) {
        loginCard.style.transform = "translateY(-10px)";
        loginCard.style.opacity = "0.8";
      }

      setTimeout(() => {
        window.location.href = `${window.location.origin}/dashboard.html`;
      }, 300);
    } else {
      setError("Invalid credentials. Please use admin/admin123");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="login-card bg-white shadow-lg rounded-2xl p-8 w-96 transition-all duration-300">
        <h2 className="text-2xl font-bold text-center mb-6">Login</h2>

        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-600 transition"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
