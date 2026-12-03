# AA Design – aa-design.vn

Website giới thiệu AA Design. Next.js 16 (App Router), React 19, TypeScript, SCSS modules, hai ngôn ngữ `vi` (mặc định, không có tiền tố URL) và `en` (`/en/...`).

## Yêu cầu

- Node 24 (xem `.nvmrc`; Vercel dùng `engines.node`)
- npm (dùng `package-lock.json`, không dùng yarn/pnpm)

## Chạy dự án

```bash
npm ci          # cài đúng phiên bản trong lockfile
npm run dev     # http://localhost:3000
npm run lint    # ESLint (next lint đã bị gỡ từ Next 16)
npm run build   # build production
npm start       # chạy bản build
npm run format  # Prettier cho src/, scripts/ và các file *.mjs ở gốc
```

Hook pre-commit chạy `npm run lint && npm run build`.

## Kiểm tra SEO

`scripts/check-seo.mjs` đọc `/sitemap.xml` của một site đang chạy và kiểm tra từng trang: status 200, canonical, hreflang vi/en/x-default, một `<h1>`, `lang`, link sang ngôn ngữ kia, JSON-LD hợp lệ, không có nội dung bị ẩn bằng `opacity:0`, title/description không trùng.

```bash
npm run build && npm start
node scripts/check-seo.mjs http://localhost:3000
```

## Biến môi trường

Đặt trong `.env.local` (không commit; mẫu ở `.env.example`) và trong Vercel → Project Settings → Environment Variables.

### Công khai (`NEXT_PUBLIC_*`)

Nằm trong bundle trình duyệt, không đặt bí mật ở đây.

| Biến                                   | Mặc định               | Dùng cho                                         |
| -------------------------------------- | ---------------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | `https://aa-design.vn` | canonical, hreflang, sitemap                     |
| `NEXT_PUBLIC_LINK_S3`                  | rỗng                   | origin CDN ảnh (không có `/` cuối); rỗng = ảnh lấy từ `public/` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | rỗng                   | thẻ xác minh Google Search Console               |

### Chỉ ở server

| Biến                | Mặc định | Dùng cho                                                                                              |
| ------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY` | rỗng     | trợ lý chat (`/api/chat`, Claude API); rỗng = khung chat báo "trợ lý đang bận". Kiến thức của bot lấy từ `src/content`, sửa nội dung trang là bot cập nhật theo |

## Cấu trúc

```
src/
  app/
    [locale]/         layout gốc theo ngôn ngữ + các trang (home, profile, services,
                      construction, construction/[slug], contact)
    global-not-found.tsx  trang 404 song ngữ
    sitemap.ts        /sitemap.xml (hreflang + ảnh)
  components/         layout/ (Header, Footer, LanguageSwitch, ...), ui/ (Button, SectionHead, Parallax)
  features/           section theo trang: home/, projects/, shared/ (CTA, quy trình, FAQ, số liệu)
  lib/                i18n, dictionary, seo, projects, project-seo, images, gsap
  content/            static-content.json (dự án), project-content.json (mô tả dự án),
                      locales/vi.json + en.json, site.ts (điện thoại, Zalo, email), testimonials.json
  styles/             _tokens.scss (màu, khoảng cách, breakpoint), globals.scss
public/               ảnh, robots.txt, llms.txt
scripts/              check-seo.mjs
```

URL tiếng Việt không có tiền tố: `next.config.mjs` rewrite `/x` → `/vi/x` (nội bộ) và redirect 308 `/vi/x` → `/x`. Không thêm `loading.tsx` phía trên các trang: khi đó trang 404 sẽ trả status 200.

Nội dung từng dự án (mô tả, phong cách, vật liệu, điểm nhấn, diện tích, năm) nằm trong `src/content/project-content.json`; `CONTENT_TODO.csv` là bản cùng nội dung để chủ trang duyệt và sửa.

## Deploy

Site chạy trên Vercel, deploy tự động khi push (không còn CI riêng hay EC2/pm2). Vercel lấy Node từ `engines.node` trong `package.json` (hiện `24.x`) và tự chạy `npm install` + `next build`. Đặt các biến `NEXT_PUBLIC_*` ở mục Biến môi trường (cho Production + Preview) trong Project Settings → Environment Variables. Vì Next 16 không lint lúc build, hãy chạy `npm run lint` (hook pre-commit đã làm việc này) trước khi push.
