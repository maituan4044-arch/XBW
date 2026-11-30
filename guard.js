// Chưa đăng nhập thì chuyển về trang đăng nhập
if (!localStorage.getItem("currentUser")) {
    window.location.replace("login.html");
}
