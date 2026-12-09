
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

const authStatus = document.getElementById("authStatus");
const postButton = document.getElementById("postButton");
const textarea = document.getElementById("postContent");
const posts = document.getElementById("posts");

let currentUser = null;

function showStatus(message) {
  authStatus.textContent = message;
}

// DAFTAR AKUN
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

  if (data.session) {
    showStatus("Pendaftaran berhasil!");
  } else {
    showStatus("Periksa email untuk konfirmasi akun.");
  }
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
  showStatus("Kamu sudah logout.");
});

// STATUS AKUN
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

// MEMUAT POSTINGAN PUBLIK
async function loadPosts() {
  posts.textContent = "Memuat postingan...";

  const { data, error } = await supabaseClient
    .from("posts")
    .select("id, username, content, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    posts.textContent = "Gagal memuat: " + error.message;
    return;
  }

  posts.replaceChildren();

  if (data.length === 0) {
    posts.textContent = "Belum ada postingan.";
    return;
  }

  data.forEach((item) => {
    const article = document.createElement("article");
    article.className = "post";

    const user = document.createElement("strong");
    user.textContent = item.username;

    const content = document.createElement("p");
    content.className = "post-content";
    content.textContent = item.content;

    const date = document.createElement("p");
    date.textContent = new Date(
      item.created_at
    ).toLocaleString("id-ID");

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const like = document.createElement("button");
    like.className = "likeButton";
    like.textContent = "♡ Like 0";

    const comment = document.createElement("button");
    comment.textContent = "Komentar";
    comment.addEventListener("click", () => {
      alert("Fitur komentar akan dikembangkan.");
    });

    const subscribe = document.createElement("button");
    subscribe.textContent = "Subscribe";
    subscribe.addEventListener("click", () => {
      alert("Fitur Subscribe akan dikembangkan.");
    });

    actions.append(like, comment, subscribe);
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
    alert("Tuliskan sesuatu terlebih dahulu!");
    return;
  }

  const username =
    currentUser.user_metadata?.username || "Pengguna";

  postButton.disabled = true;

  const { error } = await supabaseClient
    .from("posts")
    .insert({
      user_id: currentUser.id,
      username: username,
      content: content
    });

  postButton.disabled = false;

  if (error) {
    showStatus("Gagal membuat postingan: " + error.message);
    return;
  }

  textarea.value = "";
  showStatus("Postingan berhasil diterbitkan!");

  await loadPosts();
});

// MEMULIHKAN SESI LOGIN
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

// MEMANTAU PERUBAHAN LOGIN
supabaseClient.auth.onAuthStateChange(
  (_event, session) => {
    currentUser = session?.user || null;
    updateAuthUI();
    loadPosts();
  }
);
