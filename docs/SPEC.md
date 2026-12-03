# Word Gym

Ứng dụng học từ vựng tiếng Anh chuyên ngành (sản xuất, tài chính, công nghệ, đời sống công sở) cho người học tiếng Việt. Một trang web tĩnh, không cần backend, không cần build.

> Tài liệu này gói toàn bộ mã nguồn và tiến trình phát triển của dự án vào một file Markdown để đưa lên GitHub. Ba file mã nguồn nằm ở phần [Mã nguồn](#mã-nguồn); phần [Tách file từ tài liệu này](#tách-file-từ-tài-liệu-này) có script để tách chúng ra thư mục chạy được.

---

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| Loại ứng dụng | Web tĩnh (HTML + CSS + JavaScript thuần), giao diện sáng, hiển thị tốt trên điện thoại |
| Ngôn ngữ giao diện | Tiếng Anh; nghĩa của từ bằng tiếng Việt |
| Ngân hàng từ | **515 từ** duy nhất (trùng lặp giữa hai file đã được loại) |
| Lĩnh vực | Manufacturing 174 · Finance 113 · Technology 112 · Everyday 116 |
| Lưu tiến trình | `localStorage` trên thiết bị; tự đồng bộ lên tài khoản Claude nếu chạy trong Claude Artifacts |
| Thư viện ngoài | Không có |

## 2. Tính năng

**Today (trang chính)**
- Bài học hằng ngày gồm 10 từ. Chế độ *Auto* chọn lĩnh vực bạn biết ít nhất và đổi dạng bài tập mỗi ngày.
- Thẻ KPI: số từ đã học, độ chính xác, số từ thành thạo, số bài học, chuỗi ngày liên tục (streak) và lịch 7 ngày gần nhất.
- Thiết lập bài học: chọn lĩnh vực và dạng bài tập thủ công.
- Danh sách từ cần ôn (độ chính xác thấp nhất).

**5 dạng bài tập**
| Mã | Tên | Cách làm |
|---|---|---|
| `match` | Match the meanings | Nối 5 từ với nghĩa tiếng Việt (có thêm đáp án gây nhiễu) |
| `mcq` | Pick the meaning | Cho từ tiếng Anh, chọn nghĩa đúng |
| `rev` | Pick the word | Cho nghĩa tiếng Việt, chọn từ tiếng Anh |
| `cloze` | Fill the gap | Điền từ vào chỗ trống trong câu ví dụ |
| `spell` | Type the word | Gõ từ tiếng Anh, có gợi ý chữ cái đầu |

**Progress**
- Xem theo Ngày (14 ngày) / Tuần (12 tuần) / Tháng (12 tháng).
- Biểu đồ cột đúng/sai, biểu đồ từ mới, đường độ chính xác, bảng theo lĩnh vực, bảng 30 bài học gần nhất.

**My words**
- Bảng tìm kiếm, lọc theo lĩnh vực và trạng thái (New / Learning / Weak / Mastered), sắp xếp theo mọi cột.

**Find new words**
- Dán văn bản (hoặc đọc từ link khi chạy trong ứng dụng Claude Desktop) để so với ngân hàng từ.
- Chia thành: từ mới với bạn, từ đã có nhưng chưa học, từ đã luyện.
- Thêm từ mới vào ngân hàng riêng (kèm nghĩa, lĩnh vực), đánh dấu "đã biết", xếp từ vào hàng đợi cho bài học sau.
- Nút *Get meanings from Claude* điền nghĩa tiếng Việt và câu ví dụ tự động (chỉ hoạt động trong Claude Artifacts).

## 3. Cấu trúc thư mục

```
word-gym/
├── index.html          # toàn bộ giao diện, CSS và logic ứng dụng
├── words.js            # ngân hàng từ chính (window.WORD_BANK) + danh sách từ phổ biến (window.COMMON_WORDS)
├── career-words.js     # từ chuyên ngành công việc (window.CAREER_WORDS)
└── README.md           # tài liệu này (hoặc bản rút gọn)
```

`index.html` nạp hai file `.js` bằng đường dẫn tương đối, nên ba file phải nằm cùng một thư mục.

## 4. Cách chạy

**Chạy trên máy**
```bash
cd word-gym
python3 -m http.server 8000
# mở http://localhost:8000
```
Mở thẳng `index.html` bằng `file://` cũng chạy được ở hầu hết trình duyệt.

**Đưa lên GitHub Pages**
1. Tạo repository, đưa ba file vào gốc (hoặc thư mục `docs/`).
2. Vào *Settings → Pages*, chọn nhánh và thư mục, lưu.
3. Mở `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

**Lưu ý khi chạy ngoài Claude Artifacts**
- Tiến trình học chỉ lưu trong `localStorage` của trình duyệt đó. Xóa dữ liệu trình duyệt là mất; mỗi thiết bị có dữ liệu riêng.
- Hai tính năng cần đối tượng `window.claude` sẽ báo "không khả dụng" và ứng dụng vẫn chạy bình thường: đồng bộ tài khoản, đọc link, điền nghĩa tự động. Dán văn bản và tự gõ nghĩa vẫn dùng được.

## 5. Kiến trúc và quy ước dữ liệu

### 5.1 Định dạng ngân hàng từ

Mỗi dòng một từ, ngăn cách bằng `|`:

```
từ tiếng Anh|nghĩa tiếng Việt|câu ví dụ (dấu ~ thay cho từ)
```

Ví dụ: `bottleneck|điểm nghẽn|The welding station is the ~ of the whole line.`

- Khóa là chữ thường; từ trùng khóa chỉ lấy lần đầu (`words.js` được nạp trước `career-words.js`).
- Dấu `~` được thay bằng từ (in đậm) ở phần phản hồi, và thành ô trống ở bài `cloze`. Bài `cloze` tự chuyển sang `rev` nếu câu ví dụ không có `~`.
- Bốn khóa lĩnh vực: `manufacturing`, `finance`, `technology`, `everyday`.
- Từ ở `career-words.js` có phần giải thích tiếng Anh dài; ký hiệu `→ ~` ở cuối là dấu thay từ của câu ví dụ.

### 5.2 Trạng thái người dùng (`localStorage`, khóa `wordgym.v1`)

```json
{
  "v": 1,
  "upd": 1733212345678,
  "words":    { "bottleneck": { "t": 5, "c": 4, "f": "2026-11-02", "l": "2026-12-01", "lr": 1 } },
  "custom":   { "gigafactory": { "vi": "siêu nhà máy", "d": "manufacturing", "ex": "" } },
  "known":    { "invoice": 1 },
  "flag":     { "kaizen": 1 },
  "sessions": [ { "ts": 1733212345678, "d": "2026-12-01", "dom": "finance", "ty": "mcq", "n": 10, "c": 8, "dy": 1 } ],
  "daily":    { "d": "2026-12-03", "dom": "finance", "ty": "match", "w": ["..."], "done": false },
  "set":      { "dom": "auto", "ty": "auto" }
}
```

| Trường | Ý nghĩa |
|---|---|
| `words[k]` | `t` số lần kiểm tra, `c` số lần đúng, `f` ngày học đầu tiên, `l` ngày kiểm tra gần nhất, `lr` kết quả lần gần nhất |
| `custom` | từ người dùng tự thêm từ tab Find new words |
| `known` | từ đã đánh dấu "biết rồi", không gợi ý lại |
| `flag` | từ được xếp ưu tiên vào bài học tiếp theo |
| `sessions` | nhật ký từng bài học (giữ tối đa 4000 bản ghi khi đồng bộ) |
| `daily` | bài học hôm nay, để tiếp tục nếu thoát giữa chừng |
| `set` | lựa chọn lĩnh vực và dạng bài tập |

Khi có đám mây, bản có `upd` mới hơn thắng (`pull()` / `push()`); lưu lên đám mây được gom lại 700 ms để tránh ghi liên tục.

### 5.3 Thuật toán chọn từ và đánh giá

- **Chọn lĩnh vực (Auto):** xoay vòng theo ngày, chọn lĩnh vực có điểm thấp nhất, với điểm = 0,6 × tỉ lệ từ đã học + 0,4 × độ chính xác.
- **Chọn 10 từ:** mỗi từ có điểm ưu tiên. Từ chưa học: 0,62 đến 0,82 ngẫu nhiên. Từ đã học: `(1 − độ chính xác) × 1,1 + 0,9 / (số lần + 1) + tuổi × 0,25 + nhiễu`, trong đó tuổi tối đa 7 ngày; từ vừa đúng hôm nay bị trừ 0,7; từ trong `flag` được cộng 1.
- **Trạng thái từ:** `new` (chưa kiểm tra) · `mastered` (≥ 3 lần và ≥ 85% đúng) · `weak` (< 60% đúng) · `learning` (còn lại).
- **Đáp án gây nhiễu:** lấy từ cùng lĩnh vực, loại trùng nghĩa.
- **Tìm từ mới:** tách từ, đưa về dạng gốc đơn giản (`lemmas`: -s, -es, -ies, -ed, -ing, -ly), đối chiếu ngân hàng từ, `COMMON_WORDS` và `known`; cụm từ nhiều chữ được dò trực tiếp trong văn bản.

### 5.4 Quyền của Claude Artifacts (khai báo khi publish)

```json
{ "db": {}, "mcp": { "servers": [ { "server": "host:claude_browser", "tools": ["navigate", "get_page_text"] } ] }, "sample": {}, "user": {} }
```
Dùng cho: lưu tiến trình (`db`, `user`), đọc link (`mcp`), điền nghĩa tự động (`sample`). Khi đưa lên GitHub, phần này không còn tác dụng và có thể bỏ qua.

### 5.5 Phong cách giao diện

Nền trắng, thẻ màu xanh nhạt, thẻ tiêu đề nền navy; bốn màu lĩnh vực (cam, xanh ngọc, xanh dương, hồng); lưới 2 cột thẳng hàng, chuyển 1 cột dưới 720 px; ưu tiên số liệu và biểu đồ hơn chữ; bố cục từ tổng quan đến chi tiết; biểu đồ SVG tự vẽ, không dùng thư viện.

## 6. Tiến trình dự án

### Đã hoàn thành
- [x] Khung ứng dụng một cột với tab: Today, Progress, My words, Find new words
- [x] 5 dạng bài tập, bài học 10 từ, bài học hằng ngày có thể tiếp tục giữa chừng
- [x] Ngân hàng 515 từ trong 4 lĩnh vực, có nghĩa tiếng Việt và câu ví dụ
- [x] Bộ từ chuyên ngành công việc (`career-words.js`, 137 mục; 87 mục sản xuất)
- [x] Chấm điểm, trạng thái từ, ưu tiên ôn từ yếu, streak, lịch 7 ngày
- [x] Trang Progress theo ngày/tuần/tháng với biểu đồ SVG và bảng chi tiết
- [x] Trang My words: tìm kiếm, lọc, sắp xếp
- [x] Find new words: phân tích văn bản, thêm từ riêng, đánh dấu đã biết, hàng đợi ưu tiên
- [x] Đọc nội dung từ link (trong ứng dụng Claude Desktop) và tự điền nghĩa bằng Claude
- [x] Đồng bộ tiến trình lên tài khoản, hợp nhất theo thời điểm cập nhật; có dự phòng `localStorage`
- [x] Hỗ trợ điện thoại, vùng an toàn (safe area), giảm chuyển động theo cài đặt hệ thống

### Việc có thể làm tiếp
- [ ] Xuất/nhập tiến trình ra file JSON để chuyển thiết bị khi chạy ngoài Claude
- [ ] Phát âm (Web Speech API) và phiên âm IPA
- [ ] Lặp lại ngắt quãng đúng nghĩa (spaced repetition: khoảng cách ôn tăng dần theo kết quả)
- [ ] Mở rộng `career-words.js` cho tài chính, công nghệ, đời sống (hiện chỉ 19 / 15 / 16 mục)
- [ ] Kiểm thử tự động cho `lemmas`, `status`, `pickWords`
- [ ] Tách `index.html` thành `style.css` và `app.js` để dễ bảo trì khi đưa lên GitHub

### Hạn chế đã biết
- `career-words.js` được sinh từ `career-os/knowledge.js` bằng script `sync_career_words.py` (ghi ở dòng đầu file, dữ liệu gốc). Hai file này **không nằm trong gói này**; nếu cần cập nhật bằng script, hãy thêm chúng vào repository. Nếu không, sửa trực tiếp `career-words.js` là đủ để ứng dụng chạy.
- Tiến trình học cá nhân (số từ đã học, lịch sử bài học) nằm trong trình duyệt hoặc tài khoản Claude của bạn, **không** nằm trong mã nguồn nên không có trong tài liệu này.
- Việc tách từ gốc (`lemmas`) là quy tắc đơn giản, có thể bỏ sót từ bất quy tắc.
- Giá trị `COMMON_WORDS` là danh sách tự tổng hợp, có từ lặp lại; không ảnh hưởng đến kết quả.

---

## Tách file từ tài liệu này

Lưu tài liệu này thành `README.md`, rồi chạy script Python dưới đây trong cùng thư mục. Script đọc ba khối mã ở phần [Mã nguồn](#mã-nguồn) (mỗi khối nằm giữa dòng `~~~~` mở và đóng, dòng mở có tên file) và ghi ra thư mục `word-gym/`.

```python
import re, pathlib
text = pathlib.Path("README.md").read_text(encoding="utf-8")
out = pathlib.Path("word-gym"); out.mkdir(exist_ok=True)
for m in re.finditer(r"^### `([\w.\-]+)`\n\n~~~~\w*\n(.*?)\n~~~~$", text, re.S | re.M):
    (out / m.group(1)).write_text(m.group(2) + "\n", encoding="utf-8")
    print("đã ghi", m.group(1))
```

---

## Mã nguồn

### `index.html`

~~~~html
<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>
<title>Word Gym</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: one column app shell, pill tabs, navy hero + 2x2 KPI tiles, tinted cards on a strict 2-column grid. Light only. */
:root{
  color-scheme:light;
  --bg:#FFFFFF; --card:#E8EEF8; --line:#D5DDEB; --hover:#DCE4F2; --ink:#0F172A; --mut:#5B5B6B;
  --blue:#2563EB; --teal:#0D9488; --amber:#CC6D02; --pink:#DB2777; --violet:#7C3AED;
  --good:#16A34A; --bad:#DC2626; --goodink:#15803D; --goodbg:#E7F6EC; --badink:#B91C1C; --badbg:#FDECEC; --warnink:#B45309; --warnbg:#FFF4E0;
  --sans:Silka,ui-sans-serif,system-ui,"Segoe UI",Roboto,sans-serif;
  --mono:"GT Pressura Mono",ui-monospace,"Cascadia Mono",Consolas,monospace;
}
[hidden]{display:none!important}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.45}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.wrap{max-width:1040px;margin:0 auto;padding-block:14px 28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:14px}
.top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between}
.brand{display:flex;align-items:center;gap:9px;font-weight:800;font-size:19px;letter-spacing:-.01em}
.logo{display:grid;grid-template-columns:1fr 1fr;gap:2px;width:22px;height:22px}
.logo i{border-radius:3px}
.tabs{display:flex;flex-wrap:wrap;gap:6px}
.tab{border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 14px;font-weight:600;text-decoration:none;color:var(--ink)}
.tab.on{background:var(--blue);border-color:var(--blue);color:#fff}
.lab{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid2>*{min-width:0}
.span2{grid-column:1/-1}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0}
.card h2{margin:0;font-size:15px;display:flex;align-items:center;gap:8px}
.key{width:10px;height:10px;border-radius:2px;flex:none}
.note{color:var(--mut);font-size:12.5px;margin-top:-4px}
.hero{background:radial-gradient(420px 220px at 100% 0%,rgba(37,99,235,.55),transparent 70%),#0F172A;color:#fff;border-radius:12px;padding:18px 20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.hero .lab{color:#A9B4CC}
.hero h1{margin:0;font-size:26px;line-height:1.15;letter-spacing:-.01em;text-wrap:balance}
.hero .sub{color:#C9D2E6}
.herorow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.chip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:600;white-space:nowrap}
.week{display:flex;gap:6px;align-items:flex-end}
.week span{display:flex;flex-direction:column;align-items:center;gap:4px;font-family:var(--mono);font-size:10px;color:#A9B4CC}
.week i{width:22px;height:8px;border-radius:4px;background:#2A3550}
.week i.on{background:#2DD4BF}
.btn{border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 14px;font-weight:600}
.btn:hover{background:var(--hover)}
.btn.pri{background:var(--blue);border-color:var(--blue);color:#fff}
.btn.pri:hover{background:#1D4ED8}
.btn.big{padding:11px 20px;font-size:15px}
.btn:disabled{opacity:.5;cursor:not-allowed}
.btn.ghost{background:transparent;border-color:#3A4868;color:#fff}
.btn.ghost:hover{background:#1E293B}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.kpis.k4{grid-template-columns:repeat(4,1fr)}
@media (max-width:900px){.kpis.k4{grid-template-columns:1fr 1fr}}
.kpi{border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}
.kpi b{font-family:var(--mono);font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums}
.kpi small{font-size:12px;color:var(--mut)}
.seg{display:inline-flex;flex-wrap:wrap;gap:4px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:3px}
.seg button{border:0;background:transparent;border-radius:7px;padding:5px 11px;font-weight:600}
.seg button.on{background:var(--blue);color:#fff}
select,input[type=text],input[type=url],input[type=search],textarea{background:#fff;border:1px solid var(--line);border-radius:8px;padding:7px 10px;min-width:0}
textarea{width:100%;min-height:150px;resize:vertical}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.grow{flex:1 1 180px;min-width:0}
.bar{height:8px;border-radius:4px;background:#fff;border:1px solid var(--line);overflow:hidden}
.bar i{display:block;height:100%;border-radius:4px}
.dom{display:grid;grid-template-columns:104px 1fr 88px;gap:10px;align-items:center}
.dom .num{text-align:right;font-size:12.5px}
.list{display:flex;flex-direction:column;gap:4px}
.li{display:flex;gap:10px;align-items:baseline;justify-content:space-between;background:#fff;border:1px solid var(--line);border-radius:8px;padding:5px 10px}
.li>span:first-child{min-width:0;overflow-wrap:anywhere}
.li em{font-style:normal;color:var(--mut)}
.pill{border-radius:999px;padding:1px 8px;font-size:12px;font-weight:700;font-family:var(--mono);white-space:nowrap}
.p-good{background:var(--goodbg);color:var(--goodink)} .p-bad{background:var(--badbg);color:var(--badink)} .p-warn{background:var(--warnbg);color:var(--warnink)} .p-new{background:#F1EBFF;color:#6D28D9}
.empty{color:var(--mut);padding:10px 0}
/* lesson */
.lhead{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between}
.prog{height:10px;border-radius:5px;background:var(--card);border:1px solid var(--line);overflow:hidden}
.prog i{display:block;height:100%;background:var(--blue);border-radius:5px;transition:width .3s}
.stage{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px;display:flex;flex-direction:column;gap:14px}
.prompt{font-size:28px;font-weight:800;line-height:1.2;letter-spacing:-.01em;overflow-wrap:anywhere}
.prompt.sent{font-size:20px;font-weight:600}
.gap{display:inline-block;min-width:90px;border-bottom:3px solid var(--blue);margin:0 4px}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.opt{text-align:left;background:#fff;border:2px solid var(--line);border-radius:10px;padding:11px 14px;font-weight:600;min-width:0;overflow-wrap:anywhere}
.opt:hover:not(:disabled){border-color:var(--blue)}
.opt.ok{background:var(--goodbg);border-color:var(--good);color:var(--goodink);animation:pop .25s}
.opt.no{background:var(--badbg);border-color:var(--bad);color:var(--badink)}
.opt:disabled{cursor:default}
@keyframes pop{50%{transform:scale(1.03)}}
@media (prefers-reduced-motion:reduce){.opt.ok{animation:none}.prog i{transition:none}}
.fb{border-radius:10px;padding:10px 14px}
.fb.ok{background:var(--goodbg);color:var(--goodink)} .fb.no{background:var(--badbg);color:var(--badink)}
.fb i{color:var(--ink);font-style:normal;display:block;margin-top:2px}
.mrow{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px;align-items:center;text-align:left;background:#fff;border:2px solid var(--line);border-radius:10px;padding:9px 12px;width:100%}
.mrow.act{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.15)}
.mrow b{font-size:16px;overflow-wrap:anywhere}
.mrow .slot{color:var(--mut);overflow-wrap:anywhere}
.mrow .slot.f{color:var(--ink);font-weight:600}
.mrow.ok{background:var(--goodbg);border-color:var(--good)} .mrow.no{background:var(--badbg);border-color:var(--bad)}
.pool{display:flex;flex-wrap:wrap;gap:8px}
.pool button{background:#fff;border:2px solid var(--violet);color:#5B21B6;border-radius:999px;padding:7px 14px;font-weight:600;text-align:left}
.pool button:hover{background:#F1EBFF}
.score{font-family:var(--mono);font-size:46px;font-weight:700;line-height:1}
/* tables & charts */
.tbox{max-height:24rem;overflow:auto;border:1px solid var(--line);border-radius:8px;background:#fff}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{padding:4px 8px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}
td.wrapc{white-space:normal;min-width:150px}
th{position:sticky;top:0;background:var(--card);font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
th button{all:unset;cursor:pointer;font:inherit;letter-spacing:inherit}
th button:focus-visible{outline:2px solid var(--blue)}
tbody tr:hover{background:var(--hover)}
td.r,th.r{text-align:right}
svg.ch{width:100%;height:auto;display:block}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--mut)}
.legend span{display:inline-flex;align-items:center;gap:5px}
.foot{color:var(--mut);font-size:12px;display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:space-between}
.msg{border-radius:8px;padding:8px 12px;background:#fff;border:1px solid var(--line)}
.msg.err{background:var(--badbg);color:var(--badink);border-color:transparent}
.frow{display:grid;grid-template-columns:auto minmax(90px,1fr) minmax(120px,2fr) auto;gap:8px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:8px;padding:5px 10px}
.frow input[type=text]{width:100%}
@media (max-width:720px){
  .grid2{grid-template-columns:1fr}
  .opts{grid-template-columns:1fr}
  .prompt{font-size:24px}
  .frow{grid-template-columns:auto 1fr}
  .frow input[type=text],.frow select{grid-column:1/-1}
  .dom{grid-template-columns:92px 1fr 78px}
}
</style>

<div class="wrap">
  <header class="top">
    <div class="brand"><span class="logo"><i style="background:#2563EB"></i><i style="background:#0D9488"></i><i style="background:#CC6D02"></i><i style="background:#DB2777"></i></span>Word Gym</div>
    <nav class="tabs" id="tabs" aria-label="Sections"></nav>
  </header>
  <main id="view"></main>
  <footer class="foot"><span id="sync">Progress saved on this device</span><span id="bankinfo"></span></footer>
</div>

<script src="words.js" charset="utf-8"></script>
<script src="career-words.js" charset="utf-8"></script>
<script>
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dstr=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pdate=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]||1)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const dayNum=s=>Math.round(pdate(s).getTime()/864e5);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pct=(c,t)=>t?Math.round(c/t*100):0;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const DOMS={
  manufacturing:{n:'Manufacturing',c:'#CC6D02',t:'#FFF4E0',ink:'#B45309'},
  finance:{n:'Finance',c:'#0D9488',t:'#E6F7F5',ink:'#0F766E'},
  technology:{n:'Technology',c:'#2563EB',t:'#EAF1FF',ink:'#1D4ED8'},
  everyday:{n:'Everyday',c:'#DB2777',t:'#FDEBF3',ink:'#BE185D'}
};
const DKEYS=Object.keys(DOMS);
const TYPES={match:'Match the meanings',mcq:'Pick the meaning',rev:'Pick the word',cloze:'Fill the gap',spell:'Type the word'};
const TKEYS=Object.keys(TYPES);
const LESSON_SIZE=10;

/* ---------- word bank ---------- */
const BANK={};
(function(){
  const src=window.WORD_BANK||{},cw=window.CAREER_WORDS||{};
  for(const d of DKEYS)((src[d]||'')+'\n'+(cw[d]||'')).trim().split('\n').forEach(line=>{
    const p=line.split('|');if(p.length<2)return;
    const k=p[0].trim().toLowerCase();
    if(k&&!BANK[k])BANK[k]={w:k,vi:p[1].trim(),ex:(p[2]||'').trim(),d};
  });
})();
const COMMON=new Set((window.COMMON_WORDS||'').split(/\s+/));

/* ---------- state ---------- */
const LS='wordgym.v1';
function fresh(){return{v:1,upd:0,words:{},custom:{},known:{},flag:{},sessions:[],daily:null,set:{dom:'auto',ty:'auto'}}}
function normalize(s){const f=fresh();s=s&&typeof s==='object'?s:{};for(const k in f)if(s[k]==null||typeof s[k]!==typeof f[k])s[k]=f[k];if(!Array.isArray(s.sessions))s.sessions=[];if(!s.set.dom)s.set.dom='auto';if(!s.set.ty)s.set.ty='auto';return s}
let S=fresh();
try{const r=localStorage.getItem(LS);if(r)S=normalize(JSON.parse(r))}catch(e){}
function addCustom(){for(const k in S.custom){const c=S.custom[k];if(!BANK[k]||BANK[k].custom)BANK[k]={w:k,vi:c.vi,ex:c.ex||'',d:DOMS[c.d]?c.d:'everyday',custom:true}}}
addCustom();

let ref=null,chain=Promise.resolve(),pushT=null;
function setSync(t){const el=$('#sync');if(el)el.textContent=t}
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function save(){S.upd=Date.now();saveLocal();if(ref){clearTimeout(pushT);pushT=setTimeout(push,700)}}
function push(){
  if(!ref)return;
  if(S.sessions.length>4000)S.sessions=S.sessions.slice(-4000);
  const body=JSON.parse(JSON.stringify(S));
  setSync('Saving…');
  chain=chain.then(()=>ref.set(body)).then(()=>setSync('Progress saved to your Claude account'),()=>setSync('Could not save online. Progress is kept on this device.'));
}
async function pull(first){
  if(!ref)return;
  try{
    const snap=await Promise.race([ref.get(),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),10000))]);
    if(snap.exists){
      const d=snap.data()||{};
      if((d.upd||0)>(S.upd||0)){S=normalize(JSON.parse(JSON.stringify(d)));saveLocal();addCustom();if(!L||L.done)render()}
      else if((d.upd||0)<(S.upd||0))push();
    }else if(first&&(S.sessions.length||Object.keys(S.custom).length))push();
    setSync('Progress saved to your Claude account');
  }catch(e){setSync('Online save is unreachable right now. Progress is kept on this device.')}
}
async function initCloud(){
  if(!window.claude||!window.claude.use)return;
  try{
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user)return;
    const uid=await user.id();
    if(!uid)return;
    ref=db.doc('data/users/'+uid+'/main');
    await pull(true);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull(false)});
  }catch(e){}
}

/* ---------- stats helpers ---------- */
const st=k=>S.words[k]||{t:0,c:0};
function status(k){const s=st(k);if(!s.t)return'new';const a=s.c/s.t;if(s.t>=3&&a>=.85)return'mastered';if(a<.6)return'weak';return'learning'}
const STAT={new:['New','p-new'],learning:['Learning','p-warn'],weak:['Weak','p-bad'],mastered:['Mastered','p-good']};
function domStats(d){let total=0,learned=0,t=0,c=0,mast=0;for(const k in BANK){const b=BANK[k];if(b.d!==d)continue;total++;const s=st(k);if(s.t){learned++;t+=s.t;c+=s.c;if(status(k)==='mastered')mast++}}return{total,learned,t,c,mast}}
function totals(){let total=0,learned=0,t=0,c=0,mast=0;for(const d of DKEYS){const x=domStats(d);total+=x.total;learned+=x.learned;t+=x.t;c+=x.c;mast+=x.mast}return{total,learned,t,c,mast}}
function streak(){const days=new Set(S.sessions.map(s=>s.d));let d=new Date(),n=0;if(!days.has(dstr(d)))d=addDays(d,-1);while(days.has(dstr(d))){n++;d=addDays(d,-1)}return n}
const todaySessions=()=>{const t=dstr();return S.sessions.filter(s=>s.d===t)};

/* ---------- lesson building ---------- */
function autoDom(){
  const off=dayNum(dstr())%DKEYS.length;let best=null,bs=9;
  for(let i=0;i<DKEYS.length;i++){const d=DKEYS[(i+off)%DKEYS.length],x=domStats(d);const sc=(x.total?x.learned/x.total:0)*.6+(x.t?x.c/x.t:0)*.4;if(sc<bs-1e-9){bs=sc;best=d}}
  return best;
}
function autoType(daily){const n=dayNum(dstr());return TKEYS[(n+(daily?0:todaySessions().length))%TKEYS.length]}
function pickWords(dom,n){
  const today=dstr();
  const sc=Object.values(BANK).filter(b=>b.d===dom).map(b=>{
    const s=st(b.w);let p;
    if(!s.t)p=.62+Math.random()*.2;
    else{const acc=s.c/s.t,age=Math.min(Math.max(dayNum(today)-dayNum(s.l||today),0),7)/7;p=(1-acc)*1.1+.9/(s.t+1)+age*.25+Math.random()*.1;if(s.l===today&&s.lr)p-=.7}
    if(S.flag[b.w])p+=1;
    return[p,b.w];
  }).sort((a,b)=>b[0]-a[0]);
  return shuffle(sc.slice(0,n).map(x=>x[1]));
}
function distract(keys,n){
  const d=BANK[keys[0]].d,vis=new Set(keys.map(k=>BANK[k].vi)),out=[];
  for(const b of shuffle(Object.values(BANK).filter(x=>x.d===d))){if(out.length>=n)break;if(keys.includes(b.w)||vis.has(b.vi))continue;vis.add(b.vi);out.push(b.w)}
  return out;
}

let L=null;
function startLesson(daily){
  const today=dstr();let dom,ty,words;
  if(daily&&S.daily&&S.daily.d===today&&!S.daily.done&&(S.daily.w||[]).filter(k=>BANK[k]).length>=4){dom=S.daily.dom;ty=S.daily.ty;words=S.daily.w.filter(k=>BANK[k])}
  else{
    dom=S.set.dom==='auto'?autoDom():S.set.dom;
    ty=S.set.ty==='auto'?autoType(daily):S.set.ty;
    words=pickWords(dom,LESSON_SIZE);
    if(daily){S.daily={d:today,dom,ty,w:words,done:false};save()}
  }
  L={dom,ty,daily,words,i:0,round:0,res:{},done:false};
  if(ty==='match')buildM();else buildQ();
  V='lesson';render();window.scrollTo(0,0);
}
function buildQ(){
  const k=L.words[L.i],b=BANK[k];let ty=L.ty;
  if(ty==='cloze'&&!b.ex.includes('~'))ty='rev';
  L.q={k,ty,opts:ty==='spell'?[]:shuffle([k].concat(distract([k],3))),picked:null,typed:'',done:false};
}
function buildM(){
  const ws=L.words.slice(L.round*5,L.round*5+5);
  L.m={ws,opts:shuffle(ws.concat(distract(ws,3))),as:{},act:ws[0],done:false};
}
function finish(){
  const today=dstr();let c=0;
  L.words.forEach(k=>{
    const ok=!!L.res[k];if(ok)c++;
    const s=S.words[k]||(S.words[k]={t:0,c:0,f:today});
    s.t++;if(ok)s.c++;s.l=today;s.lr=ok?1:0;
    if(ok)delete S.flag[k];
  });
  S.sessions.push({ts:Date.now(),d:today,dom:L.dom,ty:L.ty,n:L.words.length,c,dy:L.daily?1:0});
  if(L.daily&&S.daily&&S.daily.d===today){S.daily.done=true;S.daily.c=c;S.daily.n=L.words.length}
  L.done=true;L.c=c;save();
}
const norm=s=>String(s).toLowerCase().replace(/[-\s]+/g,' ').trim();
function exFull(b){if(!b.ex)return'';let w=esc(b.w);const e=esc(b.ex);if(e.startsWith('~'))w=w[0].toUpperCase()+w.slice(1);return e.replace('~','<b>'+w+'</b>')}

/* ---------- views ---------- */
let V='today';
const TABS=[['today','Today'],['progress','Progress'],['words','My words'],['finder','Find new words']];
function chip(d){const x=DOMS[d];return'<span class="chip" style="background:'+x.t+';color:'+x.ink+'"><i class="key" style="background:'+x.c+'"></i>'+x.n+'</span>'}
function render(){
  $('#tabs').innerHTML=TABS.map(t=>'<a class="tab'+((V===t[0]||(V==='lesson'&&t[0]==='today'))?' on':'')+'" href="#'+t[0]+'">'+t[1]+'</a>').join('');
  const n=Object.keys(BANK).length;$('#bankinfo').textContent=n+' words in the bank';
  $('#view').innerHTML=V==='lesson'?vLesson():V==='progress'?vProgress():V==='words'?vWords():V==='finder'?vFinder():vToday();
  if(V==='lesson'&&L&&!L.done){const nb=$('#nextbtn'),si=$('#spell-in');if(nb)nb.focus();else if(si)si.focus()}
  if(V==='words')drawWords();
}

function vToday(){
  const now=new Date(),today=dstr(),dly=S.daily&&S.daily.d===today?S.daily:null,T=totals(),sk=streak();
  const days=new Set(S.sessions.map(s=>s.d));
  let wk='';for(let i=6;i>=0;i--){const d=addDays(now,-i);wk+='<span><i class="'+(days.has(dstr(d))?'on':'')+'"></i>'+WD[d.getDay()][0]+'</span>'}
  let h1,sub,cta;
  if(dly&&dly.done){h1='Today\'s lesson is done: '+dly.c+'/'+dly.n;sub='Come back tomorrow for a new one, or keep going with an extra lesson.';cta='<button class="btn pri big" data-act="extra">New lesson</button>'}
  else if(dly){h1='Your lesson for today is waiting';sub=dly.w.length+' words · '+TYPES[dly.ty];cta='<button class="btn pri big" data-act="daily">Continue today\'s lesson</button>'}
  else{h1='Ready for today\'s 10 words?';sub='New words first, plus the ones you miss most.';cta='<button class="btn pri big" data-act="daily">Start today\'s lesson</button>'}
  const extraN=todaySessions().length-(dly&&dly.done?1:0);
  const kp=[['Words learned',T.learned,'of '+T.total,'#EAF1FF','#1D4ED8'],['Accuracy',T.t?pct(T.c,T.t)+'%':'–',T.t+' answers','#E6F7F5','#0F766E'],['Mastered',T.mast,'3+ tests, 85%+ right','#FFF4E0','#B45309'],['Lessons',S.sessions.length,sk+' day streak','#FDEBF3','#BE185D']];
  const weak=Object.keys(S.words).filter(k=>BANK[k]&&st(k).t&&st(k).c<st(k).t).sort((a,b)=>(st(a).c/st(a).t)-(st(b).c/st(b).t)||st(b).t-st(a).t).slice(0,8);
  return'<div class="grid2">'+
  '<section class="hero"><span class="lab">'+WD[now.getDay()]+' '+now.getDate()+' '+MON[now.getMonth()]+'</span><h1>'+esc(h1)+'</h1><div class="sub">'+esc(sub)+'</div>'+
    '<div class="herorow">'+(dly?chip(dly.dom):'')+(extraN>0?'<span class="chip" style="background:#1E293B;color:#C9D2E6">+'+extraN+' extra today</span>':'')+'</div>'+
    '<div class="herorow">'+cta+(dly&&!dly.done?'':'')+'</div>'+
    '<div class="herorow" style="justify-content:space-between;margin-top:auto"><div class="week">'+wk+'</div><div><b class="num" style="font-size:32px">'+sk+'</b> <span class="sub">day streak</span></div></div></section>'+
  '<div class="kpis">'+kp.map(k=>'<div class="kpi" style="background:'+k[3]+'"><span class="lab">'+k[0]+'</span><b style="color:'+k[4]+'">'+k[1]+'</b><small>'+k[2]+'</small></div>').join('')+'</div>'+
  '<section class="card span2"><h2><i class="key" style="background:var(--violet)"></i>Lesson setup</h2>'+
    '<div class="row"><span class="lab" style="width:70px">Domain</span><div class="seg" role="group" aria-label="Domain">'+[['auto','Auto']].concat(DKEYS.map(d=>[d,DOMS[d].n])).map(o=>'<button data-act="setdom" data-v="'+o[0]+'" class="'+(S.set.dom===o[0]?'on':'')+'">'+o[1]+'</button>').join('')+'</div></div>'+
    '<div class="row"><label class="lab" style="width:70px" for="set-ty">Exercise</label><select id="set-ty" data-ch="setty"><option value="auto">Auto, changes every day</option>'+TKEYS.map(t=>'<option value="'+t+'"'+(S.set.ty===t?' selected':'')+'>'+TYPES[t]+'</option>').join('')+'</select></div>'+
    '<div class="note" style="margin-top:0">Auto picks the domain you know least and rotates the exercise type daily.</div></section>'+
  '<section class="card"><h2><i class="key" style="background:var(--blue)"></i>Domains</h2><div class="note">Words practised and accuracy</div>'+
    DKEYS.map(d=>{const x=domStats(d);return'<div class="dom"><span>'+DOMS[d].n+'</span><div class="bar"><i style="width:'+pct(x.learned,x.total)+'%;background:'+DOMS[d].c+'"></i></div><span class="num">'+x.learned+'/'+x.total+(x.t?' · '+pct(x.c,x.t)+'%':'')+'</span></div>'}).join('')+'</section>'+
  '<section class="card"><h2><i class="key" style="background:var(--pink)"></i>Words to review</h2><div class="note">Your lowest accuracy so far</div>'+
    (weak.length?'<div class="list">'+weak.map(k=>'<div class="li"><span><b>'+esc(k)+'</b> <em>'+esc(BANK[k].vi)+'</em></span><span class="pill p-bad">'+pct(st(k).c,st(k).t)+'%</span></div>').join('')+'</div>':'<div class="empty">Nothing to review yet. Missed words show up here after a lesson.</div>')+'</section>'+
  '</div>';
}

function vLesson(){
  if(!L)return vToday();
  if(L.done)return vResult();
  const n=L.words.length,doneN=L.ty==='match'?Math.min(L.round*5,n):L.i;
  return'<div style="display:flex;flex-direction:column;gap:12px">'+
  '<div class="lhead"><div class="row">'+chip(L.dom)+'<b>'+TYPES[L.ty]+'</b></div><div class="row"><span class="num">'+doneN+'/'+n+'</span><button class="btn" data-act="quit">Quit</button></div></div>'+
  '<div class="prog"><i style="width:'+pct(doneN,n)+'%"></i></div>'+
  (L.ty==='match'?vMatch():vQ())+'</div>';
}
function vMatch(){
  const m=L.m,used=new Set(Object.values(m.as));
  const rows=m.ws.map(k=>{
    const a=m.as[k];let cls='mrow',slot;
    if(m.done){const ok=a===k;cls+=ok?' ok':' no';slot='<span class="slot f">'+esc(BANK[k].vi)+(ok?'':' <span style="font-weight:400">(you chose: '+esc(BANK[a].vi)+')</span>')+'</span>'}
    else{if(m.act===k)cls+=' act';slot=a?'<span class="slot f">'+esc(BANK[a].vi)+'</span>':'<span class="slot">'+(m.act===k?'Choose a meaning below':'Tap to select')+'</span>'}
    return'<button class="'+cls+'" data-act="mrow" data-k="'+esc(k)+'"'+(m.done?' disabled':'')+'><b>'+esc(k)+'</b>'+slot+'</button>';
  }).join('');
  const pool=m.done?'':'<div class="lab">Meanings ('+m.opts.length+' for '+m.ws.length+' words)</div><div class="pool">'+m.opts.filter(o=>!used.has(o)).map(o=>'<button data-act="mopt" data-k="'+esc(o)+'">'+esc(BANK[o].vi)+'</button>').join('')+'</div>';
  const full=m.ws.every(k=>m.as[k]);
  return'<div class="stage"><span class="lab">Match each word with its Vietnamese meaning</span><div class="list" style="gap:8px">'+rows+'</div>'+pool+
  '<div class="row">'+(m.done?'<button class="btn pri big" id="nextbtn" data-act="mnext">'+((L.round+1)*5>=L.words.length?'See results':'Next words')+'</button>':'<button class="btn pri big" data-act="mcheck"'+(full?'':' disabled')+'>Check answers</button>')+'</div></div>';
}
function vQ(){
  const q=L.q,b=BANK[q.k];let lab,prompt,body;
  if(q.ty==='mcq'){lab='What does this word mean?';prompt='<div class="prompt">'+esc(b.w)+'</div>'}
  else if(q.ty==='rev'){lab='Which English word means this?';prompt='<div class="prompt">'+esc(b.vi)+'</div>'}
  else if(q.ty==='cloze'){lab='Complete the sentence';prompt='<div class="prompt sent">'+esc(b.ex).replace('~','<span class="gap">&nbsp;</span>')+'</div>'}
  else{lab='Type the English word';prompt='<div class="prompt">'+esc(b.vi)+'</div><div class="num" style="letter-spacing:.2em;color:var(--mut)">'+esc(b.w.split('').map((ch,i)=>i===0?ch.toUpperCase():/[a-z]/.test(ch)?'_':ch).join(''))+'</div>'}
  if(q.ty==='spell'){
    body='<form class="row" data-form="spell"><input class="grow" type="text" id="spell-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" value="'+esc(q.typed)+'"'+(q.done?' disabled':'')+'>'+(q.done?'':'<button class="btn pri" type="submit">Check</button>')+'</form>';
  }else{
    body='<div class="opts">'+q.opts.map(o=>{let c='opt';if(q.done){if(o===q.k)c+=' ok';else if(o===q.picked)c+=' no'}return'<button class="'+c+'" data-act="ans" data-k="'+esc(o)+'"'+(q.done?' disabled':'')+'>'+esc(q.ty==='mcq'?BANK[o].vi:o)+'</button>'}).join('')+'</div>';
  }
  let fb='';
  if(q.done){const ok=L.res[q.k];fb='<div class="fb '+(ok?'ok':'no')+'"><b>'+(ok?'Correct. ':'Not quite. ')+esc(b.w)+'</b> = '+esc(b.vi)+(b.ex?'<i>'+exFull(b)+'</i>':'')+'</div><div class="row"><button class="btn pri big" id="nextbtn" data-act="next">'+(L.i+1>=L.words.length?'See results':'Next')+'</button></div>'}
  return'<div class="stage"><span class="lab">'+lab+'</span>'+prompt+body+fb+'</div>';
}
function vResult(){
  const n=L.words.length,sc=pct(L.c,n);
  const msg=sc>=90?'Excellent work':sc>=70?'Good progress':sc>=50?'Keep practising':'These words will come back soon';
  return'<div class="grid2"><section class="hero"><span class="lab">'+DOMS[L.dom].n+' · '+TYPES[L.ty]+'</span><div class="score">'+sc+'<span style="font-size:20px"> / 100</span></div><h1>'+msg+'</h1><div class="sub">'+L.c+' of '+n+' correct. Missed words get priority in your next lessons.</div>'+
  '<div class="herorow"><button class="btn pri big" data-act="extra">New lesson</button><button class="btn ghost big" data-act="home">Back to Today</button></div></section>'+
  '<section class="card"><h2><i class="key" style="background:var(--teal)"></i>This lesson</h2><div class="list">'+L.words.map(k=>'<div class="li"><span><b>'+esc(k)+'</b> <em>'+esc(BANK[k].vi)+'</em></span><span class="pill '+(L.res[k]?'p-good">Right':'p-bad">Wrong')+'</span></div>').join('')+'</div></section></div>';
}

/* ---------- progress ---------- */
let PR='day';
function monday(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function bkey(ds,mode){return mode==='day'?ds:mode==='week'?dstr(monday(pdate(ds))):ds.slice(0,7)}
function buckets(mode){
  const out=[],now=new Date();now.setHours(0,0,0,0);
  if(mode==='day')for(let i=13;i>=0;i--){const d=addDays(now,-i);out.push({key:dstr(d),label:d.getDate()+'/'+(d.getMonth()+1)})}
  else if(mode==='week'){const m=monday(now);for(let i=11;i>=0;i--){const d=addDays(m,-7*i);out.push({key:dstr(d),label:d.getDate()+'/'+(d.getMonth()+1)})}}
  else for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);out.push({key:dstr(d).slice(0,7),label:MON[d.getMonth()]})}
  const ix={};out.forEach(b=>{b.ok=0;b.bad=0;b.nw=0;b.ls=0;ix[b.key]=b});
  S.sessions.forEach(s=>{const b=ix[bkey(s.d,mode)];if(b){b.ok+=s.c;b.bad+=s.n-s.c;b.ls++}});
  for(const k in S.words){const f=S.words[k].f;if(f){const b=ix[bkey(f,mode)];if(b)b.nw++}}
  return out;
}
function niceMax(m){m=Math.max(m,2);const p=Math.pow(10,Math.floor(Math.log10(m)));for(const k of[1,2,4,5,10])if(k*p>=m)return k*p;return m}
function chart(bk,series,opt){
  opt=opt||{};const W=440,H=190,pl=30,pr=6,pt=10,pb=22,iw=W-pl-pr,ih=H-pt-pb,n=bk.length,bw=iw/n;
  const max=opt.max||niceMax(Math.max.apply(null,bk.map(b=>series.reduce((a,s)=>a+(b[s.k]||0),0))));
  const y=v=>pt+ih-(v/max)*ih;
  let g='';
  [0,max/2,max].forEach(v=>{g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#C5CFE2" stroke-width="1"'+(v?' stroke-dasharray="3 3"':'')+'/><text x="'+(pl-5)+'" y="'+(y(v)+3.5)+'" text-anchor="end" font-size="10" fill="#5B5B6B" font-family="ui-monospace,Consolas,monospace">'+v+(opt.unit||'')+'</text>'});
  const step=n>12?2:1;
  bk.forEach((b,i)=>{
    const cx=pl+bw*i+bw/2;
    if((n-1-i)%step===0)g+='<text x="'+cx+'" y="'+(H-7)+'" text-anchor="middle" font-size="10" fill="#5B5B6B" font-family="ui-monospace,Consolas,monospace"'+(i===n-1?' font-weight="700"':'')+'>'+b.label+'</text>';
    if(!opt.line){let base=0;series.forEach(s=>{const v=b[s.k]||0;if(!v)return;const y1=y(base+v),hh=y(base)-y1;g+='<rect x="'+(cx-bw*.36)+'" y="'+y1+'" width="'+(bw*.72)+'" height="'+hh+'" rx="2" fill="'+s.c+'"><title>'+b.label+': '+v+' '+s.n+'</title></rect>';base+=v})}
  });
  if(opt.line){const s=series[0];const pts=bk.map((b,i)=>b[s.k]==null?null:[pl+bw*i+bw/2,y(b[s.k]),b]).filter(Boolean);
    if(pts.length>1)g+='<polyline fill="none" stroke="'+s.c+'" stroke-width="2.5" stroke-linejoin="round" points="'+pts.map(p=>p[0]+','+p[1]).join(' ')+'"/>';
    pts.forEach((p,i)=>{g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===pts.length-1?5:3.5)+'" fill="'+s.c+'" stroke="#E8EEF8" stroke-width="1.5"><title>'+p[2].label+': '+p[2][s.k]+'%</title></circle>'});
    if(pts.length){const p=pts[pts.length-1];g+='<text x="'+Math.min(p[0],W-pr-14)+'" y="'+Math.max(p[1]-9,10)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#0F766E" font-family="ui-monospace,Consolas,monospace">'+p[2][s.k]+'%</text>'}}
  return'<svg class="ch" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opt.aria||'Chart')+'">'+g+'</svg>';
}
function vProgress(){
  const bk=buckets(PR);bk.forEach(b=>{const t=b.ok+b.bad;b.acc=t?pct(b.ok,t):null});
  const T=totals(),unit=PR==='day'?'Last 14 days':PR==='week'?'Last 12 weeks':'Last 12 months';
  const cur=bk[bk.length-1],has=S.sessions.length>0;
  const none='<div class="empty">No lessons yet. Finish today\'s lesson and your numbers appear here.</div>';
  const kp=[[PR==='day'?'New words today':PR==='week'?'New words this week':'New words this month',cur.nw,'first practised','#EAF1FF','#1D4ED8'],['Answers',cur.ok+cur.bad,cur.ls+' lessons','#E6F7F5','#0F766E'],['Right / wrong',cur.ok+' / '+cur.bad,cur.acc==null?'no answers yet':cur.acc+'% accuracy','#FFF4E0','#B45309'],['All time',T.learned+' words',(T.t?pct(T.c,T.t):0)+'% accuracy','#FDEBF3','#BE185D']];
  const recent=S.sessions.slice(-30).reverse();
  return'<div style="display:flex;flex-direction:column;gap:14px">'+
  '<div class="row" style="justify-content:space-between"><span class="lab">'+unit+'</span><div class="seg" role="group" aria-label="Period">'+[['day','Day'],['week','Week'],['month','Month']].map(o=>'<button data-act="range" data-v="'+o[0]+'" class="'+(PR===o[0]?'on':'')+'">'+o[1]+'</button>').join('')+'</div></div>'+
  '<div class="kpis k4">'+kp.map(k=>'<div class="kpi" style="background:'+k[3]+'"><span class="lab">'+k[0]+'</span><b style="color:'+k[4]+'">'+k[1]+'</b><small>'+k[2]+'</small></div>').join('')+'</div>'+
  '<span class="lab">Trend</span><div class="grid2">'+
  '<section class="card"><h2><i class="key" style="background:var(--blue)"></i>Right and wrong answers</h2>'+(has?'<div class="legend"><span><i class="key" style="background:#2563EB"></i>Right (bottom)</span><span><i class="key" style="background:#DC2626"></i>Wrong (top)</span></div>'+chart(bk,[{k:'ok',c:'#2563EB',n:'right'},{k:'bad',c:'#DC2626',n:'wrong'}],{aria:'Right and wrong answers per period'}):none)+'</section>'+
  '<section class="card"><h2><i class="key" style="background:var(--violet)"></i>New words learned</h2>'+(has?'<div class="legend"><span><i class="key" style="background:#7C3AED"></i>Words practised for the first time</span></div>'+chart(bk,[{k:'nw',c:'#7C3AED',n:'new words'}],{aria:'New words per period'}):none)+'</section>'+
  '<section class="card"><h2><i class="key" style="background:var(--teal)"></i>Accuracy</h2>'+(has?'<div class="legend"><span><i class="key" style="background:#0D9488"></i>Share of right answers</span></div>'+chart(bk,[{k:'acc',c:'#0D9488',n:'%'}],{line:true,max:100,unit:'%',aria:'Accuracy per period'}):none)+'</section>'+
  '<section class="card"><h2><i class="key" style="background:var(--amber)"></i>By domain</h2><div class="tbox"><table><thead><tr><th>Domain</th><th class="r">Learned</th><th class="r">Mastered</th><th class="r">Tests</th><th class="r">Right</th><th class="r">Wrong</th><th class="r">Accuracy</th></tr></thead><tbody>'+
    DKEYS.map(d=>{const x=domStats(d);return'<tr><td><i class="key" style="display:inline-block;background:'+DOMS[d].c+';margin-right:6px"></i>'+DOMS[d].n+'</td><td class="r num">'+x.learned+'/'+x.total+'</td><td class="r num">'+x.mast+'</td><td class="r num">'+x.t+'</td><td class="r num">'+x.c+'</td><td class="r num">'+(x.t-x.c)+'</td><td class="r num">'+(x.t?pct(x.c,x.t)+'%':'–')+'</td></tr>'}).join('')+'</tbody></table></div></section></div>'+
  '<span class="lab">Detail</span><section class="card"><h2><i class="key" style="background:var(--blue)"></i>Recent lessons</h2>'+(recent.length?'<div class="tbox"><table><thead><tr><th>Date</th><th>Domain</th><th>Exercise</th><th class="r">Right</th><th class="r">Wrong</th><th class="r">Score</th></tr></thead><tbody>'+
    recent.map(s=>{const p=pct(s.c,s.n);return'<tr><td class="num">'+esc(s.d)+(s.dy?' <span class="pill p-new">daily</span>':'')+'</td><td>'+esc((DOMS[s.dom]||{n:s.dom}).n)+'</td><td>'+esc(TYPES[s.ty]||s.ty)+'</td><td class="r num">'+s.c+'</td><td class="r num">'+(s.n-s.c)+'</td><td class="r"><span class="pill '+(p>=80?'p-good':p>=50?'p-warn':'p-bad')+'">'+p+'</span></td></tr>'}).join('')+'</tbody></table></div>':none)+'</section></div>';
}

/* ---------- my words ---------- */
const WT={q:'',dom:'all',st:'seen',sort:'t',dir:-1};
function vWords(){
  return'<section class="card"><h2><i class="key" style="background:var(--blue)"></i>My words</h2>'+
  '<div class="row"><input class="grow" type="search" id="w-q" data-ch="wq" placeholder="Search a word or meaning" aria-label="Search" value="'+esc(WT.q)+'">'+
  '<select id="w-dom" data-ch="wdom" aria-label="Domain"><option value="all">All domains</option>'+DKEYS.map(d=>'<option value="'+d+'"'+(WT.dom===d?' selected':'')+'>'+DOMS[d].n+'</option>').join('')+'</select>'+
  '<select id="w-st" data-ch="wst" aria-label="Status">'+[['seen','Practised'],['all','All words'],['weak','Weak'],['learning','Learning'],['mastered','Mastered'],['new','Not practised yet']].map(o=>'<option value="'+o[0]+'"'+(WT.st===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'+
  '<div id="wtable"></div></section>';
}
function drawWords(){
  const el=$('#wtable');if(!el)return;const q=WT.q.trim().toLowerCase();
  let rows=Object.values(BANK).filter(b=>{
    if(WT.dom!=='all'&&b.d!==WT.dom)return false;const s=status(b.w);
    if(WT.st==='seen'&&s==='new')return false;if(WT.st!=='seen'&&WT.st!=='all'&&s!==WT.st)return false;
    return!q||b.w.includes(q)||b.vi.toLowerCase().includes(q);
  }).map(b=>{const s=st(b.w);return{b,t:s.t,c:s.c,x:s.t-s.c,a:s.t?s.c/s.t:-1,l:s.l||'',w:b.w}});
  const k=WT.sort;rows.sort((p,r)=>(p[k]<r[k]?-1:p[k]>r[k]?1:0)*WT.dir||(p.w<r.w?-1:1));
  const th=(key,lab,r)=>'<th'+(r?' class="r"':'')+'><button data-act="wsort" data-v="'+key+'">'+lab+(WT.sort===key?(WT.dir>0?' ▲':' ▼'):'')+'</button></th>';
  if(!rows.length){el.innerHTML='<div class="empty">'+(WT.st==='seen'&&!q?'You have not practised any words yet. Finish a lesson, or switch the filter to All words.':'No words match.')+'</div>';return}
  el.innerHTML='<div class="note" style="margin:0 0 6px">'+rows.length+' words</div><div class="tbox"><table><thead><tr>'+th('w','Word')+'<th>Meaning</th><th>Domain</th>'+th('t','Tests',1)+th('c','Right',1)+th('x','Wrong',1)+th('a','Accuracy',1)+th('l','Last test')+'<th>Status</th></tr></thead><tbody>'+
  rows.map(r=>{const s=STAT[status(r.w)];return'<tr><td><b>'+esc(r.w)+'</b>'+(S.flag[r.w]?' <span class="pill p-new">queued</span>':'')+'</td><td class="wrapc">'+esc(r.b.vi)+'</td><td>'+DOMS[r.b.d].n+'</td><td class="r num">'+r.t+'</td><td class="r num">'+r.c+'</td><td class="r num">'+r.x+'</td><td class="r num">'+(r.t?Math.round(r.a*100)+'%':'–')+'</td><td class="num">'+(r.l||'–')+'</td><td><span class="pill '+s[1]+'">'+s[0]+'</span></td></tr>'}).join('')+'</tbody></table></div>';
}

/* ---------- find new words ---------- */
const F={text:'',url:'',res:null,msg:'',err:false,busy:''};
function lemmas(w){
  const o=[w],add=x=>{if(x.length>=2&&!o.includes(x))o.push(x)},n=w.length;
  if(w.endsWith('ies'))add(w.slice(0,-3)+'y');if(w.endsWith('es'))add(w.slice(0,-2));if(w.endsWith('s'))add(w.slice(0,-1));
  if(w.endsWith('ied'))add(w.slice(0,-3)+'y');
  if(w.endsWith('ed')){add(w.slice(0,-2));add(w.slice(0,-1));if(n>4&&w[n-3]===w[n-4])add(w.slice(0,-3))}
  if(w.endsWith('ing')){add(w.slice(0,-3));add(w.slice(0,-3)+'e');if(n>5&&w[n-4]===w[n-5])add(w.slice(0,-4))}
  if(w.endsWith('ly'))add(w.slice(0,-2));
  return o;
}
function analyse(text){
  const low=text.toLowerCase().replace(/[‘’]/g,"'");
  const toks=low.match(/[a-z]+(?:[-'][a-z]+)*/g)||[],cnt={};
  toks.forEach(t=>{t=t.replace(/'s$/,'');if(t.length>=3)cnt[t]=(cnt[t]||0)+1});
  const bank={},neu={};
  const parts=new Set();
  for(const k in BANK)if(k.includes(' ')&&low.includes(k)){bank[k]=1;k.split(' ').forEach(p=>parts.add(p))}
  for(const t in cnt){
    if(parts.has(t))continue;
    const cs=lemmas(t),hit=cs.find(c=>BANK[c]);
    if(hit){bank[hit]=(bank[hit]||0)+cnt[t];continue}
    if(t.includes("'")||cs.some(c=>COMMON.has(c)||S.known[c]))continue;
    const base=cs.slice(1).find(c=>cnt[c])||t;
    neu[base]=(neu[base]||0)+cnt[t];
  }
  const bk=Object.keys(bank).sort();
  F.res={total:toks.length,todo:bk.filter(k=>!st(k).t),done:bk.filter(k=>st(k).t),
    neu:Object.keys(neu).sort((a,b)=>neu[b]-neu[a]||(a<b?-1:1)).slice(0,120).map(w=>({w,c:neu[w],vi:'',d:'everyday',ex:'',on:true}))};
}
function vFinder(){
  const r=F.res;let out='';
  if(r){
    out='<span class="lab">Result: '+r.total+' words read</span><div class="grid2">'+
    '<section class="card span2"><h2><i class="key" style="background:var(--pink)"></i>New to you ('+r.neu.length+')</h2><div class="note">Not in your word bank. Add a Vietnamese meaning, then add the words you want to learn.</div>'+
    (r.neu.length?'<div class="row"><button class="btn pri" data-act="ffill"'+(F.busy?' disabled':'')+'>'+(F.busy==='fill'?'Asking Claude…':'Get meanings from Claude')+'</button><button class="btn" data-act="fadd">Add selected to my words</button><button class="btn" data-act="fknown">I know the selected words</button><button class="btn" data-act="fall">Select all / none</button></div>'+
    '<div class="list" style="max-height:26rem;overflow:auto">'+r.neu.map((x,i)=>'<div class="frow"><input type="checkbox" id="f-on-'+i+'" data-ch="fon" data-i="'+i+'" aria-label="Select '+esc(x.w)+'"'+(x.on?' checked':'')+'><span><b>'+esc(x.w)+'</b> <span class="num" style="color:var(--mut)">×'+x.c+'</span></span><input type="text" id="f-vi-'+i+'" data-ch="fvi" data-i="'+i+'" placeholder="Vietnamese meaning" aria-label="Meaning of '+esc(x.w)+'" value="'+esc(x.vi)+'"><select id="f-d-'+i+'" data-ch="fd" data-i="'+i+'" aria-label="Domain of '+esc(x.w)+'">'+DKEYS.map(d=>'<option value="'+d+'"'+(x.d===d?' selected':'')+'>'+DOMS[d].n+'</option>').join('')+'</select></div>').join('')+'</div>':'<div class="empty">No unknown words found in this text.</div>')+'</section>'+
    '<section class="card"><h2><i class="key" style="background:var(--amber)"></i>In the bank, not practised ('+r.todo.length+')</h2>'+(r.todo.length?'<div class="row"><button class="btn pri" data-act="fqueue">Put these first in my next lessons</button></div><div class="list">'+r.todo.map(k=>'<div class="li"><span><b>'+esc(k)+'</b> <em>'+esc(BANK[k].vi)+'</em></span>'+(S.flag[k]?'<span class="pill p-new">queued</span>':'')+'</div>').join('')+'</div>':'<div class="empty">None.</div>')+'</section>'+
    '<section class="card"><h2><i class="key" style="background:var(--teal)"></i>Already practised ('+r.done.length+')</h2>'+(r.done.length?'<div class="list">'+r.done.map(k=>'<div class="li"><span><b>'+esc(k)+'</b> <em>'+esc(BANK[k].vi)+'</em></span><span class="pill '+STAT[status(k)][1]+'">'+pct(st(k).c,st(k).t)+'%</span></div>').join('')+'</div>':'<div class="empty">None.</div>')+'</section></div>';
  }
  return'<div style="display:flex;flex-direction:column;gap:14px"><section class="card"><h2><i class="key" style="background:var(--blue)"></i>Find new words in a text</h2><div class="note">Paste an article, email or report. Word Gym compares it with the words you already have.</div>'+
  '<textarea id="f-text" data-ch="ftext" placeholder="Paste English text here" aria-label="Text to check">'+esc(F.text)+'</textarea>'+
  '<div class="row"><button class="btn pri" data-act="fscan">Find new words</button><span class="lab">or read a web page</span><input class="grow" type="url" id="f-url" data-ch="furl" placeholder="https://…" aria-label="Article link" value="'+esc(F.url)+'"><button class="btn" data-act="furl"'+(F.busy?' disabled':'')+'>'+(F.busy==='url'?'Reading…':'Read link')+'</button></div>'+
  (F.msg?'<div class="msg'+(F.err?' err':'')+'" role="status">'+esc(F.msg)+'</div>':'')+'</section>'+out+'</div>';
}
function fmsg(m,err){F.msg=m;F.err=!!err;F.busy='';if(V==='finder')render()}
async function readLink(){
  const url=F.url.trim();
  if(!/^https?:\/\/\S+$/i.test(url))return fmsg('Enter a full link that starts with https://',true);
  const mcp=window.claude&&window.claude.use?await window.claude.use('mcp'):null;
  if(!mcp)return fmsg('Links can only be read when Word Gym is open in the Claude desktop app. Copy the article text and paste it above instead.',true);
  F.busy='url';F.msg='';render();
  const SRV='host:claude_browser';
  try{
    await mcp.callTool(SRV,'navigate',{url});
    const r=await mcp.callTool(SRV,'get_page_text',{max_chars:60000});
    let text=(r.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');
    if(!text&&typeof r.payload==='string')text=r.payload;
    if(!text||text.length<40)return fmsg('The page opened but no readable text was found. Paste the article text instead.',true);
    F.text=text.slice(0,60000);analyse(F.text);fmsg('Read '+F.res.total+' words from the page.');
  }catch(e){
    const c=e&&e.code;
    if(c==='server_not_connected'||c==='not_granted'||c==='capability_disabled')fmsg('Links can only be read when Word Gym is open in the Claude desktop app. Paste the article text instead.',true);
    else if(c==='not_in_manifest'||c==='approval_required'||c==='cancelled'||c==='blocked_by_policy')fmsg('Reading web pages was not allowed for this page. Paste the article text instead.',true);
    else fmsg('The page could not be read. Paste the article text instead.',true);
  }
}
async function fillMeanings(){
  const rows=F.res.neu.filter(x=>x.on&&!x.vi).slice(0,40);
  if(!rows.length)return fmsg('Select some words without a meaning first.',true);
  const sample=window.claude&&window.claude.use?await window.claude.use('sample'):null;
  if(!sample)return fmsg('Claude lookups are not available here. Type the meanings yourself.',true);
  F.busy='fill';F.msg='';render();
  try{
    const arr=await sample.json('You help a Vietnamese learner of English. For each English word in the list, reply with only a JSON array, same order, of objects {"w": the word exactly as given, "vi": a short Vietnamese meaning (max 6 words), "d": one of "manufacturing","finance","technology","everyday", "ex": one short English example sentence that contains the word exactly as given}. Example: [{"w":"invoice","vi":"hóa đơn","d":"finance","ex":"Please pay the invoice today."}]\n\nWords: '+rows.map(x=>x.w).join(', '),{modelTier:'quick'});
    const by={};(Array.isArray(arr)?arr:[]).forEach(o=>{if(o&&o.w)by[String(o.w).toLowerCase()]=o});
    let n=0;rows.forEach(x=>{const o=by[x.w];if(!o||!o.vi)return;x.vi=String(o.vi).slice(0,80);if(DOMS[o.d])x.d=o.d;const ex=String(o.ex||'');const i=ex.toLowerCase().indexOf(x.w);x.ex=i>=0?(ex.slice(0,i)+'~'+ex.slice(i+x.w.length)).slice(0,160):'';n++});
    fmsg(n?'Filled '+n+' meanings. Check them, then add the words.':'Claude returned no meanings. Try again or type them yourself.',!n);
  }catch(e){
    const c=e&&e.code;
    fmsg(c==='not_granted'||c==='sampling_disabled'||c==='not_declared'||c==='capability_disabled'?'Claude lookups are not allowed here. Type the meanings yourself.':c==='rate_limited'?'Claude is busy or your usage limit is reached. Try again later.':'Claude could not answer just now. Try again.',true);
  }
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const tb=e.target.closest('.tab');if(tb&&tb.getAttribute('href')===location.hash){if(L&&L.done)L=null;route();return}
  const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
  const a=el.dataset.act,v=el.dataset.v,k=el.dataset.k;
  if(a==='daily')startLesson(true);
  else if(a==='extra')startLesson(false);
  else if(a==='home'||a==='quit'){L=null;V='today';render()}
  else if(a==='setdom'){S.set.dom=v;if(S.daily&&S.daily.d===dstr()&&!S.daily.done)S.daily=null;save();render()}
  else if(a==='ans'){const q=L.q;if(q.done)return;q.picked=k;q.done=true;L.res[q.k]=k===q.k;render()}
  else if(a==='next'){L.i++;if(L.i>=L.words.length)finish();else buildQ();render();window.scrollTo(0,0)}
  else if(a==='mrow'){const m=L.m;if(m.as[k])delete m.as[k];m.act=k;render()}
  else if(a==='mopt'){const m=L.m;const t=m.act&&!m.as[m.act]?m.act:m.ws.find(w=>!m.as[w]);if(!t)return;m.as[t]=k;m.act=m.ws.find(w=>!m.as[w])||null;render()}
  else if(a==='mcheck'){const m=L.m;m.ws.forEach(w=>{L.res[w]=m.as[w]===w});m.done=true;render()}
  else if(a==='mnext'){L.round++;if(L.round*5>=L.words.length)finish();else buildM();render();window.scrollTo(0,0)}
  else if(a==='range'){PR=v;render()}
  else if(a==='wsort'){if(WT.sort===v)WT.dir=-WT.dir;else{WT.sort=v;WT.dir=v==='w'?1:-1}drawWords()}
  else if(a==='fscan'){if(F.text.trim().length<3)return fmsg('Paste some English text first.',true);analyse(F.text);fmsg('')}
  else if(a==='furl')readLink();
  else if(a==='ffill')fillMeanings();
  else if(a==='fall'){const on=!F.res.neu.every(x=>x.on);F.res.neu.forEach(x=>x.on=on);render()}
  else if(a==='fknown'){const sel=F.res.neu.filter(x=>x.on);if(!sel.length)return fmsg('Select some words first.',true);sel.forEach(x=>S.known[x.w]=1);F.res.neu=F.res.neu.filter(x=>!x.on);save();fmsg(sel.length+' words marked as known. They will not be suggested again.')}
  else if(a==='fadd'){const sel=F.res.neu.filter(x=>x.on&&x.vi.trim());if(!sel.length)return fmsg('Select words that have a Vietnamese meaning filled in.',true);sel.forEach(x=>{S.custom[x.w]={vi:x.vi.trim(),d:x.d,ex:x.ex||''};S.flag[x.w]=1});addCustom();F.res.neu=F.res.neu.filter(x=>!sel.includes(x));save();fmsg(sel.length+' words added. They come first in your next '+'lessons for their domain.')}
  else if(a==='fqueue'){F.res.todo.forEach(w=>S.flag[w]=1);save();fmsg(F.res.todo.length+' words queued for your next lessons.')}
});
function onField(e){
  const el=e.target,c=el.dataset&&el.dataset.ch;if(!c)return;const i=+el.dataset.i;
  if(c==='setty'){S.set.ty=el.value;if(S.daily&&S.daily.d===dstr()&&!S.daily.done)S.daily=null;save();render()}
  else if(c==='wq'){WT.q=el.value;drawWords()}
  else if(c==='wdom'){WT.dom=el.value;drawWords()}
  else if(c==='wst'){WT.st=el.value;drawWords()}
  else if(c==='ftext')F.text=el.value;
  else if(c==='furl')F.url=el.value;
  else if(c==='fon')F.res.neu[i].on=el.checked;
  else if(c==='fvi')F.res.neu[i].vi=el.value;
  else if(c==='fd')F.res.neu[i].d=el.value;
}
document.addEventListener('input',onField);
document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')onField(e)});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.dataset.form==='spell'&&L&&L.q&&!L.q.done){const q=L.q,v=$('#spell-in').value;if(!v.trim())return;q.typed=v;q.done=true;L.res[q.k]=norm(v)===norm(q.k);render()}
});
function route(){const h=(location.hash||'').slice(1);if(TABS.some(t=>t[0]===h)){if(L&&L.done)L=null;if(h!=='today'||!L){V=h;if(h!=='today')L=null}else V='lesson'}render()}
window.addEventListener('hashchange',route);

route();
initCloud();
})();
</script>

</body></html>
~~~~

### `words.js`

~~~~js
/* Word Gym word bank. One entry per line: word|Vietnamese meaning|example sentence (~ marks the word). */
window.WORD_BANK = {
manufacturing: `
assembly|lắp ráp|The battery packs move to final ~ after testing.
batch|lô hàng, mẻ sản xuất|We produced the first ~ of 500 units yesterday.
bottleneck|điểm nghẽn|The welding station is the ~ of the whole line.
calibrate|hiệu chuẩn|Technicians ~ the sensors every month.
capacity|công suất, năng lực sản xuất|The factory is running at full ~.
conveyor|băng chuyền|Boxes travel along the ~ to the packing area.
defect|lỗi, khuyết tật|Inspectors found a ~ in the housing.
downtime|thời gian ngừng máy|Unplanned ~ cost us two shifts last week.
throughput|sản lượng thông qua|A faster tester will increase line ~.
yield|tỉ lệ đạt, hiệu suất|First-pass ~ rose to 98 percent.
scrap|phế phẩm|Too much ~ raises the unit cost.
rework|làm lại, sửa lại|Units that fail inspection go to ~.
inventory|hàng tồn kho|We count ~ at the end of each month.
warehouse|nhà kho|Finished goods are stored in the ~.
procurement|thu mua, mua sắm|~ negotiates prices with suppliers.
supplier|nhà cung cấp|Our main ~ ships cells from Korea.
lead time|thời gian chờ (từ đặt đến giao)|The ~ for this part is six weeks.
raw material|nguyên liệu thô|Steel is the main ~ for the frame.
component|linh kiện, thành phần|One missing ~ can stop the line.
specification|thông số kỹ thuật|The part does not meet the ~.
tolerance|dung sai|The hole diameter is within ~.
inspection|kiểm tra, giám định|Every unit passes a visual ~.
maintenance|bảo trì|Preventive ~ reduces breakdowns.
shift|ca làm việc|The night ~ starts at ten.
operator|công nhân vận hành|Each ~ is trained on two stations.
workstation|trạm làm việc|Keep your ~ clean and organized.
fixture|đồ gá|The ~ holds the part during welding.
mold|khuôn đúc|The plastic cover is made in a steel ~.
welding|hàn|Laser ~ joins the cell tabs.
machining|gia công cơ khí|Precision ~ is done on CNC equipment.
packaging|đóng gói, bao bì|Damaged ~ led to customer complaints.
shipment|lô hàng vận chuyển|The ~ left the port on Monday.
forklift|xe nâng|Only licensed drivers may use the ~.
pallet|pa-lét, kệ kê hàng|Stack no more than twenty boxes on a ~.
traceability|khả năng truy xuất nguồn gốc|Serial numbers give full ~ of each unit.
compliance|sự tuân thủ|The plant is in ~ with safety rules.
audit|kiểm toán, đánh giá|The customer will ~ our process next week.
hazard|mối nguy hiểm|Spilled oil is a slip ~.
workflow|quy trình làm việc|The new ~ removes two manual steps.
automation|tự động hóa|~ reduced the cycle time by half.
prototype|nguyên mẫu|Engineers built a ~ before mass production.
blueprint|bản vẽ thiết kế|Check the ~ before cutting the metal.
gauge|dụng cụ đo, đồng hồ đo|Use a ~ to check the thickness.
torque|mô-men xoắn|Tighten the bolts to the correct ~.
durability|độ bền|We test the ~ of every new design.
efficiency|hiệu suất, hiệu quả|Line ~ improved after the layout change.
outsource|thuê ngoài|We ~ painting to a local partner.
subcontractor|nhà thầu phụ|A ~ assembles the cable harness.
forecast|dự báo|The demand ~ drives the production plan.
backlog|đơn hàng tồn đọng|We have a ~ of three thousand orders.
changeover|chuyển đổi (dòng sản phẩm)|A quick ~ lets us switch models in ten minutes.
dispatch|gửi hàng đi, điều phối|We ~ orders within 24 hours.
logistics|hậu cần, kho vận|~ handles transport and customs.
overhead|chi phí chung|Rent and utilities are part of factory ~.
utilization|mức độ sử dụng|Machine ~ dropped during the holiday.
root cause|nguyên nhân gốc rễ|We must find the ~ of the failure.
corrective action|hành động khắc phục|The team agreed on a ~ for the leak.
deviation|sai lệch|Report any ~ from the standard process.
commissioning|chạy thử, nghiệm thu đưa vào vận hành|~ of the new line takes two weeks.
ramp-up|tăng dần sản lượng|The ~ to full volume will take three months.
consumable|vật tư tiêu hao|Gloves and tape are ~ items.
spare part|phụ tùng thay thế|Keep a ~ for every critical machine.
breakdown|sự cố hỏng máy|A motor ~ stopped the line for an hour.
lubricant|chất bôi trơn|Apply ~ to the bearings weekly.
corrosion|sự ăn mòn|Coating protects the steel from ~.
insulation|lớp cách điện, cách nhiệt|Damaged ~ can cause a short circuit.
enclosure|vỏ bọc, vỏ tủ|The battery ~ is made of aluminum.
harness|bó dây điện|The wire ~ connects the modules.
soldering|hàn chì|Manual ~ requires a steady hand.
fastener|chi tiết kẹp chặt (bu lông, ốc vít)|Use the right ~ for each joint.
adhesive|keo dán|The ~ needs an hour to cure.
curing|đóng rắn, lưu hóa|~ takes place in a heated oven.
stamping|dập (kim loại)|Metal ~ forms the brackets.
casting|đúc|Aluminum ~ produces the motor housing.
extrusion|ép đùn|The profile is made by aluminum ~.
labeling|dán nhãn|Wrong ~ caused a shipment to be returned.
sampling|lấy mẫu|Quality uses random ~ of each lot.
benchmark|chuẩn so sánh|This plant is the ~ for the group.
standardize|tiêu chuẩn hóa|We ~ work instructions across all lines.
streamline|tinh gọn, hợp lý hóa|We must ~ the approval process.
replenish|bổ sung (hàng, vật tư)|Operators ~ parts from the supermarket rack.
stockout|hết hàng tồn|A ~ of screws stopped assembly.
surplus|dư thừa|We sold the ~ material to a recycler.
obsolete|lỗi thời, không còn dùng|The ~ parts were written off this quarter.
shelf life|hạn sử dụng|The glue has a ~ of six months.
quarantine|cách ly (hàng lỗi)|Put suspect parts in the ~ area.
nonconformance|sự không phù hợp|Each ~ is logged in the quality system.
certification|chứng nhận|The product needs safety ~ before launch.
ergonomics|công thái học|Good ~ reduces operator fatigue.
safety stock|tồn kho an toàn|We keep two weeks of ~ for cells.
bill of materials|định mức nguyên vật liệu (BOM)|The ~ lists every part in the product.
work order|lệnh sản xuất|Scan the ~ before starting the job.
cycle time|thời gian chu kỳ|The ~ at this station is 45 seconds.
takt time|nhịp sản xuất|The ~ is set by customer demand.
lean|tinh gọn|A ~ factory focuses on removing waste.
waste|lãng phí, chất thải|Waiting is a form of ~.
kaizen|cải tiến liên tục|The team ran a ~ event on the packing line.
overtime|làm thêm giờ|Workers did ~ to meet the deadline.
headcount|số lượng nhân sự|The line needs a ~ of twelve per shift.
output|sản lượng đầu ra|Daily ~ reached 1,200 units.
`,
finance: `
asset|tài sản|A building is a long-term ~.
liability|nợ phải trả, nghĩa vụ nợ|A bank loan is a ~.
equity|vốn chủ sở hữu|Shareholders' ~ increased this year.
revenue|doanh thu|Annual ~ grew by ten percent.
expense|chi phí|Travel is a deductible ~.
profit|lợi nhuận|The company made a small ~.
margin|biên lợi nhuận|Higher prices improved our ~.
budget|ngân sách|The project is over ~.
cash flow|dòng tiền|Positive ~ keeps the business alive.
invoice|hóa đơn|Please pay the ~ within 30 days.
receivable|khoản phải thu|The ~ from that customer is overdue.
payable|khoản phải trả|This ~ is due next week.
ledger|sổ cái|Every transaction is posted to the ~.
accrual|khoản dồn tích, trích trước|We booked an ~ for unpaid bonuses.
depreciation|khấu hao|Annual ~ spreads the cost of a machine over years.
amortization|phân bổ, khấu hao tài sản vô hình|Software costs are subject to ~.
dividend|cổ tức|The board approved a higher ~.
interest|tiền lãi|The loan carries five percent ~.
loan|khoản vay|We took a ~ to buy equipment.
mortgage|khoản vay thế chấp|They pay the ~ on their house monthly.
collateral|tài sản thế chấp|The bank asked for ~.
debt|nợ|The firm reduced its ~ last year.
credit|tín dụng|Suppliers gave us sixty days of ~.
auditor|kiểm toán viên|The ~ reviewed our accounts.
balance sheet|bảng cân đối kế toán|Inventory appears on the ~.
income statement|báo cáo kết quả kinh doanh|The ~ shows a net loss.
projection|dự phóng, ước tính|The sales ~ looks optimistic.
variance|chênh lệch (so với kế hoạch)|We explained the cost ~ to management.
reconciliation|đối chiếu|Bank ~ is done every month.
write-off|xóa sổ|The bad debt required a ~.
provision|khoản dự phòng|We made a ~ for warranty claims.
tax|thuế|Companies pay ~ on their profits.
deduction|khoản khấu trừ|This cost qualifies as a tax ~.
refund|hoàn tiền|The customer asked for a ~.
reimbursement|hoàn ứng, bồi hoàn chi phí|Submit receipts to get ~.
payroll|bảng lương|Monthly ~ is processed on the 25th.
turnover|doanh số; vòng quay|Inventory ~ improved to six times a year.
working capital|vốn lưu động|Lower stock frees up ~.
liquidity|thanh khoản|The firm has enough ~ to pay its bills.
solvency|khả năng thanh toán dài hạn|High debt threatens the firm's ~.
bankruptcy|phá sản|The airline filed for ~.
shareholder|cổ đông|Each ~ has one vote per share.
stakeholder|bên liên quan|Every ~ was invited to the review.
stock|cổ phiếu|The ~ rose after the earnings report.
bond|trái phiếu|The government issued a ten-year ~.
portfolio|danh mục đầu tư|A diversified ~ lowers risk.
return|lợi tức, lợi nhuận đầu tư|The fund delivered a ~ of eight percent.
inflation|lạm phát|High ~ reduces purchasing power.
recession|suy thoái kinh tế|Sales fell during the ~.
exchange rate|tỷ giá hối đoái|The ~ affects our import costs.
currency|tiền tệ|The euro is the local ~.
hedge|phòng ngừa rủi ro|We ~ against currency swings.
valuation|định giá|The startup's ~ doubled.
merger|sáp nhập|The ~ created the largest bank in the region.
acquisition|mua lại, thâu tóm|The ~ of the rival cost two billion.
subsidiary|công ty con|The Vietnamese ~ reports to the Swedish parent.
fiscal|thuộc tài khóa|The ~ year ends in December.
quarter|quý|Profit rose in the third ~.
deficit|thâm hụt|The budget ~ widened.
overdraft|thấu chi|The account went into ~.
installment|khoản trả góp|The final ~ is due in June.
maturity|đáo hạn|The bond reaches ~ in 2030.
principal|tiền gốc|Each payment covers interest and ~.
premium|phí bảo hiểm; phần bù|The insurance ~ went up.
insurance|bảo hiểm|The factory has fire ~.
claim|yêu cầu bồi thường|We filed a ~ for the damaged goods.
tariff|thuế quan|A new ~ raised import costs.
customs|hải quan|The goods are held at ~.
remittance|chuyển tiền, kiều hối|Send the ~ advice with your payment.
transaction|giao dịch|Each ~ is recorded in the system.
wire transfer|chuyển khoản điện tử|We paid the supplier by ~.
receipt|biên lai|Keep the ~ for your records.
voucher|chứng từ, phiếu|Attach the payment ~ to the invoice.
bookkeeping|ghi sổ kế toán|Accurate ~ makes audits easier.
capital expenditure|chi phí đầu tư vốn (CAPEX)|The new line is a major ~.
operating cost|chi phí hoạt động|Energy is a large ~.
fixed cost|chi phí cố định|Rent is a ~.
variable cost|chi phí biến đổi|Material is a ~.
break-even|hòa vốn|We reach ~ at 10,000 units.
markup|phần cộng thêm vào giá vốn|The retailer adds a 30 percent ~.
discount|chiết khấu, giảm giá|We offer a ~ for early payment.
rebate|khoản hoàn lại, chiết khấu sau|The supplier pays a volume ~ at year end.
net|ròng (sau khi trừ)|The ~ income is profit after tax.
gross|gộp (trước khi trừ)|The ~ profit is sales minus cost of goods.
allocate|phân bổ|We ~ overhead to each product.
accounting|kế toán|She works in the ~ department.
treasury|ngân quỹ, quản lý nguồn vốn|The ~ team manages the company's cash.
disclosure|công bố thông tin|The report includes full ~ of risks.
fraud|gian lận|The review uncovered ~.
default|vỡ nợ, không trả được nợ|The borrower is in ~ on the loan.
creditor|chủ nợ|The ~ demanded payment.
debtor|con nợ|The ~ promised to pay next month.
impairment|suy giảm giá trị tài sản|The old plant required an ~ charge.
goodwill|lợi thế thương mại|The ~ arose from the acquisition.
intangible|vô hình|A patent is an ~ asset.
lease|thuê (tài sản)|We ~ the warehouse for five years.
funding|nguồn vốn tài trợ|The project secured ~ from the bank.
venture capital|vốn đầu tư mạo hiểm|The startup raised ~.
interest rate|lãi suất|The central bank raised the ~.
cost center|trung tâm chi phí|Each department is a ~.
unit cost|giá thành đơn vị|Higher volume lowers the ~.
appreciation|sự tăng giá|The ~ of the dollar hurt exporters.
`,
technology: `
algorithm|thuật toán|The ~ sorts the list in seconds.
database|cơ sở dữ liệu|Customer records are kept in a ~.
server|máy chủ|The ~ went down at midnight.
cloud|đám mây (điện toán)|We store our files in the ~.
bandwidth|băng thông|Video calls need a lot of ~.
latency|độ trễ|Low ~ is critical for online games.
encryption|mã hóa bảo mật|Strong ~ protects data in transit.
firewall|tường lửa|The ~ blocked the attack.
backup|bản sao lưu|Make a ~ before updating.
bug|lỗi phần mềm|The developer fixed the ~.
debug|gỡ lỗi|It took hours to ~ the code.
deploy|triển khai|We ~ new versions every Friday.
interface|giao diện|The user ~ is simple and clean.
framework|khung phần mềm|The app is built on a popular ~.
repository|kho mã nguồn|Push your changes to the ~.
compile|biên dịch|The code failed to ~.
runtime|thời gian chạy|The error appears only at ~.
scalable|có khả năng mở rộng|The design must be ~ to millions of users.
authentication|xác thực|Two-factor ~ adds security.
authorization|phân quyền, ủy quyền|Proper ~ decides what each user may do.
malware|phần mềm độc hại|The laptop was infected with ~.
phishing|lừa đảo qua mạng|That email is a ~ attempt.
vulnerability|lỗ hổng bảo mật|The patch fixes a serious ~.
patch|bản vá|Install the security ~ today.
firmware|phần sụn|Update the ~ of the router.
hardware|phần cứng|The ~ is too old for the new system.
processor|bộ xử lý|A faster ~ speeds up the laptop.
storage|lưu trữ|We need more ~ for the videos.
cache|bộ nhớ đệm|Clear the browser ~ and try again.
browser|trình duyệt|Open the link in your ~.
router|bộ định tuyến|Restart the ~ if the Wi-Fi is slow.
network|mạng|The office ~ is down.
protocol|giao thức|HTTPS is a secure ~.
wireless|không dây|The printer has a ~ connection.
sensor|cảm biến|A ~ measures the cell temperature.
dashboard|bảng điều khiển, bảng theo dõi|The ~ shows live production data.
analytics|phân tích dữ liệu|Usage ~ revealed a drop in visits.
dataset|tập dữ liệu|The model was trained on a large ~.
machine learning|học máy|Engineers use ~ to predict equipment failures.
neural network|mạng nơ-ron|A ~ recognizes the images.
artificial intelligence|trí tuệ nhân tạo|Many industries are changed by ~.
chatbot|trợ lý trò chuyện tự động|A ~ answers common questions.
automate|tự động hóa (động từ)|We ~ the weekly report with a script.
script|đoạn mã lệnh, kịch bản|A short ~ renames the files.
query|truy vấn|Run a ~ to find last month's orders.
spreadsheet|bảng tính|The budget is in a ~.
template|mẫu có sẵn|Use the ~ for your report.
plugin|phần mở rộng, trình cắm|Install the ~ to export PDFs.
upgrade|nâng cấp|We will ~ the system this weekend.
compatible|tương thích|The app is ~ with older phones.
integrate|tích hợp|We ~ the scanner with the ERP system.
migrate|di chuyển (dữ liệu, hệ thống)|We will ~ the data to the new server.
outage|sự cố ngừng dịch vụ|The ~ lasted three hours.
troubleshoot|xử lý sự cố|IT will ~ the printer problem.
configure|cấu hình|You must ~ the device before first use.
install|cài đặt|Please ~ the latest version of the app.
download|tải xuống|You can ~ the file from the portal.
upload|tải lên|Please ~ your photo to the profile.
login|đăng nhập|Your ~ failed three times.
password|mật khẩu|Choose a strong ~.
username|tên đăng nhập|Enter your ~ to sign in.
account|tài khoản|Create an ~ to continue.
subscription|gói đăng ký thuê bao|The ~ renews every month.
license|giấy phép|The software ~ expires in May.
open source|mã nguồn mở|Linux is an ~ operating system.
operating system|hệ điều hành|Update your ~ regularly.
device|thiết bị|Charge the ~ overnight.
gadget|thiết bị nhỏ tiện ích|He loves every new ~.
wearable|thiết bị đeo|A ~ tracks your heart rate.
touchscreen|màn hình cảm ứng|The ~ does not respond.
resolution|độ phân giải|The screen has a high ~.
pixel|điểm ảnh|One dead ~ is visible.
battery life|thời lượng pin|The phone has a long ~.
charger|bộ sạc|I forgot my laptop ~.
semiconductor|chất bán dẫn|The ~ shortage delayed car production.
chip|vi mạch|The new ~ uses less power.
circuit|mạch điện|A short ~ damaged the board.
voltage|điện áp|Check the ~ before connecting.
simulation|mô phỏng|A ~ predicts how the pack heats up.
virtual|ảo|The meeting was held in a ~ room.
remote|từ xa|Engineers gave ~ support.
streaming|phát trực tuyến|Video ~ uses a lot of data.
platform|nền tảng|The ~ connects buyers and sellers.
startup|công ty khởi nghiệp|The ~ hired ten engineers.
feature|tính năng|The new ~ saves time.
feedback|phản hồi|We collect user ~ after each release.
release|bản phát hành|The next ~ is planned for March.
version|phiên bản|Which ~ are you using?
beta|bản thử nghiệm|The app is still in ~.
crash|sập, dừng đột ngột|The program may ~ when memory is full.
glitch|trục trặc nhỏ|A ~ delayed the launch.
privacy|quyền riêng tư|Users care about their ~.
breach|vụ xâm phạm, rò rỉ dữ liệu|The data ~ exposed many emails.
cybersecurity|an ninh mạng|Banks treat ~ as a top priority.
digital|kỹ thuật số|We keep ~ copies of all documents.
innovation|sự đổi mới sáng tạo|Constant ~ drives the tech industry.
cutting-edge|tiên tiến nhất|The lab uses ~ equipment.
user-friendly|dễ sử dụng|The new app is very ~.
real-time|theo thời gian thực|The map shows ~ traffic.
pipeline|chuỗi xử lý dữ liệu, đường ống|The data ~ runs every night.
`,
everyday: `
appointment|cuộc hẹn|I have a dentist ~ at three.
schedule|lịch trình|My ~ is full this week.
commute|đi lại hàng ngày (đi làm)|I ~ to work by bus.
errand|việc vặt|I need to run an ~ after lunch.
grocery|hàng tạp hóa, thực phẩm|She stopped at the ~ store.
chore|việc nhà|Washing dishes is my least favorite ~.
laundry|đồ giặt|I do the ~ on Sundays.
recipe|công thức nấu ăn|This soup ~ is easy.
ingredient|nguyên liệu (nấu ăn)|Garlic is the key ~.
leftover|thức ăn thừa|We ate the ~ pizza for breakfast.
neighbor|hàng xóm|Our ~ lent us a ladder.
landlord|chủ nhà cho thuê|The ~ raised the price again.
tenant|người thuê nhà|The ~ pays on the first of the month.
rent|tiền thuê; thuê|The ~ is due tomorrow.
utility|tiện ích (điện, nước)|The ~ bill was high this month.
furniture|đồ nội thất|We bought new ~ for the living room.
appliance|thiết bị gia dụng|The fridge is our oldest ~.
bargain|món hời; mặc cả|This jacket was a real ~.
cashier|thu ngân|Pay the ~ at the front.
checkout|quầy thanh toán|There is a long line at the ~.
delivery|giao hàng|The ~ arrives tomorrow.
package|gói hàng, bưu kiện|A ~ came for you.
queue|hàng chờ; xếp hàng|We waited in a long ~.
crowded|đông đúc|The train was very ~.
traffic jam|kẹt xe|I was stuck in a ~ for an hour.
pedestrian|người đi bộ|Drivers must stop for a ~.
intersection|ngã tư, giao lộ|Turn left at the next ~.
shortcut|đường tắt|We took a ~ through the park.
detour|đường vòng|Road work forced us to take a ~.
fare|tiền vé (xe, tàu)|The bus ~ went up.
luggage|hành lý|Put your ~ in the trunk.
itinerary|lịch trình chuyến đi|Our ~ includes three cities.
reservation|đặt chỗ trước|I made a dinner ~ for two.
accommodation|chỗ ở|The price includes ~.
souvenir|quà lưu niệm|I bought a ~ for my mother.
weather forecast|dự báo thời tiết|The ~ says rain tomorrow.
humid|ẩm ướt|Summer here is hot and ~.
chilly|se lạnh|Bring a jacket; it is ~ outside.
drizzle|mưa phùn|A light ~ fell all morning.
umbrella|cái ô, dù|Take an ~ just in case.
exhausted|kiệt sức|I was ~ after the long flight.
anxious|lo lắng|She felt ~ before the interview.
relieved|nhẹ nhõm|I was ~ to hear the good news.
grateful|biết ơn|I am ~ for your help.
embarrassed|xấu hổ, ngượng|He was ~ when he forgot her name.
annoyed|bực mình|She was ~ by the noise.
curious|tò mò|Children are ~ about everything.
confident|tự tin|He felt ~ about the exam.
stubborn|bướng bỉnh|My brother is too ~ to say sorry.
generous|hào phóng|She is ~ with her time.
reliable|đáng tin cậy|He is a ~ friend.
punctual|đúng giờ|Please be ~ for the meeting.
polite|lịch sự|It is ~ to say thank you.
rude|thô lỗ|Interrupting people is ~.
apologize|xin lỗi|I ~ for being late.
complain|phàn nàn|Customers ~ about slow service.
compliment|lời khen; khen|She gave me a nice ~.
gossip|chuyện tầm phào; buôn chuyện|Don't believe office ~.
argue|tranh cãi|They ~ about money all the time.
persuade|thuyết phục|I tried to ~ him to stay.
remind|nhắc nhở|Please ~ me to call the bank.
postpone|hoãn lại|We had to ~ the trip.
cancel|hủy bỏ|I need to ~ my order.
borrow|mượn, vay|Can I ~ your pen?
lend|cho mượn, cho vay|I can ~ you my car.
afford|đủ khả năng chi trả|We cannot ~ a new house.
savings|tiền tiết kiệm|He spent his ~ on a motorbike.
allowance|tiền tiêu vặt, trợ cấp|The kids get a weekly ~.
habit|thói quen|Reading before bed is a good ~.
routine|nếp sinh hoạt hàng ngày|Exercise is part of my morning ~.
hobby|sở thích|Gardening is her ~.
leisure|thời gian rảnh rỗi|I read in my ~ time.
workout|buổi tập thể dục|I do a short ~ every morning.
diet|chế độ ăn|A balanced ~ keeps you healthy.
nutrition|dinh dưỡng|Good ~ is important for children.
symptom|triệu chứng|Fever is a common ~ of flu.
prescription|đơn thuốc|You need a ~ for this medicine.
pharmacy|hiệu thuốc|The ~ closes at nine.
allergy|dị ứng|I have an ~ to peanuts.
injury|chấn thương|He missed the game because of an ~.
recover|hồi phục|It took a week to ~ from the cold.
headache|đau đầu|I have a terrible ~.
insomnia|chứng mất ngủ|Too much coffee can cause ~.
nap|giấc ngủ ngắn|I took a ~ after lunch.
oversleep|ngủ quên|I often ~ on Mondays.
hang out|đi chơi, tụ tập|We ~ at the cafe on weekends.
catch up|gặp lại trò chuyện; bắt kịp|Let's ~ over coffee.
run out|hết, cạn kiệt|We may ~ of milk soon.
figure out|tìm ra, hiểu ra|I can't ~ how this works.
look forward to|mong chờ|I ~ seeing you again.
get along|hòa thuận|I ~ well with my coworkers.
give up|từ bỏ|Don't ~ so easily.
put off|trì hoãn|Don't ~ your homework.
pick up|đón; nhặt lên|I will ~ the kids at five.
drop off|đưa đến, thả xuống|I ~ my son at school every morning.
household|hộ gia đình|Every ~ received a letter.
sibling|anh chị em ruột|I have one ~, a younger sister.
relative|họ hàng|A ~ is visiting from Hanoi.
anniversary|ngày kỷ niệm|Today is our wedding ~.
celebrate|ăn mừng, kỷ niệm|We ~ Tet with the whole family.
invitation|lời mời, thiệp mời|Thank you for the ~.
`
};

/* Very common English words the text finder ignores. */
window.COMMON_WORDS = `the and for are but not you all any can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use that with have this will your from they know want been good much some time very when come here just like long make many more only over such take than them well were what also back call came each even find give hand high keep last left life live look made most move must name need next open part play read right same seem show side tell that then turn used want ways week went were what when will with word work year about above after again along among began being below could every first found great group house large later learn leave light might never often order other paper place plant point right small sound spell still study their there these thing think three under until water where which while world would write young above across almost always around because before between change different does down during enough example follow form four going half help however important into itself kind line list little main may mean means more near number off once only people person rather really said second should since something sometimes start state story than through together took toward try upon usually whether whole why without yes yet able already although another anything become began best better both bring build buy case city close company country course cut done early end ever face fact far feel few five full got head hear held hold home hour idea include inside keep later least less level makes matter maybe mind money month morning much myself nothing own per perhaps problem question quite ready real reason room run set several short simple six soon sure talk ten those though today told top true understand until using various want within yourself ask asked based been being big can't cannot days didn't doesn't don't each else given goes gone having i'm isn't it's i've let's makes many my no of on or so to up us we am an as at be by do go he if in is it me than them then they this was will year years also new said says like just get got one two three first last next new make made take took come came see saw know knew think thought look looked want wanted give gave use used find found tell told ask work seem feel try leave call good new first last long great little own other old right big high different small large next early young important few public bad same able man woman child children thing things life hand part place case week system program number night point home water room mother father area money story fact month lot study book eye job word business issue side kind head house service friend power hour game line end member law car city community name president team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education foot feet food free its our their his her your these those here there now then when where why how what which who whom whose not very too more most less least still even ever never always often sometimes soon later again away around down out off over under between into through during before after above below from with without about against among because although while until unless since whether both either neither each every any some all many much few several such only own same other another than that this had have has having does did doing done was were been being will would shall should can could may might must need dare ought used going went gone come came coming become became get got getting put set let say said says saying tell told know knew known see saw seen think thought take took taken give gave given find found make made want wanted look looked looking use using work worked working call called try tried trying ask asked asking feel felt leave left keep kept begin began begun seem seemed help helped show showed shown hear heard play played run ran move moved live lived believe hold held bring brought happen happened write wrote written provide sit sat stand stood lose lost pay paid meet met include included continue set learn learned change lead led understand understood watch watched follow followed stop stopped create created speak spoke read allow allowed add added spend spent grow grew open opened walk walked win won offer offered remember remembered love loved consider considered appear appeared buy bought wait waited serve served die died send sent expect expected build built stay stayed fall fell cut reach reached kill remain remained suggest raise pass sell sold require report decide pull`;
~~~~

### `career-words.js`

~~~~js
/* Generated from career-os/knowledge.js by sync_career_words.py. Do not edit by hand. */
window.CAREER_WORDS = {
manufacturing: `
capacity|Công suất|The maximum output a line or plant can produce in a period under normal conditions → ~
takt time|Nhịp sản xuất theo nhu cầu|Available production time divided by customer demand; the pace at which one unit must be finished → ~
cycle time|Thời gian chu kỳ|The time a station or process actually needs to complete one unit → ~
lead time|Thời gian từ đặt hàng đến giao hàng|The total time from receiving an order to delivering it to the customer → ~
bottleneck|Điểm nghẽn|The step with the lowest capacity, which limits the output of the whole line → ~
throughput|Sản lượng thông qua|The number of good units a process produces per unit of time → ~
work in process|Bán thành phẩm đang trên chuyền|Units that have been started but are not yet finished goods → ~
master production schedule|Kế hoạch sản xuất tổng thể|The plan that states which finished products will be made, in what quantity and when → ~
line balancing|Cân bằng chuyền|Distributing work between stations so each has a similar workload close to takt time → ~
changeover time|Thời gian chuyển đổi sản phẩm|The time lost between the last good unit of one product and the first good unit of the next → ~
first pass yield|Tỉ lệ đạt ngay lần đầu|The share of units that pass every step the first time, without rework or repair → ~
productivity|Năng suất|Output produced per unit of input, for example units per labour hour → ~
new product introduction|Đưa sản phẩm mới vào sản xuất|The process of taking a new product from design into stable volume production → ~
standard time|Thời gian tiêu chuẩn|The time a trained operator needs to do a task at normal pace, including allowances → ~
lean manufacturing|Sản xuất tinh gọn|A way of running operations that removes waste so more value reaches the customer with fewer resources → ~
seven wastes|Bảy loại lãng phí|Transport, inventory, motion, waiting, overproduction, overprocessing and defects → ~
kaizen|Cải tiến liên tục|Continuous improvement through many small changes, made by the people who do the work → ~
5s|5S|Sort, set in order, shine, standardise, sustain: a method for an organised and clean workplace → ~
value stream mapping|Sơ đồ chuỗi giá trị|A diagram of every step, material flow and information flow needed to deliver a product, used to find waste → ~
just in time|Sản xuất đúng lúc|Producing and delivering only what is needed, when it is needed, in the amount needed → ~
kanban|Thẻ tín hiệu kéo|A visual signal that tells an upstream process to produce or deliver more → ~
poka-yoke|Chống sai lỗi|A simple device or design that makes a mistake impossible or immediately visible → ~
pdca|Chu trình PDCA|Plan, do, check, act: a cycle for testing a change and standardising what works → ~
dmaic|Phương pháp DMAIC|Define, measure, analyse, improve, control: the Six Sigma method for solving a problem with data → ~
root cause analysis|Phân tích nguyên nhân gốc|Finding the underlying reason for a problem instead of treating its symptoms → ~
5 whys|5 câu hỏi tại sao|Asking why repeatedly until the root cause of a problem is reached → ~
standard work|Công việc tiêu chuẩn|The current best documented way to do a job, used as the baseline for improvement → ~
gemba walk|Đi hiện trường|Going to the place where the work happens to observe, ask questions and learn → ~
smed|Chuyển đổi nhanh|A method to cut changeover time, ideally to less than ten minutes → ~
quality management system|Hệ thống quản lý chất lượng|The policies, processes and records an organisation uses to meet customer and regulatory requirements consistently → ~
iso 9001|Tiêu chuẩn ISO 9001|The international standard that sets requirements for a quality management system → ~
iatf 16949|Tiêu chuẩn IATF 16949|The quality management standard for the automotive supply chain, built on ISO 9001 → ~
quality control|Kiểm soát chất lượng|Inspecting and testing products to find defects → ~
quality assurance|Đảm bảo chất lượng|Designing and auditing processes so that defects are prevented in the first place → ~
fmea|Phân tích kiểu lỗi và tác động|Failure mode and effects analysis: listing what could go wrong, its effect and its cause, then ranking the risks → ~
statistical process control|Kiểm soát quá trình bằng thống kê|Using control charts to tell normal variation from a real change in a process → ~
process capability|Chỉ số năng lực quá trình|An index that shows how well a process stays within specification limits → ~
ppap|Phê duyệt sản phẩm trước sản xuất loạt|Production part approval process: evidence that a supplier can make a part to requirements at production rate → ~
apqp|Hoạch định chất lượng sản phẩm|Advanced product quality planning: a structured way to plan quality from design to launch → ~
8d report|Báo cáo 8D|An eight-step problem-solving method used to answer a customer complaint → ~
corrective action|Hành động khắc phục|Action to remove the cause of a problem that has happened so it does not happen again → ~
nonconformance|Sự không phù hợp|A product or process result that does not meet a stated requirement → ~
cost of poor quality|Chi phí chất lượng kém|The cost of scrap, rework, returns and warranty caused by defects → ~
measurement system analysis|Phân tích hệ thống đo lường|A study of how much variation comes from the measuring equipment and the people who use it → ~
ppm|Số lỗi trên một triệu sản phẩm|Defective parts per million, a common measure of defect rate → ~
overall equipment effectiveness|Hiệu suất thiết bị tổng thể|Availability multiplied by performance multiplied by quality; the share of planned time that produces good units at full speed → ~
availability|Tỉ lệ sẵn sàng của thiết bị|The share of planned production time during which the equipment is actually running → ~
total productive maintenance|Bảo trì năng suất toàn diện|An approach where operators and maintenance work together to prevent breakdowns, defects and accidents → ~
preventive maintenance|Bảo trì phòng ngừa|Maintenance done on a schedule to reduce the chance of failure → ~
corrective maintenance|Bảo trì sửa chữa|Repair carried out after a failure has occurred → ~
autonomous maintenance|Bảo trì tự quản|Routine cleaning, inspection and lubrication carried out by the operators themselves → ~
mtbf|Thời gian trung bình giữa hai lần hỏng|Mean time between failures: the average running time between breakdowns, a measure of reliability → ~
mttr|Thời gian sửa chữa trung bình|Mean time to repair: the average time needed to restore equipment after a failure → ~
downtime|Thời gian dừng máy|Time when equipment is not producing, either planned or unplanned → ~
spare parts management|Quản lý phụ tùng|Deciding which spare parts to stock and how many, balancing cost against downtime risk → ~
calibration|Hiệu chuẩn|Comparing an instrument against a known standard and adjusting it so it measures correctly → ~
lockout-tagout|Khóa và treo thẻ cách ly năng lượng|Isolating and locking the energy sources of a machine before maintenance so it cannot start → ~
supply chain|Chuỗi cung ứng|All the organisations and steps that move a product from raw material to the final customer → ~
sales and operations planning|Hoạch định bán hàng và vận hành|A monthly process that aligns demand, supply and financial plans into one agreed plan → ~
material requirements planning|Hoạch định nhu cầu vật tư|A calculation of which materials are needed, how many and when, from the production plan and the bill of materials → ~
bill of materials|Định mức nguyên vật liệu|The list of all parts and quantities needed to make one unit of a product → ~
safety stock|Tồn kho an toàn|Extra inventory kept to protect against uncertain demand or supply → ~
reorder point|Điểm đặt hàng lại|The inventory level at which a new order must be placed → ~
inventory turnover|Vòng quay hàng tồn kho|How many times inventory is sold or used in a period; cost of goods sold divided by average inventory → ~
economic order quantity|Lượng đặt hàng kinh tế|The order size that minimises the total of ordering cost and holding cost → ~
minimum order quantity|Lượng đặt hàng tối thiểu|The smallest quantity a supplier is willing to sell in one order → ~
incoterms|Điều kiện giao hàng quốc tế|International rules that define who pays for and carries the risk of transport between seller and buyer → ~
total cost of ownership|Tổng chi phí sở hữu|The full cost of buying something, including price, transport, quality, inventory and service → ~
on-time delivery|Tỉ lệ giao hàng đúng hạn|The share of orders delivered on or before the promised date → ~
abc analysis|Phân tích ABC|Sorting items by value so the few most important ones get the tightest control → ~
bullwhip effect|Hiệu ứng roi da|Small changes in customer demand becoming larger and larger swings further up the supply chain → ~
consignment stock|Hàng ký gửi|Inventory held at the customer's site that the supplier owns until it is used → ~
ehs|An toàn, sức khỏe và môi trường|Environment, health and safety: the function that protects people and the environment at work → ~
hazard|Mối nguy|Anything with the potential to cause harm → ~
risk|Rủi ro|The chance that a hazard causes harm, combined with how severe the harm would be → ~
risk assessment|Đánh giá rủi ro|Identifying hazards, judging the risk and deciding which controls are needed → ~
near miss|Sự cố suýt xảy ra|An unplanned event that did not cause injury or damage but could have → ~
hierarchy of controls|Thứ bậc kiểm soát rủi ro|The order of preferred risk controls: elimination, substitution, engineering controls, administrative controls, then PPE → ~
personal protective equipment|Thiết bị bảo hộ cá nhân|Equipment worn to reduce exposure to a hazard, such as gloves, glasses or a helmet → ~
lost time injury|Tai nạn gây mất ngày công|A work injury that prevents the person from working the next day or shift → ~
total recordable incident rate|Tỉ lệ tai nạn ghi nhận|The number of recordable injuries per 200,000 hours worked → ~
iso 45001|Tiêu chuẩn ISO 45001|The international standard for an occupational health and safety management system → ~
iso 14001|Tiêu chuẩn ISO 14001|The international standard for an environmental management system → ~
permit to work|Giấy phép làm việc|A written authorisation required before high-risk work such as hot work or work at height → ~
safety data sheet|Phiếu an toàn hóa chất|A document that describes the hazards of a chemical and how to handle and store it safely → ~
thermal runaway|Mất kiểm soát nhiệt của pin|A self-heating chain reaction in a battery cell that can lead to fire or explosion → ~
emergency response plan|Kế hoạch ứng phó khẩn cấp|The prepared procedure for fire, chemical spill, injury or other emergencies → ~
`,
finance: `
profit and loss statement|Báo cáo kết quả kinh doanh|A report of revenue, costs and profit over a period → ~
revenue|Doanh thu|The income earned from selling goods or services, before any costs are deducted → ~
cost of goods sold|Giá vốn hàng bán|The direct cost of the goods that were sold: material, direct labour and production overhead → ~
gross margin|Biên lợi nhuận gộp|Revenue minus cost of goods sold, usually shown as a percentage of revenue → ~
ebitda|Lợi nhuận trước lãi vay, thuế và khấu hao|Earnings before interest, tax, depreciation and amortisation; a measure of operating profit → ~
fixed cost|Chi phí cố định|A cost that stays the same when production volume changes, such as rent → ~
variable cost|Chi phí biến đổi|A cost that rises and falls with production volume, such as material → ~
break-even point|Điểm hòa vốn|The sales volume at which total revenue equals total cost, so profit is zero → ~
budget|Ngân sách|A financial plan of expected revenue and costs for a coming period → ~
variance analysis|Phân tích chênh lệch|Comparing actual results with budget and explaining the difference → ~
capex|Chi phí đầu tư|Capital expenditure: money spent on long-term assets such as machines and buildings → ~
opex|Chi phí hoạt động|Operating expenditure: the day-to-day cost of running the business → ~
depreciation|Khấu hao|Spreading the cost of an asset over its useful life → ~
return on investment|Tỉ suất hoàn vốn đầu tư|The gain from an investment divided by its cost → ~
payback period|Thời gian hoàn vốn|The time needed for the savings or profit from an investment to repay its cost → ~
working capital|Vốn lưu động|Current assets minus current liabilities; the money tied up in inventory and receivables less payables → ~
cash flow|Dòng tiền|The money moving into and out of a business over a period → ~
standard cost|Giá thành định mức|The planned cost of making one unit, used to value inventory and measure variances → ~
overhead|Chi phí chung|Indirect costs that cannot be traced to one product, such as utilities and supervision → ~
`,
technology: `
artificial intelligence|Trí tuệ nhân tạo|Computer systems that perform tasks which normally need human intelligence, such as understanding language, recognising patterns and making predictions → ~
machine learning|Học máy|A branch of AI where a model learns patterns from data instead of following rules written by a programmer → ~
generative ai|AI tạo sinh|AI that creates new content such as text, images or code, based on patterns learned from large amounts of data → ~
large language model|Mô hình ngôn ngữ lớn|A model trained on very large amounts of text that can read, summarise and write language, for example the model behind a chat assistant → ~
prompt|Câu lệnh, yêu cầu đưa cho AI|The instruction or question given to an AI model; clearer context and examples usually give better answers → ~
hallucination|AI bịa thông tin|When an AI model gives an answer that sounds confident but is false or invented → ~
training data|Dữ liệu huấn luyện|The examples a model learns from; its quality and coverage limit how good the model can be → ~
ai agent|Tác tử AI|An AI system that can plan steps and use tools, such as search or files, to finish a task with little supervision → ~
retrieval-augmented generation|Sinh câu trả lời có truy xuất tài liệu|A method where the AI first looks up relevant company documents and then answers using them, which reduces invented answers → ~
predictive maintenance|Bảo trì dự đoán|Using sensor and machine data to predict a failure before it happens, so repair is planned instead of urgent → ~
computer vision|Thị giác máy tính|AI that interprets images or video, for example to detect defects on a production line → ~
human in the loop|Con người kiểm duyệt trong quy trình AI|A design where a person reviews or approves AI output before a critical decision is made → ~
dashboard|Bảng điều khiển số liệu|A screen that shows the key numbers of a process at a glance and is updated regularly → ~
demand forecasting|Dự báo nhu cầu|Estimating future customer demand from history and other signals, as the basis for production and purchasing plans → ~
data quality|Chất lượng dữ liệu|How accurate, complete and timely data is; poor data gives poor analysis and poor AI results → ~
`,
everyday: `
key performance indicator|Chỉ số đo lường hiệu quả chính|A measure that shows how well a process or team is achieving an important objective → ~
sqdc|An toàn, chất lượng, giao hàng, chi phí|Safety, quality, delivery, cost: the usual order of priorities and daily measures in a plant → ~
delegation|Ủy quyền|Giving a team member the responsibility and authority for a task while remaining accountable for the result → ~
succession planning|Kế hoạch kế nhiệm|Identifying and developing people who can take over key roles → ~
span of control|Tầm hạn quản lý|The number of people who report directly to one manager → ~
stakeholder|Bên liên quan|A person or group that affects or is affected by a decision or project → ~
change management|Quản lý sự thay đổi|A structured approach to helping people adopt a new way of working → ~
balanced scorecard|Thẻ điểm cân bằng|A set of measures covering finance, customers, internal processes and learning → ~
hoshin kanri|Triển khai chiến lược Hoshin|A method for breaking company strategy into aligned annual goals at every level → ~
swot analysis|Phân tích SWOT|A review of strengths, weaknesses, opportunities and threats → ~
business case|Đề án kinh doanh|A document that justifies an investment by comparing its costs, benefits and risks → ~
accountability|Trách nhiệm giải trình|Being answerable for a result, whether or not you did the work yourself → ~
escalation|Báo cáo vượt cấp|Raising an issue to a higher level when it cannot be solved at the current level in time → ~
corporate governance|Quản trị công ty|The rules and structures by which a company is directed and controlled, including the board and reporting duties → ~
organisational culture|Văn hóa tổ chức|The shared values and habits that shape how people in a company behave → ~
tiered daily management|Họp điều hành hằng ngày theo cấp|Short daily meetings at each level that pass problems upward quickly → ~
`,
};
~~~~
hearth
