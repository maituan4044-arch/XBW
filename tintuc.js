// Dữ liệu tin tức của shop (mỗi tin: id, tiêu đề, chuyên mục, ngày, ảnh bìa, tóm tắt, nội dung)
const tintuc = [
    {
        id: 1,
        title: "5 xu hướng thời trang nam nổi bật mùa này",
        category: "Xu hướng",
        date: "2026-11-20",
        img: "banner1.jpg",
        summary: "Phom dáng rộng, màu trung tính và chất liệu thoải mái đang là lựa chọn của nhiều chàng trai.",
        content: [
            "Thời trang nam mùa này nghiêng về sự đơn giản và thoải mái. Các thiết kế phom rộng, ít chi tiết nhưng chất vải tốt đang được nhiều người lựa chọn.",
            "Gam màu trung tính như be, xám, đen và xanh navy là nền tảng để phối nhiều kiểu trang phục khác nhau. Chỉ cần một vài món điểm nhấn là bạn đã có một bộ trang phục gọn gàng, lịch sự.",
            "Áo khoác bomber, áo hoodie và quần ống suông tiếp tục là những món được yêu thích. Chúng dễ mặc, dễ phối và phù hợp với cả đi học, đi làm lẫn đi chơi.",
            "Lời khuyên: hãy chọn phom dáng hợp với vóc người trước, rồi mới nghĩ tới màu sắc và họa tiết."
        ]
    },
    {
        id: 2,
        title: "Cách phối đồ đi làm lịch sự mà vẫn trẻ trung",
        category: "Phối đồ",
        date: "2026-11-18",
        img: "banner2.png",
        summary: "Áo sơ mi, quần tây và một đôi giày sạch sẽ là công thức đơn giản cho môi trường công sở.",
        content: [
            "Đi làm không có nghĩa là phải mặc quá cứng nhắc. Một chiếc áo sơ mi vừa vặn kết hợp với quần tây tối màu đã đủ tạo cảm giác chỉn chu.",
            "Nếu công ty cho phép ăn mặc thoải mái hơn, bạn có thể thay sơ mi bằng áo polo, hoặc khoác thêm một chiếc áo khoác mỏng bên ngoài.",
            "Giày da hoặc sneaker trắng sạch đều là lựa chọn phù hợp. Điều quan trọng là giày luôn được giữ gọn gàng.",
            "Thắt lưng và đồng hồ cùng tông màu sẽ giúp tổng thể trông liền mạch hơn."
        ]
    },
    {
        id: 3,
        title: "Khuyến mãi cuối năm: giảm giá nhiều mặt hàng",
        category: "Khuyến mãi",
        date: "2026-11-15",
        img: "banner sp.jpg",
        summary: "Chương trình ưu đãi cuối năm áp dụng cho áo khoác, quần dài và giày thể thao.",
        content: [
            "Nhân dịp cuối năm, shop triển khai chương trình ưu đãi cho nhiều nhóm sản phẩm, đặc biệt là áo khoác và quần dài.",
            "Khách hàng có thể xem các mặt hàng đang giảm giá tại mục Sản phẩm khuyến mãi ở trang chủ.",
            "Số lượng ở mỗi mẫu có hạn nên bạn hãy đặt sớm để chọn được size và màu mình thích.",
            "Thông tin chi tiết về thời gian và điều kiện áp dụng sẽ được cập nhật tại cửa hàng và trên website."
        ]
    },
    {
        id: 4,
        title: "Hướng dẫn chọn size áo quần cho đúng",
        category: "Mẹo vặt",
        date: "2026-11-12",
        img: "banner3.jpg",
        summary: "Đo đúng vòng ngực, vòng eo và chiều dài sẽ giúp bạn chọn được size vừa vặn khi mua online.",
        content: [
            "Mua quần áo online khó nhất là chọn đúng size. Bạn nên dùng thước dây mềm để đo vòng ngực, vòng eo và chiều dài áo mong muốn.",
            "Khi đo, hãy mặc trang phục mỏng và giữ thước vừa sát, không siết chặt. Sau đó đối chiếu với bảng size của từng sản phẩm.",
            "Nếu số đo nằm giữa hai size, bạn có thể chọn size lớn hơn với áo rộng và chọn size nhỏ hơn với áo ôm.",
            "Đừng ngại hỏi nhân viên tư vấn của shop khi còn phân vân."
        ]
    },
    {
        id: 5,
        title: "Bảo quản áo khoác để dùng bền qua nhiều mùa",
        category: "Mẹo vặt",
        date: "2026-11-10",
        img: "banner.jpg",
        summary: "Giặt đúng cách và cất giữ khô thoáng giúp áo khoác giữ phom và bền màu lâu hơn.",
        content: [
            "Hãy đọc kỹ nhãn hướng dẫn giặt trên áo. Nhiều loại áo khoác không nên giặt máy ở nhiệt độ cao.",
            "Phơi áo ở nơi thoáng mát, tránh ánh nắng gắt trực tiếp để màu không bị phai.",
            "Khi cất, bạn nên dùng móc áo có bản rộng để giữ phom vai, và để áo ở nơi khô ráo.",
            "Với áo da hoặc áo dạ, nên giặt khô tại cửa hàng chuyên nghiệp."
        ]
    },
    {
        id: 6,
        title: "Gợi ý trang phục đi chơi cuối tuần",
        category: "Phối đồ",
        date: "2026-11-07",
        img: "banner1.jpg",
        summary: "Áo thun, quần jean và sneaker là bộ ba đơn giản nhưng không bao giờ lỗi mốt.",
        content: [
            "Cuối tuần, bạn muốn thoải mái nhưng vẫn gọn gàng. Áo thun trơn kết hợp quần jean là công thức dễ nhất.",
            "Thêm một chiếc áo sơ mi mở cúc khoác ngoài sẽ giúp bộ đồ có chiều sâu hơn.",
            "Sneaker trắng hoặc giày thể thao màu trung tính phù hợp với hầu hết trang phục.",
            "Cuối cùng, một chiếc mũ lưỡi trai hoặc balo nhỏ sẽ hoàn thiện phong cách năng động."
        ]
    },
    {
        id: 7,
        title: "Cách chọn giày thể thao vừa chân, đi êm",
        category: "Mẹo vặt",
        date: "2026-11-04",
        img: "banner2.png",
        summary: "Thử giày vào buổi chiều và để ý khoảng trống ở mũi giày là hai mẹo đơn giản nhưng hữu ích.",
        content: [
            "Chân thường hơi to hơn vào buổi chiều, vì vậy đây là thời điểm tốt để thử giày.",
            "Khi mang giày, hãy chừa khoảng một ngón tay ở mũi giày để chân có chỗ cử động khi đi bộ.",
            "Chọn đôi giày có đế êm và đủ độ bám nếu bạn thường xuyên đi lại nhiều.",
            "Mang vớ mỏng hoặc vừa phải khi thử để cảm nhận độ vừa vặn chính xác hơn."
        ]
    },
    {
        id: 8,
        title: "Shop khai trương chương trình tích điểm thành viên",
        category: "Tin shop",
        date: "2026-11-01",
        img: "banner3.jpg",
        summary: "Khách hàng đăng ký tài khoản trên website sẽ được cập nhật ưu đãi và thông tin mới sớm nhất.",
        content: [
            "Để tiện chăm sóc khách hàng, shop mở tính năng đăng ký tài khoản ngay trên website.",
            "Khi có tài khoản, bạn có thể đăng nhập nhanh và theo dõi giỏ hàng của mình ở các lần mua tiếp theo.",
            "Các chương trình ưu đãi dành cho thành viên sẽ được thông báo trong mục Tin tức này.",
            "Hãy bấm Đăng ký ở góc trên của trang để tạo tài khoản."
        ]
    }
];

// Định dạng ngày: 2026-11-20 -> 20/11/2026
function formatDate(s) {
    const p = s.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
}
