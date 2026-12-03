# Word Gym

Ứng dụng học từ vựng tiếng Anh chuyên ngành (sản xuất, tài chính, công nghệ, đời sống công sở) cho người Việt. Mỗi ngày 10 từ, 5 dạng bài tập, theo dõi tiến độ theo ngày/tuần/tháng.

- **Đăng nhập bằng Google** (Firebase Authentication).
- **Tiến độ riêng cho từng tài khoản**, lưu ở Cloud Firestore (`users/{uid}`), đồng bộ mọi thiết bị.
- **Kho từ dùng chung**: 515 từ gốc (`public/words.js`, `public/career-words.js`) cộng với các từ mà mọi người thêm qua tab *Find new words* (`bank/{từ}` trên Firestore). Ai đăng nhập cũng đọc và thêm được; chỉ người thêm mới sửa/xóa được từ của mình (xem `firestore.rules`).
- **Progress**: xem tiến độ của mình, của một người khác, so sánh nhiều người hoặc tất cả (bảng xếp hạng + biểu đồ). Mỗi người có bản tóm tắt công khai ở `stats/{uid}`.
- **Hàng chờ gán nghĩa**: người học gửi từ chưa có nghĩa vào `pending/`; admin (UID trong `WG_ADMINS` và `isAdmin()` của `firestore.rules`) điền nghĩa tự động rồi thêm vào kho chung.
- Ngoài Claude, nút *Get meanings automatically* tự điền nghĩa tiếng Việt bằng dịch máy miễn phí (MyMemory) và câu ví dụ từ dictionaryapi.dev.

Đặc tả gốc của ứng dụng: [docs/SPEC.md](docs/SPEC.md).

## Cấu trúc

```
public/                 # toàn bộ trang web tĩnh được đưa lên hosting
  index.html            # giao diện + logic ứng dụng
  words.js, career-words.js
  firebase-config.js    # cấu hình Firebase web (giá trị công khai)
  cloud.bundle.js       # được build từ src/cloud.js (đã commit sẵn)
src/cloud.js            # đăng nhập Google, lưu tiến độ, kho từ chung
firestore.rules         # quy tắc bảo mật Firestore
firebase.json
```

## Chạy trên máy

```bash
npm install
npm run build      # build lại public/cloud.bundle.js khi sửa src/cloud.js
npm run serve      # mở http://localhost:8000
```

Khi `firebase-config.js` còn `null`, ứng dụng chạy ở chế độ cục bộ (không đăng nhập, tiến độ lưu trong trình duyệt).

## Triển khai lên wordgym.nhoangvu.com

### 1. Tạo Firebase (đăng nhập Google + cơ sở dữ liệu)
1. Vào https://console.firebase.google.com → **Create a project** (ví dụ `word-gym`). Có thể tắt Google Analytics.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, chọn email hỗ trợ, **Save**.
3. **Authentication → Settings → Authorized domains → Add domain**: `wordgym.nhoangvu.com`.
4. **Build → Firestore Database → Create database**, chọn vị trí `asia-southeast1` (Singapore), chế độ **production**.
5. Tab **Rules** của Firestore: dán toàn bộ nội dung file `firestore.rules`, bấm **Publish**.
6. **Project settings (bánh răng) → Your apps → biểu tượng `</>` (Web)**, đặt tên `word-gym`, không cần chọn Hosting. Copy đối tượng `firebaseConfig` và dán vào `public/firebase-config.js`:
   ```js
   window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };
   ```

### 2. Đưa trang lên Cloudflare (miễn phí, cùng nơi quản lý DNS của nhoangvu.com)
1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → chọn `HoangVuPola/word-gym`.
2. Build command để trống (file `public/cloud.bundle.js` đã được build sẵn), deploy command `npx wrangler deploy`. Cấu hình nằm ở `wrangler.jsonc` (phục vụ thư mục `public`).
3. Trong Worker `word-gym`: **Settings → Domains & Routes → Add → Custom domain** `wordgym.nhoangvu.com`. Vì `nhoangvu.com` đã ở Cloudflare nên bản ghi DNS và HTTPS được tạo tự động.

Mỗi lần đẩy code lên nhánh `main`, Cloudflare tự triển khai lại.
