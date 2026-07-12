const urlId = new URLSearchParams(window.location.search).get("id");
const targetUser = urlId ? urlId : "current";
const editProfileBtn = document.querySelector(".edit-profile-btn");
const showPosts = document.querySelector(".post-stat");
const followerStat = document.querySelector(".follower-stat");
const followingStat = document.querySelector(".following-stat");
const postSection = document.querySelector(".post-title");
const nameHeader = document.querySelector(".name-header");
const profileFollowBtn = document.querySelector(".follow-btn");
const profileUnfollowBtn = document.querySelector(".unfollow-btn");

async function loadPosts() {
  const response = await fetch(`/api/get-posts/${targetUser}`, {
    method: "GET",
  });
  const result = await response.json();

  if (result.success) {
    displayPosts(result.post);
  } else {
    console.error("Error fetching post content!");
  }
}

async function followUserFunction(id, e) {
  await fetch(`/api/follow-user/${id}`, { method: "POST" });
  e.target.textContent = "Following";
  e.target.classList.add("sec-btn");
  e.target.classList.remove("follow-btn");
  e.target.classList.add("unfollow-btn");
}

async function UnfollowUserFunction(id, e) {
  await fetch(`/api/unfollow-user/${id}`, { method: "POST" });
  e.target.textContent = "Follow";
  e.target.classList.remove("sec-btn");
  e.target.classList.remove("unfollow-btn");
  e.target.classList.add("follow-btn");
}

function displayUsers(result, type, loggedUserId) {
  let listHTML;
  const container = ` <div class="popup follow-stat-popup">
      <div class="popup-header">
        <h2 class="user-list-title">${type}</h2>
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
      <div class="popup-content user-list-container"></div>
    </div>
  `;
  if (result.length != 0) {
    listHTML = result
      .map(
        (user) => `
        <div class="person-container">
          <div class="person profile-link" data-id="${user.id}">
            <div class="profile">${getInitials(user.fname)}</div>
            <div class="person-info">
              <h4 class="person-name">${user.fname}</h4>
              <h5 class="username">@${user.username}</h5>
            </div>
          </div>
          ${loggedUserId == user.id ? `` : user.I_follow_them ? `<button class="btn sec-btn unfollow-btn" data-id="${user.id}">Following</button>` : `<button class="btn follow-btn" data-id="${user.id}">Follow</button>`}
        </div>
  `,
      )
      .join("");
  } else {
    listHTML = `No users to display.`;
  }

  modal.innerHTML = container;
  const userListContainer = document.querySelector(".user-list-container");
  userListContainer.replaceChildren();
  userListContainer.innerHTML = listHTML;
  modal.style.display = "flex";

  document.querySelectorAll(".profile-link").forEach((element) => {
    element.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      window.location.href = `/profile/?id=${id}`;
    });
  });

  const statPopup = document.querySelector(".follow-stat-popup");
  statPopup.addEventListener("click", async (e) => {
    const followBtn = e.target.closest(".follow-btn");
    const unfollowBtn = e.target.closest(".unfollow-btn");

    const followingCount = document.querySelector(".following-count");

    if (followBtn) {
      const targetUser = e.target.dataset.id;
      followUserFunction(targetUser, e);
      followingCount.textContent = +followingCount.textContent + 1;
    }

    if (unfollowBtn) {
      const targetUser = e.target.dataset.id;
      UnfollowUserFunction(targetUser, e);
      followingCount.textContent =
        followingCount.textContent == 0 ? 0 : +followingCount.textContent - 1;
    }
  });
}

editProfileBtn.addEventListener("click", openSettingPanel);

nameHeader.addEventListener("click", async (e) => {
  const followBtn = e.target.closest(".follow-btn");
  const UnfollowBtn = e.target.closest(".unfollow-btn");

  if (followBtn) {
    followUserFunction(targetUser, e);
  }

  if (UnfollowBtn) {
    UnfollowUserFunction(targetUser, e);
  }
});

showPosts.addEventListener("click", (e) => {
  postSection.scrollIntoView({ behavior: "smooth", block: "start" });
});

followerStat.addEventListener("click", async (e) => {
  const response = await fetch(`/api/get-followers/${targetUser}`);
  const result = await response.json();

  displayUsers(result.data, "Followers", result.currentUser);
});

followingStat.addEventListener("click", async (e) => {
  const response = await fetch(`/api/get-following/${targetUser}`);
  const result = await response.json();

  displayUsers(result.data, "Following", result.currentUser);
});

async function loadUserStat() {
  const postCount = document.querySelector(".post-count");
  const followerCount = document.querySelector(".follower-count");
  const followingCount = document.querySelector(".following-count");
  const profilePersonName = document.querySelector(".profile-person-name");
  const profileUsername = document.querySelector(".profile-section-username");
  const profileInitial = document.querySelector(".profile-icon-initials");
  const profileBio = document.querySelector(".profile-bio");
  const profileEmail = document.querySelector(".profile-email-value");
  const profileDate = document.querySelector(".profile-date-value");

  const response = await fetch(`/api/get-user-stat/${targetUser}`);
  const result = await response.json();

  if (result.success) {
    const data = result.data.result[0];
    if (result.data.own) {
      editProfileBtn.style.display = "block";
    } else {
      if (data.I_follow_them) {
        profileUnfollowBtn.style.display = "block";
      } else {
        profileFollowBtn.style.display = "block";
      }
    }
    postCount.textContent = data.number_of_posts;
    followerCount.textContent = data.number_of_followers;
    followingCount.textContent = data.number_of_following;
    profilePersonName.textContent = data.fname;
    profileUsername.textContent = "@" + data.username;
    profileInitial.textContent = `${getInitials(data.fname)}`;
    profileBio.textContent = data.bio;
    profileEmail.textContent = data.email;
    profileDate.textContent = "Joined " + formatDate(data.date_joined);
  }
}

loadUserStat();
loadPosts();
