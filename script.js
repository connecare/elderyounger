let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let messages = JSON.parse(localStorage.getItem("messages")) || [];
let requests = JSON.parse(localStorage.getItem("requests")) || [];

if (currentUser) showApp();

function switchScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// AUTH
function signup() {
  users.push({ user: newUser.value, pass: newPass.value, role: role.value });
  localStorage.setItem("users", JSON.stringify(users));
  alert("Account created");
  switchScreen("login");
}

function login() {
  let found = users.find(u => u.user === loginUser.value && u.pass === loginPass.value);
  if (!found) return alert("Wrong login");

  currentUser = found;
  localStorage.setItem("currentUser", JSON.stringify(found));
  showApp();
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

// APP
function showApp() {
  nav.style.display = "flex";
  profileName.innerText = currentUser.user;
  profileRole.innerText = currentUser.role;
  welcomeText.innerText = "Hello " + currentUser.user;

  renderMessages();
  renderRequests();
  showNotif();

  switchScreen("home");
}

// CHAT
function sendMessage() {
  if (!chatInput.value) return;

  messages.push({ text: chatInput.value, sender: currentUser.user });
  localStorage.setItem("messages", JSON.stringify(messages));

  chatInput.value = "";
  renderMessages();
}

function renderMessages() {
  chatBox.innerHTML = "";
  messages.forEach(m => {
    let div = document.createElement("div");
    div.className = "msg " + (m.sender === currentUser.user ? "user" : "");
    div.innerText = m.sender + ": " + m.text;
    chatBox.appendChild(div);
  });
}

// REQUEST
function submitHelp() {
  if (currentUser.role !== "senior") return alert("Only seniors");

  requests.push({
    text: helpText.value,
    user: currentUser.user,
    status: "pending",
    helper: null
  });

  localStorage.setItem("requests", JSON.stringify(requests));
  helpText.value = "";
  renderRequests();
  showNotif();
}

function acceptRequest(i) {
  if (currentUser.role !== "helper") return;

  requests[i].status = "accepted";
  requests[i].helper = currentUser.user;

  localStorage.setItem("requests", JSON.stringify(requests));
  renderRequests();
  showNotif();
}

function completeRequest(i) {
  requests[i].status = "done";
  localStorage.setItem("requests", JSON.stringify(requests));
  renderRequests();
}

// RENDER REQUESTS
function renderRequests() {
  requestsBox = document.getElementById("requests");
  requestsBox.innerHTML = "";

  requests.forEach((r, i) => {
    let action = "";

    if (r.status === "pending" && currentUser.role === "helper") {
      action = `<button onclick="acceptRequest(${i})">Accept</button>`;
    }

    if (r.status === "accepted" && r.helper === currentUser.user) {
      action = `<button onclick="completeRequest(${i})">Done</button>`;
    }

    requestsBox.innerHTML += `
      <div class="request">
        ${r.user}: ${r.text}<br>
        Status: ${r.status}<br>
        ${r.helper ? "Helper: " + r.helper : ""}
        ${action}
      </div>
    `;
  });
}

// NOTIF
function showNotif() {
  let count = requests.filter(r => r.status === "pending").length;
  notif.innerText = count ? count + " new requests" : "";
}