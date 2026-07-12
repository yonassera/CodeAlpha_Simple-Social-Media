const createPostForm = document.querySelector(".create-post-container");
const addPostBtn = document.querySelector(".add-post-btn");
const postField = document.querySelector(".create-post-field");
const createPostTitle = document.getElementById("create-post-title");

function gotoCreatePost() {
  createPostTitle.scrollIntoView({ behaviour: "smooth", block: "center" });
  postField.focus();
}

addPostBtn.addEventListener("click", gotoCreatePost);

createPostForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);

  const response = await fetch("/api/create-post", {
    method: "POST",
    body: formData,
  });
  const result = await response.json();
  if (result.success) {
    e.target.reset();
    showToast("success", "Successfully Posted!");
    loadPosts();
    loadUserStat();
  } else {
    showToast("fail", "Something went wrong!");
  }
});

async function loadPosts() {
  const response = await fetch("/api/get-posts/all", {
    method: "GET",
  });
  const result = await response.json();

  if (result.success) {
    displayPosts(result.post);
  } else {
    console.error("Error fetching post content!");
  }
}

async function loadUserStat() {
  const postCount = document.querySelector(".post-count");
  const followerCount = document.querySelector(".follower-count");
  const followingCount = document.querySelector(".following-count");
  const profilePersonName = document.querySelector(".person-name");
  const profileUsername = document.querySelector(".profile-username");

  const response = await fetch("/api/get-user-stat/current");
  const result = await response.json();

  if (result.success) {
    const data = result.data.result[0];
    postCount.textContent = data.number_of_posts;
    followerCount.textContent = data.number_of_followers;
    followingCount.textContent = data.number_of_following;
    profilePersonName.textContent = data.fname;
    profileUsername.textContent = "@" + data.username;
  }
}

loadUserStat();
loadPosts();
