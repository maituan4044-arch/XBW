// ===== auth.js: Đăng ký / Đăng nhập / Đăng xuất (lưu bằng localStorage) =====
// Dữ liệu dùng 2 khóa:
//   users_Storage : danh sách tài khoản đã đăng ký
//   currentUser   : tài khoản đang đăng nhập

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("users_Storage")) || [];
    } catch (e) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem("users_Storage", JSON.stringify(users));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (e) {
        return null;
    }
}

// ---------- MÃ HÓA MẬT KHẨU ----------
// Dùng PBKDF2 + SHA-256, salt ngẫu nhiên riêng cho từng tài khoản, lặp 100.000 lần.
// Mật khẩu gốc KHÔNG bao giờ được lưu, chỉ lưu "salt" và chuỗi băm.
const PBKDF2_LAN_LAP = 100000;

function bytesToHex(buf) {
    return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, "0");
    }).join("");
}

function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
        out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
}

// Tạo salt ngẫu nhiên 16 byte
function taoSalt() {
    return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}

// Băm mật khẩu với salt, trả về chuỗi hex
async function bamMatKhau(password, saltHex) {
    if (!window.crypto || !crypto.subtle) {
        throw new Error("no-crypto");
    }
    const key = await crypto.subtle.importKey(
        "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(saltHex), iterations: PBKDF2_LAN_LAP },
        key, 256
    );
    return bytesToHex(bits);
}

// Hàm băm cũ (chỉ dùng để nhận ra tài khoản đã đăng ký trước đây và nâng cấp)
function hashCu(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    return "h" + h.toString(16);
}

const THONG_BAO_KHONG_MA_HOA = "Trình duyệt không hỗ trợ mã hóa. Hãy mở web bằng Live Server (127.0.0.1) hoặc localhost.";

function showMessage(text, type) {
    const box = document.getElementById("message");
    if (!box) { alert(text); return; }
    box.className = "alert alert-" + type;
    box.textContent = text;
    box.style.display = "block";
}

// ---------- ĐĂNG KÝ ----------
async function register(event) {
    event.preventDefault();

    const fullname = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (username.length < 4) {
        showMessage("Tên tài khoản phải có ít nhất 4 ký tự.", "danger");
        return;
    }
    if (/\s/.test(username)) {
        showMessage("Tên tài khoản không được chứa khoảng trắng.", "danger");
        return;
    }
    if (password.length < 6) {
        showMessage("Mật khẩu phải có ít nhất 6 ký tự.", "danger");
        return;
    }
    if (password !== confirmPassword) {
        showMessage("Mật khẩu xác nhận không khớp.", "danger");
        return;
    }

    const users = getUsers();
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        showMessage("Tên tài khoản đã tồn tại, hãy chọn tên khác.", "danger");
        return;
    }
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        showMessage("Email này đã được đăng ký.", "danger");
        return;
    }

    try {
        const salt = taoSalt();
        const hash = await bamMatKhau(password, salt);
        users.push({
            fullname: fullname,
            email: email,
            username: username,
            salt: salt,
            password: hash
        });
        saveUsers(users);
    } catch (e) {
        showMessage(THONG_BAO_KHONG_MA_HOA, "danger");
        return;
    }

    showMessage("Đăng ký thành công! Đang chuyển đến trang đăng nhập...", "success");
    setTimeout(function () {
        window.location.href = "login.html";
    }, 1500);
}

// ---------- ĐĂNG NHẬP ----------
async function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const users = getUsers();
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

    let dung = false;
    try {
        if (user && user.salt) {
            // Tài khoản mới: băm lại mật khẩu vừa nhập với salt đã lưu rồi so sánh
            dung = (await bamMatKhau(password, user.salt)) === user.password;
        } else if (user && user.password === hashCu(password)) {
            // Tài khoản cũ (băm kiểu cũ): đúng mật khẩu thì tự nâng cấp lên PBKDF2
            const salt = taoSalt();
            user.salt = salt;
            user.password = await bamMatKhau(password, salt);
            saveUsers(users);
            dung = true;
        }
    } catch (e) {
        showMessage(THONG_BAO_KHONG_MA_HOA, "danger");
        return;
    }

    if (!dung) {
        showMessage("Sai tên tài khoản hoặc mật khẩu.", "danger");
        return;
    }

    // Chỉ lưu thông tin cần hiển thị, không lưu mật khẩu hay salt
    localStorage.setItem("currentUser", JSON.stringify({
        fullname: user.fullname,
        email: user.email,
        username: user.username
    }));

    showMessage("Đăng nhập thành công! Đang chuyển về trang chủ...", "success");
    setTimeout(function () {
        window.location.href = "index.html";
    }, 1000);
}

// ---------- ĐĂNG XUẤT ----------
function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Hiện/ẩn mật khẩu
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "Ẩn" : "Hiện";
}

// ---------- MENU TÀI KHOẢN TRÊN THANH ĐIỀU HƯỚNG ----------
// Tự chèn "Đăng nhập | Đăng ký" (hoặc "Xin chào, <tên> | Đăng xuất") vào menu đầu tiên của trang
function renderAuthMenu() {
    const menu = document.querySelector("ul.nav, ul.navbar-nav");
    if (!menu || document.getElementById("auth-area")) return;

    const user = getCurrentUser();
    const li = document.createElement("li");
    li.id = "auth-area";
    li.className = "nav-item d-flex align-items-center ms-2";

    if (user) {
        li.innerHTML =
            '<span class="fw-bold me-2">Xin chào, ' + escapeHtml(user.fullname || user.username) + '</span>' +
            '<a class="btn btn-sm btn-outline-dark" href="#" id="btn-logout">Đăng xuất</a>';
    } else {
        li.innerHTML =
            '<a class="btn btn-sm btn-outline-dark me-1" href="login.html">Đăng nhập</a>' +
            '<a class="btn btn-sm btn-dark" href="register.html">Đăng ký</a>';
    }
    menu.appendChild(li);

    const out = document.getElementById("btn-logout");
    if (out) {
        out.addEventListener("click", function (e) {
            e.preventDefault();
            logout();   
        });
    }
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

document.addEventListener("DOMContentLoaded", renderAuthMenu);
