# SafeGo Bắc Hà – Đi hay đợi?

**Tên sáng kiến:** “ĐI HAY ĐỢI? – Xây dựng ứng dụng số hỗ trợ nhận diện nguy cơ và lựa chọn phương án tham gia giao thông an toàn cho học sinh THPT vùng cao Bắc Hà, tỉnh Lào Cai”  
**Tác giả:** Trần Thị Dịu, Trường THPT số 1 Bắc Hà, tỉnh Lào Cai  
**Khẩu hiệu:** *Một phút cân nhắc – An toàn cả hành trình.*

> **Cảnh báo phạm vi sử dụng:**  
> SafeGo Bắc Hà là công cụ giáo dục và mô phỏng tình huống. Ứng dụng không dự báo tai nạn, không xác nhận điều kiện an toàn giao thông thực tế và không thay thế hướng dẫn của cơ quan chức năng. Không sử dụng điện thoại khi đang điều khiển phương tiện.

---

## 1. Kiến trúc & Nguyên tắc bảo mật

- **Hoạt động tĩnh 100% ở phía trình duyệt (React + TypeScript + Tailwind CSS):** Không yêu cầu đăng nhập, không gọi camera, GPS, microphone, API thời tiết, cơ sở dữ liệu trực tuyến hay Gemini API trong các phân hệ học tập.
- **Quyền riêng tư:** Không thu thập họ tên, địa chỉ, số điện thoại hay tuyến đường cá nhân. Tiến trình học tập được lưu ẩn danh trên máy qua `localStorage` (khóa `safego_bacha_anonymous_progress_v1`), hỗ trợ xuất JSON/CSV ẩn danh và xóa toàn bộ sau bước xác nhận trong ứng dụng.
- **Tối ưu thiết bị cấu hình thấp:** Dùng đồ họa SVG tự thiết kế nhẹ (núi vùng cao, đường đèo uốn lượn, khiên an toàn, dấu tích), cỡ chữ cơ bản tối thiểu `16px`, vùng bấm `>= 44px`, kết hợp màu sắc kèm biểu tượng và văn bản rõ ràng.

---

## 2. Sáu phân hệ chức năng

1. **Đúng tuổi – Đúng xe:** Tra cứu nhóm tuổi (`dưới 16`, `16–17`, `từ 18`) và phân loại phương tiện theo hồ sơ pháp lý (`xe đạp máy/xe đạp điện` thuộc nhóm xe thô sơ, `xe gắn máy`, `xe mô tô`, `chưa rõ`). Trích dẫn Văn bản hợp nhất `55/VBHN-VPQH` ngày 23/03/2026 (Điều 34, Điều 56, Điều 59). Không suy loại xe theo tên thương mại.
2. **30 giây trước khi lăn bánh:** Danh mục 7 hạng mục (mũ bảo hiểm, phanh, lốp, đèn, pin/nhiên liệu, tầm nhìn, điều kiện pháp lý) với 3 lựa chọn `Đạt / Chưa đạt / Chưa biết`. Không đặt đồng hồ đếm ngược ép học sinh bỏ qua kiểm tra.
3. **Đi hay đợi?:** Đánh giá tình huống giả lập theo bộ quy tắc ưu tiên `R01–R04 / R06 (Đỏ)` → `R07 (Chưa đủ thông tin)` → `R05 (Vàng)` → `R08 (Xanh)`. Liệt kê đầy đủ các quy tắc kích hoạt, hướng xử lý và nút chuyển thẳng sang tình huống luyện tập tương tự.
4. **Giải mã đường vùng cao:** 20 tình huống (`T01–T20`) với 3 lựa chọn được đảo thứ tự nhưng bảo toàn đáp án đúng; chỉ hiển thị đáp án và giải thích sau khi người học chọn; không thưởng tốc độ.
5. **Thử thách ATGT:** 3 cấp độ × 10 câu = 30 câu hỏi (`Q01–Q30`), tính `10 điểm/câu` đúng lần đầu, có giải thích, nút làm lại và gợi ý nhóm kỹ năng cần ôn.
6. **Hộ chiếu kỹ năng:** Ghi nhận số tình huống đã làm (không đếm trùng), tỷ lệ đúng lần đầu, kết quả theo 5 chủ đề, huy hiệu học tập, xuất JSON/CSV, xóa dữ liệu sau xác nhận và bảng kiểm thử 15 ca bắt buộc (`C01–C15`). *(Hộ chiếu học tập không phải GPLX hoặc giấy chứng nhận đủ điều kiện lái xe.)*

---

## 3. Hướng dẫn chạy, xem Preview và xuất mã nguồn

### Chạy cục bộ (Local Development)
Yêu cầu Node.js `>= 18`:
```bash
npm install
npm run dev
```
Mở trình duyệt tại địa chỉ hiển thị (mặc định `http://localhost:3000`).

### Đóng gói bản dựng sản phẩm (Build)
```bash
npm run build
```
Thư mục đầu ra là `dist/` chứa các tệp tĩnh sẵn sàng lưu trữ trên bất kỳ dịch vụ web tĩnh nào.

### Xem Preview & Xuất mã nguồn trong Google AI Studio
- **Xem Preview:** Mở khung **Preview** bên cạnh cửa sổ làm việc của Google AI Studio để tương tác trực tiếp ở cả khung hình máy tính và điện thoại.
- **Xuất mã nguồn:** Sử dụng chức năng tải mã nguồn (Download / Export project) trong giao diện Google AI Studio để lưu trọn bộ thư mục mã nguồn (bao gồm `src/`, `index.html`, `package.json`, `README.md`).

### Lưu ý về triển khai và chi phí lưu trữ
- Ứng dụng không cam kết triển khai miễn phí tuyệt đối trên mọi nền tảng. Khi đưa lên Internet (ví dụ GitHub Pages, Cloudflare Pages, Netlify, Vercel, hoặc Google Cloud Run), nhà trường và tác giả cần tự kiểm tra chính sách, hạn mức băng thông và chi phí hiện hành của nhà cung cấp lưu trữ.

---

## 4. Hướng dẫn kiểm thử 15 ca bắt buộc (C01–C15)

Trong ứng dụng, mở **Phân hệ 06: Hộ chiếu kỹ năng** → bấm **“Xem kết quả kiểm thử (14/14 ca quy tắc)”** hoặc dùng dải nút nạp nhanh **C01–C14** ngay tại **Phân hệ 03: Đi hay đợi?**:

| Mã | Tình huống giả lập | Kết quả kỳ vọng | Quy tắc |
| --- | --- | --- | --- |
| C01 | Đầy đủ thông tin, không có yếu tố bất lợi | Xanh | R08 |
| C02 | Thiếu nhóm tuổi | Chưa đủ thông tin | R07 |
| C03 | Thiếu loại xe | Chưa đủ thông tin | R07 |
| C04 | Dưới 16 tuổi + xe gắn máy | Đỏ | R01 |
| C05 | 17 tuổi + xe mô tô | Đỏ | R01 |
| C06 | Phanh hỏng | Đỏ | R02 |
| C07 | Lốp hỏng | Đỏ | R02 |
| C08 | Đất đá đang rơi | Đỏ | R03 |
| C09 | Nước ngập nguy hiểm / cầu tràn | Đỏ | R03 |
| C10 | Tầm nhìn quá hạn chế | Đỏ | R04 |
| C11 | Một yếu tố bất lợi nhẹ | Vàng | R05 |
| C12 | Hai yếu tố bất lợi nhẹ | Đỏ (quy tắc thận trọng) | R06 |
| C13 | Thiếu tuổi + sạt lở | Đỏ (ưu tiên trước R07) | R03, R07 |
| C14 | Phanh hỏng + trời đẹp | Đỏ | R02 |
| C15 | Làm bài, tải lại trang, xuất JSON/CSV và xóa LocalStorage | Lưu đúng, xuất tệp và xóa sạch sau xác nhận | LocalStorage |

---

## 5. Rà soát pháp luật & học liệu

- Trước khi triển khai chính thức với học sinh, toàn bộ nội dung trích dẫn pháp luật (`55/VBHN-VPQH` ngày 23/03/2026, Điều 34, 56, 59) và hệ thống tình huống, câu hỏi cần được **giáo viên, nhà trường và chuyên gia an toàn giao thông** rà soát, cập nhật nếu có văn bản mới thay thế.

---

## 6. Nguồn tham chiếu

- Thể lệ cuộc thi Sáng kiến An toàn giao thông: https://sangkienatgt.dantri.com.vn/the-le
- Cổng thông tin điện tử Chính phủ (Văn bản pháp luật): https://vanban.chinhphu.vn/?docid=217295&pageid=27160
- Tài liệu Google AI Studio Build Mode: https://aistudio.google.com/docs/aistudio-build-mode
