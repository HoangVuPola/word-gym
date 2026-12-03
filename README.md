# Word Gym

Ứng dụng học từ vựng tiếng Anh chuyên ngành (sản xuất, tài chính, công nghệ, đời sống công sở) cho người Việt. Mỗi ngày 10 từ, 5 dạng bài tập, theo dõi tiến độ theo ngày/tuần/tháng.

- **Đăng nhập bằng Google** (Firebase Authentication).
- **Tiến độ riêng cho từng tài khoản**, lưu ở Cloud Firestore (`users/{uid}`), đồng bộ mọi thiết bị.
- **Kho từ dùng chung**: 515 từ gốc (`public/words.js`, `public/career-words.js`) cộng với các từ mà mọi người thêm qua tab *Find new words* (`bank/{từ}` trên Firestore). Ai đăng nhập cũng đọc và thêm được; chỉ người thêm mới sửa/xóa được từ của mình (xem `firestore.rules`).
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

### 2. Đưa trang lên Vercel (miễn phí)
1. Vào https://vercel.com, đăng nhập bằng GitHub → **Add New → Project** → chọn repo `word-gym` → **Deploy** (Vercel tự chạy `npm run build` và phục vụ thư mục `public`).
2. Trong project: **Settings → Domains → Add** `wordgym.nhoangvu.com`. Vercel sẽ hiện bản ghi DNS cần tạo.

### 3. Trỏ tên miền phụ
Ở nơi quản lý DNS của `nhoangvu.com`, thêm bản ghi:

| Loại | Tên (Host) | Giá trị |
|---|---|---|
| CNAME | `wordgym` | `cname.vercel-dns.com` (hoặc giá trị Vercel hiển thị) |

Nếu DNS ở Cloudflare, để đám mây **xám (DNS only)**. Sau vài phút, Vercel cấp HTTPS và trang chạy tại https://wordgym.nhoangvu.com.

Mỗi lần đẩy code lên nhánh `main`, Vercel tự triển khai lại.
