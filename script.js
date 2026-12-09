
const SUPABASE_URL =
  "https://uohskgbxojicyzuybuih.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_FNOhnxE2yz9iY9CqH056mQ_hIdyjqbz";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const usernameInput = document.getElementById("usernameInput");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");

const signupButton = document.getElementById("signupButton");
const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");
const googleLoginButton =
  document.getElementById("googleLoginButton");

const appleLoginButton =
  document.getElementById("appleLoginButton");
const authStatus = document.getElementById("authStatus");
const postButton = document.getElementById("postButton");
const textarea = document.getElementById("postContent");
const posts = document.getElementById("posts");

let currentUser = null;

function showStatus(message) {
  authStatus.textContent = message;
}

// DAFTAR
signupButton.addEventListener("click", async () => {
  const username = usernameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!username || !email || !password) {
    showStatus("Lengkapi semua kolom.");
    return;
  }

  if (password.length < 8) {
    showStatus("Password minimal 8 karakter.");
    return;
  }

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: { username }
    }
  });

  if (error) {
    showStatus(error.message);
    return;
  }

  showStatus(
    data.session
      ? "Pendaftaran berhasil!"
      : "Periksa email untuk konfirmasi akun."
  );
});

// LOGIN
loginButton.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    showStatus(error.message);
    return;
  }

  currentUser = data.user;
  updateAuthUI();
  await loadPosts();
  showStatus("Berhasil login!");
});

// LOGOUT
logoutButton.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showStatus(error.message);
    return;
  }

  currentUser = null;
  updateAuthUI();
  await loadPosts();
  showStatus("Kamu sudah logout.");
});

// TAMPILAN AKUN
function updateAuthUI() {
  const loggedIn = Boolean(currentUser);

  signupButton.hidden = loggedIn;
  loginButton.hidden = loggedIn;
  logoutButton.hidden = !loggedIn;

  usernameInput.hidden = loggedIn;
  emailInput.hidden = loggedIn;
  passwordInput.hidden = loggedIn;

  postButton.disabled = !loggedIn;
}

// MEMUAT POSTINGAN DAN LIKE
async function loadPosts() {
  posts.textContent = "Memuat postingan...";

  const { data: postData, error: postError } =
    await supabaseClient
      .from("posts")
      .select("id, username, content, created_at")
      .order("created_at", { ascending: false });

  if (postError) {
    posts.textContent = "Gagal memuat: " + postError.message;
    return;
  }

  const { data: likeData, error: likeError } =
    await supabaseClient
      .from("likes")
      .select("post_id, user_id");

  if (likeError) {
    posts.textContent = "Gagal memuat Like: " + likeError.message;
    return;
  }

  posts.replaceChildren();

  if (postData.length === 0) {
    posts.textContent = "Belum ada postingan.";
    return;
  }

  postData.forEach((item) => {
    const article = document.createElement("article");
    article.className = "post";

    const user = document.createElement("strong");
    user.textContent = item.username;

    const date = document.createElement("p");
    date.textContent = new Date(
      item.created_at
    ).toLocaleString("id-ID");

    const content = document.createElement("p");
    content.className = "post-content";
    content.textContent = item.content;

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const postLikes = likeData.filter(
      like => like.post_id === item.id
    );

    const liked = currentUser
      ? postLikes.some(
          like => like.user_id === currentUser.id
        )
      : false;

    const likeButton = document.createElement("button");

    likeButton.textContent =
      (liked ? "❤️ " : "♡ ") +
      "Like " + postLikes.length;

    likeButton.disabled = !currentUser;

    likeButton.addEventListener("click", async () => {
      likeButton.disabled = true;

      let result;

      if (liked) {
        result = await supabaseClient
          .from("likes")
          .delete()
          .eq("post_id", item.id)
          .eq("user_id", currentUser.id);
      } else {
        result = await supabaseClient
          .from("likes")
          .insert({
            post_id: item.id,
            user_id: currentUser.id
          });
      }

      if (result.error) {
        showStatus("Like gagal: " + result.error.message);
      } else {
        await loadPosts();
      }
    });

    const commentButton = document.createElement("button");
    commentButton.textContent = "Komentar";
    commentButton.disabled = true;

    const subscribeButton = document.createElement("button");
    subscribeButton.textContent = "Subscribe";
    subscribeButton.disabled = true;

    actions.append(
      likeButton,
      commentButton,
      subscribeButton
    );

    article.append(user, date, content, actions);
    posts.append(article);
  });
}

// MEMBUAT POSTINGAN
postButton.addEventListener("click", async () => {
  if (!currentUser) {
    showStatus("Login terlebih dahulu.");
    return;
  }

  const content = textarea.value.trim();

  if (!content) {
    showStatus("Tuliskan sesuatu terlebih dahulu.");
    return;
  }

  postButton.disabled = true;

  const { error } = await supabaseClient
    .from("posts")
    .insert({
      user_id: currentUser.id,
      username:
        currentUser.user_metadata?.username || "Pengguna",
      content
    });

  postButton.disabled = false;

  if (error) {
    showStatus("Gagal: " + error.message);
    return;
  }

  textarea.value = "";
  showStatus("Postingan berhasil diterbitkan!");
  await loadPosts();
});

// MEMULIHKAN LOGIN
async function initializeApp() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    showStatus(error.message);
    return;
  }

  currentUser = data.session?.user || null;
  updateAuthUI();
  await loadPosts();
}

initializeApp();

// MEMANTAU LOGIN
supabaseClient.auth.onAuthStateChange(
  (_event, session) => {
    currentUser = session?.user || null;
    updateAuthUI();
    loadPosts();
  }
);
