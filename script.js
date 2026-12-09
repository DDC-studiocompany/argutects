
const postButton = document.getElementById("postButton");
const posts = document.getElementById("posts");
const textarea = document.querySelector("textarea");

postButton.addEventListener("click", function () {
  const content = textarea.value.trim();

  if (content === "") {
    alert("Tuliskan sesuatu terlebih dahulu!");
    return;
  }

  const post = document.createElement("article");
  post.className = "post";

  post.innerHTML = `
    <div class="post-user">
      <div class="avatar">U</div>
      <div>
        <strong>Pengguna Argutects</strong>
        <p>Baru saja · Publik</p>
      </div>
    </div>

    <p class="post-content"></p>

    <div class="post-actions">
      <button class="likeButton">
        ♡ Like <span>0</span>
      </button>
      <button class="commentButton">Komentar</button>
      <button class="subscribeButton">Subscribe</button>
    </div>
  `;

  post.querySelector(".post-content").textContent = content;

  posts.prepend(post);
  textarea.value = "";
});

posts.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) return;

  if (button.classList.contains("likeButton")) {
    const count = button.querySelector("span");
    const liked = button.dataset.liked === "true";

    button.dataset.liked = String(!liked);
    count.textContent = Number(count.textContent) + (liked ? -1 : 1);
    button.firstChild.textContent = liked ? "♡ Like " : "♥ Liked ";
  }

  if (button.classList.contains("commentButton")) {
    alert("Fitur komentar akan segera hadir!");
  }

  if (button.classList.contains("subscribeButton")) {
    alert("Fitur Subscribe akan segera hadir!");
  }
});
