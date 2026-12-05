const loginForm = document.querySelector(".login-form");
const message = document.querySelector(".message");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    const formData = new FormData(e.target);
    const response = await fetch("/api/login", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (!result.success) {
      message.style.color = "#e0245e";
      message.textContent = result.message || "Login failed.";
      return;
    } else {
      window.location.href = "/";
    }
  } catch (error) {
    console.error("Login error:", error);
    message.style.color = "#e0245e";
    message.textContent = "Unable to connect to server. Please try again.";
  }
});
