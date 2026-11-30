
let count;
function countCart() {
    let giohang = JSON.parse(localStorage.getItem('giohang_Storage')) || [];
    count = 0;
    for (let i = 0; i < giohang.length; i++) {
        count += giohang[i].sl;

    }
    console.log(count);
    const el = document.getElementById("countCart");
    if (el) el.innerText = count;

}
countCart();