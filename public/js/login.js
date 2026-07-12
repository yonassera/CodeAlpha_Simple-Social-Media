const loginForm = document.querySelector(".login-form");
const message = document.querySelector(".message");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const response = await fetch("/api/login", {
    method: "POST",
    body: formData,
  });
  const result = await response.json();

  if (!result.success) {
    message.style.color = "#e0245e";
    message.textContent = result.message;
    return;
  } else {
    window.location.href = "/";
  }
});
