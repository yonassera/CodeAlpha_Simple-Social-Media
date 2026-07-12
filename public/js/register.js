const regForm = document.querySelector(".reg-form");
const message = document.querySelector(".message");

regForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const response = await fetch("/api/register", {
    method: "POST",
    body: formData,
  });
  const result = await response.json();

  if (!result.success) {
    message.style.color = "#e0245e";
    message.textContent = result.message;
    return;
  } else {
    message.style.color = "#17bf63";
    message.textContent = result.message;
    setTimeout(() => {
        window.location.href = "/login"
    }, 1000);
  }
});