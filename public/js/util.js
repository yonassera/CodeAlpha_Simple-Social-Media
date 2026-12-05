const utilHtml = `
  <div class="setting">
    <div class="setting-container">
    <h2>Settings</h2>
    <form class="edit-profile-form">
      <h3>Edit Profile</h3>
      <div class="field">
        <label for="fname">Full Name</label>
        <input
          required
          type="text"
          name="fname"
          id="fname"
          class="text-box setting-fname"
          placeholder="Enter your full name"
        />
        </div>
        <div class="field">
        <label for="username">Username</label>
        <input
          required
          type="text"
          name="username"
          id="username"
          class="text-box setting-username"
          placeholder="Enter your username"
        />
        </div>
          <div class="field">
          <label for="email">Email</label>
          <input
            required
            type="email"
            name="email"
            id="email"
            class="text-box setting-email"
            placeholder="Enter your email"
          />
        </div>
        <div class="field">
          <label for="bio">Bio</label>
          <textarea
            id="bio"
            name="bio"
            placeholder="Tell us about your self"
            class="text-area setting-bio"
          >
          </textarea>
            </div>
            <button class="btn" style="align-self: flex-start">
              Save Changes
            </button>
      </form>
        <div class="danger-zone">
          <h2 style="color: red">Danger Zone</h2>
          <p class="sec-text">
            Once you delete your account, there is no going back.
          </p>
          <button class="btn btn-danger delete-account" style="align-self: flex-start">
            Delete Account
          </button>
        </div>
      </div>
  </div>
  
  <div class="toast"></div>
  
  <div class="modal">
    <div class="popup edit-post-popup">
      <div class="popup-header">
        <h2>Edit Post</h2>
        <svg
          class="close-popup"
          xmlns="http://www.w3.org/2000/svg"
          height="30px"
          viewBox="0 -960 960 960"
          width="30px"
          fill="#657786"
        >
          <path
            d="m336-280-56-56 144-144-144-143 56-56 144 144 143-144 56 56-144 143 144 144-56 56-143-144-144 144Z"
          />
        </svg>
      </div>
      <div class="popup-content">
        <form class="edit-post-form">
          <textarea
            required
            name="post"
            class="text-area edit-post-field"
          ></textarea>
          <button class="btn">Save</button>
        </form>
      </div>
    </div>
  </div>
  
  <div class="header">
    <div class="header-container">
      <div class="logo" onclick="window.location.href = '/'">
        <div class="logo-img">A</div>
        <h2 class="logo-txt">AlphaNet</h2>
      </div>
      <div class="search-bar">
        <input
          class="text-box search-box"
          type="text"
          placeholder="Search users..."
        />
        <div class="popup-menu search-result"></div>
      </div>
      <div class="nav-btn-container">
        <div class="nav-btn">
          <svg
            onclick="window.location.href = '/'"
            class="home-btn"
            xmlns="http://www.w3.org/2000/svg"
            height="30px"
            viewBox="0 -960 960 960"
            width="30px"
            fill="#1da1f2"
          >
            <path
              d="M160-120v-480l320-240 320 240v480H560v-280H400v280H160Z"
            />
          </svg>
          <div class="profile profile-btn profile-initials"></div>
        </div>
        <div class="popup-menu profile-menu">
          <div class="menu-option" onclick="window.location.href = '/profile'">My Profile</div>
          <div class="menu-option setting-btn">Setting</div>
          <div class="menu-option sign-out-btn">Signout</div>
        </div>
      </div>
    </div>
  </div>
`;
document.body.insertAdjacentHTML("afterbegin", utilHtml);

// Header Elements
const searchBox = document.querySelector(".search-box");
const searchResultContainer = document.querySelector(".search-result");

const profileBtn = document.querySelector(".profile-btn");
const profileMenu = document.querySelector(".profile-menu");
const settingButton = document.querySelector(".setting-btn");
const signoutBtn = document.querySelector(".sign-out-btn");

// Setting Elements
const setting = document.querySelector(".setting");
const editProfileForm = document.querySelector(".edit-profile-form");
const deleteAccount = document.querySelector(".delete-account");

// Toast Elements
const toast = document.querySelector(".toast");
const successColor = "#17bf63";
const failColor = "#e0245e";

// Post Elements
const postContainer = document.querySelector(".posts");
const editPostPopup = document.querySelector(".edit-post-popup");
const editPostField = document.querySelector(".edit-post-field");
const editPostForm = document.querySelector(".edit-post-form");

const modal = document.querySelector(".modal");

// Common Methods
const closeMenuPopup = (e) => {
  if (
    !e.target.closest(".popup-menu") &&
    !e.target.matches(".profile-btn, .search-bar")
  ) {
    profileMenu.classList.remove("active");
    searchResultContainer.style.display = "none";
    window.removeEventListener("click", closeMenuPopup);
  }
};

function getInitials(name) {
  const names = name.split(" ");
  return names.map((word) => word.slice(0, 1).toUpperCase()).join("");
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function showToast(type, message) {
  toast.style.display = "block";
  toast.textContent = message;
  if (type === "success") {
    toast.style.background = successColor;
  } else if (type === "fail") {
    toast.style.background = failColor;
  }

  setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

function showConfirmation(message, type, func) {
  const popupHtml = `
    <div class="popup conf-popup">
      <svg
        class="close-popup"
        xmlns="http://www.w3.org/2000/svg"
        height="30px"
        viewBox="0 -960 960 960"
        width="30px"
        fill="#657786">
        <path
          d="m336-280-56-56 144-144-144-143 56-56 144 144 143-144 56 56-144 143 144 144-56 56-143-144-144 144Z"
        />
      </svg>
      <div class="popup-content conf-content">
        <h2>Are you sure?</h2>
          <p class="conf-msg sec-text">${message}</p>
          <div class="twin-buttons">
            <button onclick="${func}" class="btn ${type == "negative" ? "btn-danger" : ""}">Yes</button>
            <button class="btn sec-btn close-btn">No</button>
          </div>
      </div>
    </div>
  `;
  modal.style.display = "flex";
  modal.replaceChildren();
  modal.innerHTML = popupHtml;
}

function getTime(time) {
  const date = new Date(time);
  const now = new Date();
  const diff = now - date;

  const minute = Math.floor(diff / 60000);
  const hour = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);

  if (minute < 1) return "Just now";
  if (minute < 60) return `${minute}min ago`;
  if (hour < 24) return `${hour}hour ago`;
  if (day < 7) return `${day}d ago`;
  return date.toLocaleDateString();
}

modal.addEventListener("click", (e) => {
  if (e.target.matches(".modal, .close-popup, .close-btn")) {
    modal.style.display = "none";
  }
});
/* */

// Header Functions
searchBox.addEventListener("input", async (e) => {
  const string = e.target.value;
  if (string == "") {
    searchResultContainer.style.display = "none";
    return;
  }
  const response = await fetch(`/api/search-user/${string}`);
  const result = await response.json();

  if (result.success) {
    if (result.data.length != 0) {
      const resultHtml = result.data
        .map(
          (value) => `
      <div class="menu-option person profile-link" data-id="${value.id}">
        <div class="profile">${getInitials(value.fname)}</div>
        <div class="person-info">
          <h4 class="person-name">${value.fname}</h4>
          <h5 class="username">@${value.username}</h5>
        </div>
      </div>
    `,
        )
        .join("");

      searchResultContainer.style.display = "block";
      searchResultContainer.replaceChildren();
      searchResultContainer.innerHTML = resultHtml;
      window.addEventListener("click", closeMenuPopup);
      document.querySelectorAll(".profile-link").forEach((element) => {
        element.addEventListener("click", (e) => {
          const id = e.currentTarget.dataset.id;
          window.location.href = `/profile/?id=${id}`;
        });
      });
    }
  }
});

profileBtn.addEventListener("click", (e) => {
  profileMenu.classList.toggle("active");
  window.addEventListener("click", closeMenuPopup);
});

const openSettingPanel = async (e) => {
  const response = await fetch("/api/get-user-stat/current");
  const result = await response.json();

  const fname = document.querySelector(".setting-fname");
  const username = document.querySelector(".setting-username");
  const email = document.querySelector(".setting-email");
  const bio = document.querySelector(".setting-bio");

  if (result.success) {
    const data = result.data.result[0];
    fname.value = data.fname;
    username.value = data.username;
    email.value = data.email;
    bio.value = data.bio;
  }
  document.body.style.overflow = "hidden";
  setting.style.display = "flex";
  profileMenu.classList.remove("active");
};

settingButton.addEventListener("click", openSettingPanel);

signoutBtn.addEventListener("click", async (e) => {
  const result = await (await fetch("/logout")).json();
  if (result.success) {
    window.location.href = "/";
  }
});
/* */

// Setting Methods
editProfileForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const response = await fetch("/api/edit-profile", {
    method: "PUT",
    body: formData,
  });
  const result = await response.json();
  if (result.success) {
    showToast("success", result.message);
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  } else {
    showToast("fail", result.message);
  }
});

deleteAccount.addEventListener("click", async (e) => {
  showConfirmation(
    "You want to delete your account?",
    "negative",
    "deleteAccountFunction()",
  );
});

async function deleteAccountFunction() {
  await fetch("/delete-account");
  await fetch("/logout");
  window.location.href = "/";
}
/* */

// Post Methods
function displayPosts(post) {
  let postHtml;
  const thereIsaPost = post.postResult.length !== 0;
  if (!thereIsaPost) {
    postHtml = `
    <div class="no-posts-container">
      <img src="https://res.cloudinary.com/bi4wfnj9/image/upload/v1796467176/nopost.png" width="100px" style="border-radius: 20px"/>
      <h2>No posts yet!</h2>
    </div>
    `;
  } else {
    postHtml = post.postResult
      .map(
        (data) => `
        <div class="post" data-id="${data.id}">
            <div class="post-header">
              <div class="person profile-link" data-id="${data.user_id}">
                <div class="profile">${getInitials(data.fname)}</div>
                <div class="person-info">
                  <h4 class="person-name">${data.fname}</h4>
                  <h5 class="post-time sec-text">${getTime(data.post_time)}</h5>
                </div>
              </div>
              ${
                data.user_id === post.userId
                  ? `
                <div class="post-option">
                  <svg
                    class="post-option-btn"
                    xmlns="http://www.w3.org/2000/svg"
                    height="30px"
                    viewBox="0 -960 960 960"
                    width="30px"
                    fill="#14171a"
                  >
                  <path
                    d="M240-400q-33 0-56.5-23.5T160-480q0-33 23.5-56.5T240-560q33 0 56.5 23.5T320-480q0 33-23.5 56.5T240-400Zm240 0q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm240 0q-33 0-56.5-23.5T640-480q0-33 23.5-56.5T720-560q33 0 56.5 23.5T800-480q0 33-23.5 56.5T720-400Z"
                    />
                  </svg>
                  <div class="post-action" id="post-action-${data.id}">
                    <p class="menu-option edit-post-btn">Edit post</p>
                    <p class="menu-option del-post-btn">Delete post</p>
                  </div>
                </div>
                 `
                  : ""
              }
            </div>

            <div class="post-content" id="post-content-${data.id}">${data.post_content}</div>

            <div class="post-interaction">
              <div class="interact-btn like-btn">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="25px"
                  viewBox="0 -960 960 960"
                  width="25px"
                  fill="#e0245e"
                >
                  <path
                    id="heart-path-${data.id}"
                    data-outline="m480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Zm0-108q96-86 158-147.5t98-107q36-45.5 50-81t14-70.5q0-60-40-100t-100-40q-47 0-87 26.5T518-680h-76q-15-41-55-67.5T300-774q-60 0-100 40t-40 100q0 35 14 70.5t50 81q36 45.5 98 107T480-228Zm0-273Z"
                    data-filled="m480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Z"
                    ${data.has_logged_in_user_liked == 0 ? `d="m480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Zm0-108q96-86 158-147.5t98-107q36-45.5 50-81t14-70.5q0-60-40-100t-100-40q-47 0-87 26.5T518-680h-76q-15-41-55-67.5T300-774q-60 0-100 40t-40 100q0 35 14 70.5t50 81q36 45.5 98 107T480-228Zm0-273Z"` : `d="m480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.5-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.5 90T810-447.5Q771-395 705-329T538-172l-58 52Z"`}
                  />
                </svg>
                <p class="like-count count" id="like-count-${data.id}">${data.like_count}</p>
              </div>
              <div class="interact-btn comment-btn">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="25px"
                  viewBox="0 -960 960 960"
                  width="25px"
                  fill="#14171a"
                >
                  <path
                    d="M240-400h480v-80H240v80Zm0-120h480v-80H240v80Zm0-120h480v-80H240v80ZM880-80 720-240H160q-33 0-56.5-23.5T80-320v-480q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v720ZM160-320h594l46 45v-525H160v480Zm0 0v-480 480Z"
                  />
                </svg>
                <p class="comment-count count">${data.comment_count}</p>
              </div>
            </div>

            <div class="comment-section">
              <div class="comments" id="comment-container-${data.id}"></div>
              <div class="write-comment">
                <form class="comment-form" data-id="${data.id}">
                  <input
                    required
                    id = "comment-field-${data.id}"
                    class="text-box comment-box"
                    type="text"
                    name="comment"
                    placeholder="Write a comment..."
                  />
                  <button class="btn">Comment</button>
                </form>
              </div>
            </div>
          </div>
    `,
      )
      .join("");
  }

  postContainer.innerHTML = postHtml;
  const postContent = document.querySelectorAll(".post");

  document.querySelectorAll(".profile-link").forEach((element) => {
    element.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      window.location.href = `/profile/?id=${id}`;
    });
  });

  postContent.forEach((element) => {
    element.addEventListener("click", async (e) => {
      const postId = e.currentTarget.dataset.id;
      const postAction = e.target.closest(".post-option-btn");
      const editPost = e.target.closest(".edit-post-btn");
      const deletePost = e.target.closest(".del-post-btn");
      const likeBtn = e.target.closest(".like-btn");
      const commentBtn = e.target.closest(".comment-btn");

      if (postAction) {
        const actionPopup = document.getElementById(`post-action-${postId}`);
        actionPopup.classList.toggle("active");

        const closePostActionPopup = (e) => {
          const matchesNonTarget = e.target.matches(
            ".post-action, .edit-post-btn, .del-post-btn, .post-option-btn",
          );
          if (!matchesNonTarget) {
            actionPopup.classList.remove("active");
            window.removeEventListener("click", closePostActionPopup);
          }
        };
        window.addEventListener("click", closePostActionPopup);
      }

      if (editPost) {
        modal.style.display = "flex";
        modal.replaceChildren();
        modal.appendChild(editPostPopup);
        const postElement = post.postResult.find((post) => post.id == postId);
        editPostField.value = postElement.post_content;
        submitPostEdit(postId);
      }

      if (deletePost) {
        showConfirmation(
          "You want to delete the post?",
          "negative",
          `deletePostFunction(${postId})`,
        );
      }

      if (likeBtn) {
        const likeCountElement = document.getElementById(
          `like-count-${postId}`,
        );
        const likeCount = likeCountElement.textContent;

        const existing = document
          .getElementById(`heart-path-${postId}`)
          .getAttribute("d");
        const outline = document
          .getElementById(`heart-path-${postId}`)
          .getAttribute("data-outline");
        const filled = document
          .getElementById(`heart-path-${postId}`)
          .getAttribute("data-filled");

        if (existing == outline) {
          document
            .getElementById(`heart-path-${postId}`)
            .setAttribute("d", filled);
          likeCountElement.textContent = `${+likeCount + 1}`;
          await fetch(`/api/like-post/${postId}`, { method: "POST" });
        } else if (existing == filled) {
          document
            .getElementById(`heart-path-${postId}`)
            .setAttribute("d", outline);
          if (likeCount != 0) {
            likeCountElement.textContent = `${+likeCount - 1}`;
            await fetch(`/api/unlike-post/${postId}`, { method: "POST" });
          }
        }
      }

      if (commentBtn) {
        const response = await fetch(`/api/get-comments/${postId}`);
        const result = await response.json();

        if (result.success) {
          const commentContainer = document.getElementById(
            `comment-container-${postId}`,
          );
          if (commentContainer.hasChildNodes()) {
            commentContainer.replaceChildren();
            return;
          }
          displayComments(result.comment, postId);
        }
      }
    });
  });

  const commentForm = document.querySelectorAll(".comment-form");
  commentForm.forEach((element) => {
    element.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const postId = e.currentTarget.dataset.id;

      const response = await fetch(`/api/upload-comment/${postId}`, {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (result.success) {
        document.getElementById(`comment-field-${postId}`).value = "";
        showToast("success", "Comment Posted Successfully.");
        loadPosts();
      } else {
        showToast("fail", "Comment Post Failed.");
      }
    });
  });
}

function displayComments(comment, id) {
  const commentContainer = document.getElementById(`comment-container-${id}`);
  const commentHtml = comment
    .map(
      (comment) => `
    <div class="comment">
      <div class="person">
        <div class="profile">${getInitials(comment.fname)}</div>
          <div class="person-info">
            <h4 class="person-name">${comment.fname}</h4>
            <h5 class="sec-text">${comment.comment_txt}</h5>
            <h5 class="post-time sec-text">${getTime(comment.comment_time)}</h5>
          </div>
        </div>
    </div>
  `,
    )
    .join("");

  commentContainer.innerHTML = commentHtml;
}

async function deletePostFunction(id) {
  const response = await fetch(`/api/delete-post/${id}`, {
    method: "DELETE",
  });
  const result = await response.json();

  if (result.success) {
    modal.style.display = "none";
    showToast("success", "Successfully Deleted.");
    loadPosts();
    loadUserStat();
  }
}

function submitPostEdit(id) {
  editPostForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newContent = formData.get("post");
    const response = await fetch(`/api/edit-post/${id}`, {
      method: "PUT",
      body: formData,
    });
    const result = await response.json();

    if (result.success) {
      const postContent = document.getElementById(`post-content-${id}`);
      if (newContent && postContent) {
        postContent.textContent = newContent;
        modal.style.display = "none";
        showToast("success", "Successfully Edited.");
      }
    }
  });
}
/* */

async function loadProfileInitial() {
  const profileInitial = document.querySelectorAll(".profile-initials");

  const response = await fetch("/api/get-user-stat/current");
  const result = await response.json();

  if (result.success) {
    const data = result.data.result[0];
    profileInitial.forEach((element) => {
      element.textContent = getInitials(data.fname);
    });
  }
}

loadProfileInitial();
