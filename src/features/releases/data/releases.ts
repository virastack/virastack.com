import type { AcademyBadgeKind } from "@/constants/academy-badge.constants";
import { brandPalettes } from "@/config/brand-palettes.config";
import {
  ECOSYSTEM_LOCALES,
  type EcosystemId,
  type EcosystemLocale,
} from "@/config/ecosystem.config";

import { isOneOf } from "@/helpers/is-one-of";

export type ReleaseCopy = {
  title: string;
  /** One sentence shown on the closed card. */
  summary: string;
  whatChanged: string;
  why: string;
  migration?: string;
};

export type Release = {
  /** Stable anchor of the note (`/releases#id`); never change it once published. */
  id: string;
  /** ISO date of the release. */
  date: string;
  /** Drafts show up in development only, so placeholder notes never reach production. */
  draft?: boolean;
  /** One note can cover several products, since one decision often affects more than one. */
  products: readonly { id: EcosystemId; version: string }[];
  sources: readonly { title: string; url: string }[];
  /** Public commits behind the note, linked on its page. */
  commits?: readonly { repo: string; hash: string; title: string }[];
  /** One block per technology, labeled with its badge. */
  migrationCode?: readonly { kind: AcademyBadgeKind; code: string }[];
  /** Images shown under the summary, one file per language, e.g. how a CLI looked in this version. */
  images?: readonly ReleaseImage[];
  copy: Record<EcosystemLocale, ReleaseCopy>;
};

export type ReleaseImage = {
  /** A file under `public/<product>/releases/`, one per language. Not under `/releases`: the version route matches it. */
  src: Record<EcosystemLocale, string>;
  alt: Record<EcosystemLocale, string>;
  /** Size of the files in pixels, so the page reserves the space before they load. */
  width: number;
  height: number;
};

const releases: readonly Release[] = [
  {
    id: "ai-2-3-0",
    date: "2026-12-12",
    products: [{ id: "ai", version: "2.3.0" }],
    sources: [
      { title: "Data Security (Next.js)", url: "https://nextjs.org/docs/app/guides/data-security" },
      {
        title: "Backend for Frontend (Next.js)",
        url: "https://nextjs.org/docs/app/guides/backend-for-frontend",
      },
      {
        title: "Server Functions (TanStack Start)",
        url: "https://tanstack.com/start/latest/docs/framework/react/guide/server-functions",
      },
      {
        title: "Import Protection (TanStack Start)",
        url: "https://tanstack.com/start/latest/docs/framework/react/guide/import-protection",
      },
    ],
    commits: [
      {
        repo: "virastack/ai",
        hash: "8c788cf46c020f1e462aa76c40c4f533acffd58c",
        title: "Define features, add server/ folders and server-side auth",
      },
    ],
    copy: {
      en: {
        title: "What a feature is, and a place for server code",
        summary:
          "The rules now define a feature as one business domain and add server/ folders, so agents stop packing a whole app into one feature.",
        whatChanged:
          '- **What a feature is:** One business domain, named after its entity (`users`, `projects`) or its capability (`auth`, `billing`). A page is not a feature: routes compose features. A query belongs to the feature of the entity it returns. Page and layer names such as `dashboard`, `home` and `common` are banned.\n- **`server/` folders:** `features/<feature>/server/` for a feature\'s server code and `src/server/` for shared clients built with secrets (database, cache, auth, API) and session helpers, with no queries or business logic. Files end in `.server.ts`. On [Next.js](badge:nextjs) they also start with `import "server-only"`; on [TanStack Start](badge:tanstack-start) import protection keeps them out of the client bundle.\n- **`lib/` is browser-safe:** A file that reads a secret, the database, cookies or request headers moves to `server/`. A library with a browser and a server client gets one file in each.\n- **Database:** With its own database, the client and every query live only in `server/`. With an external API, the api layer calls it, or `server/` does when the call needs the session.\n- **Auth:** `src/lib/api.ts` reads only browser state. Server-side auth uses a second `createApi` instance in `src/server/api.server.ts` that forwards only the auth cookie or token. Auth never goes in per-call `headers`, and tokens never enter a `queryKey`.\n- **[Next.js](badge:nextjs):** Server Components call `server/` directly, never their own Route Handlers, and prefetch with a `server/` function as `queryFn`. Server Actions call `server/` instead of querying the database.\n- **[TanStack Start](badge:tanstack-start):** Server functions live in `*.functions.ts` files in `api/`. Their handlers call `server/` and read the request with `getRequest()` or `getRequestHeader()`.',
        why: '- **One giant feature:** In a large project built with the rules, the agent put the whole app into one feature. The rules never said what a feature is, and "features never import each other" made one big feature the easiest path.\n- **No place for server code:** There was no folder for shared server code, so server files stayed inside the feature, and server-only files sat in `lib/` next to code that runs in the browser.\n- **Following the frameworks:** [Next.js](badge:nextjs) recommends a server-only data access layer and fetching in Server Components from the source, not through Route Handlers. [TanStack Start](badge:tanstack-start) recommends `*.functions.ts` and `*.server.ts` files and blocks `*.server.*` files from the client bundle.\n- **Limits:** We checked the rules against the framework docs and with the package tests. We have not yet built a large project with them to see whether agents split features as intended.',
        migration:
          "**Run `npx @virastack/ai init` to update the rules.** Your code keeps working. To follow the new rules in an existing project, move server-only files from `src/lib/` to `src/server/` with the `.server.ts` suffix, and split a feature that holds more than one domain.",
      },
      tr: {
        title: "Feature'ın tanımı ve sunucu kodu için bir yer",
        summary:
          "Kurallar artık feature'ı tek bir iş alanı olarak tanımlıyor ve server/ klasörleri ekliyor; agent'lar artık tüm uygulamayı tek bir feature'a toplamıyor.",
        whatChanged:
          "- **Feature nedir:** Tek bir iş alanı; adını entity'sinden (`users`, `projects`) ya da yeteneğinden (`auth`, `billing`) alır. Sayfa feature değildir: route'lar feature'ları birleştirir. Bir sorgu, döndürdüğü entity'nin feature'ına aittir. `dashboard`, `home` ve `common` gibi sayfa ve katman adları yasak.\n- **`server/` klasörleri:** Feature'ın sunucu kodu için `features/<feature>/server/`, secret ile kurulan paylaşılan client'lar (veritabanı, cache, auth, API) ve session yardımcıları için `src/server/`; burada sorgu ve iş mantığı olmaz. Dosyalar `.server.ts` ile biter. [Next.js](badge:nextjs)'te ayrıca `import \"server-only\"` ile başlar; [TanStack Start](badge:tanstack-start)'ta import protection onları client bundle'ının dışında tutar.\n- **`lib/` tarayıcıda güvenle çalışır:** Secret, veritabanı, cookie ya da request header okuyan dosya `server/`'a taşınır. Hem tarayıcı hem sunucu client'ı olan kütüphane her biri için ayrı bir dosya alır.\n- **Veritabanı:** Projenin kendi veritabanı varsa client ve tüm sorgular yalnızca `server/` içinde durur. Dış API'yi api katmanı çağırır; çağrı session gerektiriyorsa `server/` çağırır.\n- **Auth:** `src/lib/api.ts` yalnızca tarayıcıdaki durumu okur. Sunucu tarafında auth, `src/server/api.server.ts` içindeki ikinci bir `createApi` ile yapılır ve yalnızca auth cookie'sini ya da token'ı iletir. Auth asla çağrı başına `headers` ile geçirilmez, token asla `queryKey`'e girmez.\n- **[Next.js](badge:nextjs):** Server Component'ler `server/`'ı doğrudan çağırır, kendi Route Handler'larını asla çağırmaz; prefetch'te `queryFn` olarak `server/` fonksiyonu kullanılır. Server Action'lar veritabanını sorgulamak yerine `server/`'ı çağırır.\n- **[TanStack Start](badge:tanstack-start):** Server function'lar `api/` içinde `*.functions.ts` dosyalarında durur. Handler'ları `server/`'ı çağırır ve request'i `getRequest()` ya da `getRequestHeader()` ile okur.",
        why: "- **Tek dev feature:** Kurallarla geliştirilen büyük bir projede agent tüm uygulamayı tek bir feature'a koydu. Kurallar feature'ın ne olduğunu söylemiyordu ve \"feature'lar birbirini import etmez\" kuralı tek büyük feature'ı en kolay yol yapıyordu.\n- **Sunucu kodu için yer yoktu:** Paylaşılan sunucu kodu için bir klasör olmadığından sunucu dosyaları feature'ın içinde kaldı; yalnızca sunucuda çalışan dosyalar da `lib/`'te tarayıcıda çalışan kodun yanında duruyordu.\n- **Framework'leri izliyoruz:** [Next.js](badge:nextjs), yalnızca sunucuda çalışan bir veri erişim katmanı ve Server Component'lerde verinin Route Handler üzerinden değil kaynağından alınmasını öneriyor. [TanStack Start](badge:tanstack-start), `*.functions.ts` ve `*.server.ts` dosyalarını öneriyor ve `*.server.*` dosyalarını client bundle'ından engelliyor.\n- **Sınırlar:** Kuralları framework dokümanlarına ve paket testlerine göre kontrol ettik. Agent'ların feature'ları beklendiği gibi bölüp bölmediğini görmek için bu kurallarla henüz büyük bir proje geliştirmedik.",
        migration:
          "**Kuralları güncellemek için `npx @virastack/ai init` çalıştır.** Kodun çalışmaya devam eder. Mevcut projede yeni kurallara uymak için yalnızca sunucuda çalışan dosyaları `.server.ts` uzantısıyla `src/lib/`'ten `src/server/`'a taşı ve birden fazla iş alanı taşıyan feature'ı böl.",
      },
    },
  },
  {
    id: "mask-2-4-0",
    date: "2026-11-16",
    products: [{ id: "mask", version: "2.4.0" }],
    sources: [],
    commits: [
      {
        repo: "virastack/form",
        hash: "c1bca17b3c0fd91c85ba7cb3b0edbce9df099784",
        title: "getMaskPlaceholder and detailed IBAN error keys",
      },
    ],
    copy: {
      en: {
        title: "`getMaskPlaceholder()` and detailed IBAN error keys",
        summary:
          "Build placeholder text from a mask, and learn why an IBAN fails: country, length or checksum.",
        whatChanged:
          '- **`getMaskPlaceholder(spec)`:** Returns placeholder text from a mask: `(___) ___ __ __` for `{ preset: "phone", country: "TR" }`, `TR__ ____ ____ ____ ____ ____ __` for the Turkish IBAN. It takes what `createMask` takes, so you can pass the same schema entry you give `useViraMask`. On the root and `/server` entries.\n- **What it draws:** Every character to type is `_`. Separators and `{fixed}` parts stay as they are, optional `[...]` parts are left out. A mask that picks its pattern at runtime (`card`, `cvv`, `plate`) is read as it is for an empty field.\n- **Where it returns `undefined`:** Number, currency and date masks (`expiry` included), an unknown preset, and a mask with at most one required character, such as `fullName`.\n- **IBAN error keys:** The `iban` preset now names the reason. `iban.country`: the value does not start with two A–Z letters. `iban.length`: not the length of its country (26 for TR, 22 for DE). `iban.checksum`: the mod-97 check fails. `{ preset: "iban", country: "TR" }` fixes the country and the length, so of the new keys it only returns `iban.checksum`.\n- **`iban.invalid` is the fallback:** It stays for a character an IBAN cannot have (a letter outside A–Z) and for your own `validate` that returns `false`. `isValidIBAN` gives the same answers as before.\n- **Size:** The root entry goes from 9.95 kB to 10.07 kB (min+brotli).',
        why: '- **Placeholder:** A hand-written placeholder drifts from the mask: change the pattern and the hint under it stays the old one. The helper reads the same mask the field uses.\n- **IBAN keys:** One "invalid IBAN" message does not tell the user what to fix. A missing digit and a mistyped digit need different messages.\n- **Limits:** A country code the IBAN registry does not list is not rejected; it is checked with 15–34 characters and mod-97. National account rules (BBAN) are not checked. The hook does not set the placeholder on its own. We ran the tests in Chromium, Firefox and WebKit and in a Next.js app; we did not try other frameworks.',
        migration:
          "**If your messages map has `iban.invalid`, add the three new keys.** A wrong check digit used to return `iban.invalid` and now returns `iban.checksum`; without a message for it the user sees the raw key. Add `iban.country`, `iban.length` and `iban.checksum`, or fall back to your `iban.invalid` message for any other key that starts with `iban.`. A preset of your own that spreads `presets.iban.options` also gets the `iban.*` keys instead of `<name>.invalid`. Nothing else changes.",
      },
      tr: {
        title: "`getMaskPlaceholder()` ve ayrıntılı IBAN hata anahtarları",
        summary:
          "Maskeden placeholder metni üret; IBAN'ın neden geçersiz olduğunu öğren: ülke, uzunluk ya da kontrol hanesi.",
        whatChanged:
          '- **`getMaskPlaceholder(spec)`:** Maskeden placeholder metni döndürür: `{ preset: "phone", country: "TR" }` için `(___) ___ __ __`, Türkiye IBAN\'ı için `TR__ ____ ____ ____ ____ ____ __`. `createMask` ile aynı argümanı alır; `useViraMask`\'a verdiğin şema girdisini doğrudan verebilirsin. Kök ve `/server` girişlerinde.\n- **Ne çizer:** Yazılacak her karakter `_` olur. Ayraçlar ve `{sabit}` parçalar olduğu gibi kalır, isteğe bağlı `[...]` parçalar yazılmaz. Desenini çalışma anında seçen maskeler (`card`, `cvv`, `plate`) boş alandaki haliyle okunur.\n- **Nerede `undefined` döner:** Sayı, para ve tarih maskeleri (`expiry` dahil), bilinmeyen preset ve `fullName` gibi en fazla bir zorunlu karakteri olan maskeler.\n- **IBAN hata anahtarları:** `iban` preset\'i artık nedeni söyler. `iban.country`: değer iki A–Z harfiyle başlamıyor. `iban.length`: uzunluk ülkesine uymuyor (TR 26, DE 22). `iban.checksum`: mod-97 kontrolü tutmuyor. `{ preset: "iban", country: "TR" }` ülkeyi ve uzunluğu sabitlediği için yeni anahtarlardan yalnızca `iban.checksum` döner.\n- **`iban.invalid` yedek anahtar:** IBAN\'da olamayacak bir karakterde (A–Z dışı harf) ve `false` dönen kendi `validate` fonksiyonunda gelmeye devam eder. `isValidIBAN` eskisiyle aynı sonuçları verir.\n- **Boyut:** Kök giriş 9,95 kB\'tan 10,07 kB\'a çıktı (min+brotli).',
        why: "- **Placeholder:** Elle yazılan placeholder maskeden kopar: deseni değiştirirsin, altındaki ipucu eski kalır. Yardımcı, alanın kullandığı maskenin aynısını okur.\n- **IBAN anahtarları:** Tek bir \"geçersiz IBAN\" mesajı kullanıcıya neyi düzelteceğini söylemez. Eksik hane ile yanlış yazılmış hane ayrı mesaj ister.\n- **Sınırlar:** IBAN kayıt listesinde olmayan ülke kodu reddedilmez; 15–34 karakter ve mod-97 ile kontrol edilir. Ülkeye özgü hesap kuralları (BBAN) kontrol edilmez. Hook placeholder'ı kendisi atamaz. Testleri Chromium, Firefox ve WebKit'te ve bir Next.js uygulamasında çalıştırdık; başka framework denemedik.",
        migration:
          "**Mesaj haritanda `iban.invalid` varsa üç yeni anahtarı ekle.** Hatalı kontrol hanesi eskiden `iban.invalid` dönüyordu, artık `iban.checksum` dönüyor; mesajı yoksa kullanıcı ham anahtarı görür. `iban.country`, `iban.length` ve `iban.checksum` anahtarlarını ekle ya da `iban.` ile başlayan diğer anahtarlarda `iban.invalid` mesajına düş. `presets.iban.options`'ı yayarak kurduğun kendi preset'in de `<ad>.invalid` yerine `iban.*` anahtarlarını alır. Başka bir şey değişmez.",
      },
    },
  },
  {
    id: "start-2-2-0",
    date: "2026-11-13",
    products: [{ id: "start", version: "2.2.0" }],
    sources: [
      {
        title: "loading.js (Next.js)",
        url: "https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes",
      },
    ],
    commits: [
      {
        repo: "virastack/start",
        hash: "1a0eab15f0abf3d09a25802b2695e697fe977a12",
        title: "Install a module's pages, with --no-pages and a route check",
      },
      {
        repo: "virastack/start",
        hash: "6acb55c85179eebc30f8b8091b615d1a5f5e5a26",
        title: "Add the products module, with its pages",
      },
      {
        repo: "virastack/start",
        hash: "71dfdc5e41231e156760902a84cec335d6448c24",
        title: "Drop the root loading.tsx from the Next.js template",
      },
    ],
    migrationCode: [{ kind: "nextjs", code: "rm src/app/loading.tsx" }],
    images: [
      {
        src: {
          en: "/start/releases/products-2.2.0-en.webp",
          tr: "/start/releases/products-2.2.0-tr.webp",
        },
        alt: {
          en: "The products module's list on the Womens Bags category: a search field, a category picker, and product cards with a discount badge, brand, title, rating and price.",
          tr: "Products modülünün Womens Bags kategorisindeki listesi: arama alanı, kategori seçici ve indirim rozeti, marka, başlık, puan ve fiyat gösteren ürün kartları.",
        },
        width: 1600,
        height: 1000,
      },
    ],
    copy: {
      en: {
        title: "Modules can bring their own pages, starting with products",
        summary:
          "add installs a module's pages after checking the project's routes, --no-pages leaves them out, and the new products module comes with a list and a product page.",
        whatChanged:
          "- **Module pages:** `add` installs the pages a module brings and lists their URLs. `users`, `checkout-address` and `checkout-card` bring no page and install as before.\n- **`products` module:** A product list with search, category, sorting and pagination in the URL, and a page for each product with a gallery, details and reviews. On [Next.js](badge:nextjs) and [TanStack Start](badge:tanstack-start) the server renders the first view, a missing product answers 404, and the title, description, Open Graph tags and JSON-LD come from the data.\n- **`add --no-pages`:** Installs the feature without its pages and prints the import line. A later `add` adds the pages that are missing.\n- **Route check:** `add` stops, writing nothing, when the project already has a route at one of the module's URLs. It reads the App Router and the Pages Router on [Next.js](badge:nextjs) and file routes on [TanStack Start](badge:tanstack-start).\n- **Route tree:** On [TanStack Start](badge:tanstack-start), `add` and `remove` regenerate `src/routeTree.gen.ts`.\n- **shadcn components:** A module can bring a [shadcn/ui](badge:shadcn) component no template has, `card` for `products`. `add` installs it only when the project lacks it and never overwrites one.\n- **`remove`:** Deletes the module's pages and the folders they leave empty. A page that differs from the module's is listed first and deleted only on a yes; with `--yes` it stays.\n- **Next.js template:** The root `src/app/loading.tsx` is gone.",
        why: "- **Module pages:** A list and its product page link to each other, so the module needs URLs of its own. Before, `add` installed only the feature, and you or your agent wrote the page for your framework.\n- **Route check:** A module page next to a route that already answers the same URL leaves two routes for one address. `add` now refuses before it writes anything, and `--no-pages` keeps your own page.\n- **Route tree:** Without it, the typecheck failed right after `add` on [TanStack Start](badge:tanstack-start), until the dev server or a build rewrote the file.\n- **`loading.tsx`:** A root `loading.tsx` streams every page, and a streamed response starts with status 200. With the file, a product that does not exist answered 200; without it, 404. The page's content also stayed in a hidden element until JavaScript ran.\n- **Measured:** With Lighthouse 12 (mobile) on production builds of the four templates, the products pages scored SEO 100 and CLS 0, and performance between 85 and 92.\n- **Limits:** We tested on macOS, not on Windows, and in a project created with 2.1.1, not with 2.0.0 or 2.1.0. `products` reads DummyJSON and its images load from there unresized. `Add to cart` and the favourite button only show a toast, since there is no cart module yet.",
        migration:
          "**Nothing to do: existing projects are unchanged.**\n\n- **Adding the module:** Run `npx virastack add products` in your project.\n- **Next.js projects created before 2.2.0:** Delete the root `loading.tsx` so a product that does not exist answers 404 instead of 200. The i18n template never had the file.",
      },
      tr: {
        title: "Modüller kendi sayfalarını getirebiliyor, ilki products",
        summary:
          "add, projenin route'larını kontrol ettikten sonra modülün sayfalarını da kurar, --no-pages onları dışarıda bırakır; yeni products modülü liste ve ürün sayfasıyla gelir.",
        whatChanged:
          "- **Modül sayfaları:** `add`, modülün getirdiği sayfaları kurar ve adreslerini listeler. `users`, `checkout-address` ve `checkout-card` sayfa getirmez, eskisi gibi kurulur.\n- **`products` modülü:** Arama, kategori, sıralama ve sayfayı URL'de tutan bir ürün listesi ve her ürün için galeri, ayrıntılar ve yorumlarla bir sayfa. [Next.js](badge:nextjs) ve [TanStack Start](badge:tanstack-start)'ta ilk görünümü server render eder, olmayan ürün 404 döner; başlık, açıklama, Open Graph etiketleri ve JSON-LD veriden gelir.\n- **`add --no-pages`:** Feature'ı sayfaları olmadan kurar ve import satırını yazar. Sonradan çalıştırılan `add` eksik sayfaları ekler.\n- **Route kontrolü:** Projede modülün adreslerinden birine çıkan bir route varsa `add` hiçbir şey yazmadan durur. [Next.js](badge:nextjs)'te App Router ve Pages Router'ı, [TanStack Start](badge:tanstack-start)'ta dosya route'larını okur.\n- **Route ağacı:** [TanStack Start](badge:tanstack-start)'ta `add` ve `remove`, `src/routeTree.gen.ts` dosyasını yeniden üretir.\n- **shadcn bileşenleri:** Bir modül, hiçbir şablonda olmayan bir [shadcn/ui](badge:shadcn) bileşeni getirebilir; `products` için `card`. `add` onu yalnızca projede yoksa kurar, var olanın üzerine yazmaz.\n- **`remove`:** Modülün sayfalarını ve boş kalan klasörleri siler. Modülünkinden farklı bir sayfa önce listelenir ve yalnızca onay verirsen silinir; `--yes` ile yerinde kalır.\n- **Next.js şablonu:** Kök `src/app/loading.tsx` kaldırıldı.",
        why: "- **Modül sayfaları:** Liste ve ürün sayfası birbirine link verir, bu yüzden modülün kendi adreslerine ihtiyacı var. Önceden `add` yalnızca feature'ı kuruyordu; sayfayı framework'üne göre sen ya da agent'ın yazıyordu.\n- **Route kontrolü:** Aynı adrese zaten çıkan bir route'un yanına modül sayfası eklenirse tek adres için iki route kalır. `add` artık bir şey yazmadan önce durur; kendi sayfanı korumak için `--no-pages` var.\n- **Route ağacı:** Bu olmadan [TanStack Start](badge:tanstack-start)'ta `add` sonrası typecheck, dev server ya da build dosyayı yeniden yazana kadar düşüyordu.\n- **`loading.tsx`:** Kök `loading.tsx` her sayfayı stream eder ve stream edilen yanıt 200 durum koduyla başlar. Dosya varken olmayan bir ürün 200 döndü, dosya yokken 404. Sayfanın içeriği de JavaScript çalışana kadar gizli bir elemanda kaldı.\n- **Ölçtük:** Dört şablonun production build'lerinde Lighthouse 12 (mobil) ile products sayfaları SEO 100 ve CLS 0 aldı; performance 85 ile 92 arasında çıktı.\n- **Sınırlar:** macOS'te denedik, Windows'ta denemedik; 2.1.1 ile oluşturulmuş bir projede denedik, 2.0.0 ve 2.1.0 ile denemedik. `products` DummyJSON'u okur ve görselleri oradan boyutlandırılmadan gelir. `Add to cart` ve favori düğmesi yalnızca bildirim gösterir, çünkü henüz sepet modülü yok.",
        migration:
          "**Yapman gereken bir şey yok: mevcut projeler değişmedi.**\n\n- **Modülü eklemek:** Projende `npx virastack add products` çalıştır.\n- **2.2.0'dan önce oluşturulmuş Next.js projeleri:** Olmayan bir ürünün 200 yerine 404 dönmesi için kök `loading.tsx` dosyasını sil. i18n şablonunda bu dosya hiç yoktu.",
      },
    },
  },
  {
    id: "ai-2-2-0",
    date: "2026-11-05",
    products: [{ id: "ai", version: "2.2.0" }],
    sources: [
      { title: "NO_COLOR: disabling ANSI color output by default", url: "https://no-color.org/" },
    ],
    copy: {
      en: {
        title: "Badge, colored help and short errors in the ViraStack AI CLI",
        summary:
          "The CLI now looks like ViraStack Start: a badge with the version, colored help and errors marked in red.",
        whatChanged:
          '- **Title:** `init` and `remove` start with a "ViraStack AI" badge on the accent color ViraStack Start uses, with the version dimmed next to it.\n- **`--help`:** Headings are bold, commands and flags use the accent color. The text and its layout stay the same.\n- **Errors:** An error starts with a red `✖`. A long message keeps its first line and at most its last 8 lines, dimmed.\n- **When colors show:** Only in an interactive terminal. A non-empty `NO_COLOR` turns them off; `FORCE_COLOR` turns them on, and `0` or `false` turns them off. Pipes, CI logs and the ViraStack Start setup get plain text.',
        why: "- **Same look as Start:** The ViraStack Start CLI got a badge, colored help and short errors, while the AI CLI still printed plain text, so the two looked like different products.\n- **No dependency:** The colors are a few ANSI codes, so `@virastack/ai` still has no runtime dependencies.\n- **Limits:** We checked the output with tests and on macOS. We did not try Windows terminals or light terminal themes.",
        migration:
          "**Nothing to do.** The text of the output is the same; only its colors changed, and errors now start with `✖`. A script that matches an error message exactly should allow the `✖ ` prefix.",
      },
      tr: {
        title: "ViraStack AI CLI'da rozet, renkli yardım ve kısa hatalar",
        summary:
          "CLI artık ViraStack Start gibi görünüyor: sürümlü rozet, renkli yardım ve kırmızı işaretli hatalar.",
        whatChanged:
          "- **Başlık:** `init` ve `remove`, ViraStack Start'ın vurgu rengindeki \"ViraStack AI\" rozetiyle başlar; sürüm yanında soluk görünür.\n- **`--help`:** Başlıklar kalın, komutlar ve flag'ler vurgu renginde. Metin ve düzeni aynı kalır.\n- **Hatalar:** Hata kırmızı bir `✖` ile başlar. Uzun bir mesajın ilk satırı ve en çok son 8 satırı soluk olarak gösterilir.\n- **Renkler ne zaman görünür:** Yalnızca etkileşimli terminalde. Boş olmayan `NO_COLOR` renkleri kapatır; `FORCE_COLOR` açar, `0` ya da `false` değeri kapatır. Pipe, CI logları ve ViraStack Start kurulumu düz metin alır.",
        why: "- **Start ile aynı görünüm:** ViraStack Start CLI'ı rozet, renkli yardım ve kısa hatalar aldı; AI CLI'ı ise hâlâ düz metin yazıyordu, iki araç farklı ürünler gibi görünüyordu.\n- **Bağımlılık yok:** Renkler birkaç ANSI kodundan ibaret, bu yüzden `@virastack/ai` hâlâ hiçbir runtime bağımlılığı taşımıyor.\n- **Sınırlar:** Çıktıyı testlerle ve macOS'te denedik. Windows terminallerinde ve açık terminal temalarında denemedik.",
        migration:
          "**Yapman gereken bir şey yok.** Çıktının metni aynı; yalnızca renkleri değişti ve hatalar artık `✖` ile başlıyor. Bir hata mesajını birebir eşleyen bir betiğin varsa `✖ ` önekine izin ver.",
      },
    },
  },
  {
    id: "start-2-1-0",
    date: "2026-11-05",
    products: [{ id: "start", version: "2.1.0" }],
    sources: [],
    images: [
      {
        src: {
          en: "/start/releases/cli-2.1.0-en.webp",
          tr: "/start/releases/cli-2.1.0-tr.webp",
        },
        alt: {
          en: "Terminal output of npx virastack my-app with the 2.1.0 CLI: a ViraStack badge with the version, five steps numbered 1/5 to 5/5 with their times, the design skills on a dimmed line, and the next steps.",
          tr: "2.1.0 CLI ile npx virastack my-app terminal çıktısı: sürümlü ViraStack rozeti, 1/5'ten 5/5'e numaralı ve süreli beş adım, soluk satırda tasarım skill'leri ve sonraki adımlar.",
        },
        width: 1766,
        height: 928,
      },
    ],
    copy: {
      en: {
        title: "A shorter, clearer ViraStack Start CLI",
        summary:
          "Step counters, a ViraStack badge, colored help and short errors; projects and templates are unchanged.",
        whatChanged:
          "- **Badge and accent color:** The run starts with a ViraStack badge and the version. Step counters, spinners and highlights use the terminal's cyan, so they follow your theme.\n- **Step counters:** Each step shows `[n/total]`. A long step shows a dimmed timer, and a failed step gets a red mark.\n- **Short errors:** A failure shows its first line and the command's last 8 lines, dimmed, instead of the whole output.\n- **Design skills:** They are added one by one with progress, and their names show on a dimmed line under the step.\n- **Next steps:** Only the commands, without a frame or a docs link.\n- **Tool choices:** Short names (`mask`, `password`, `address`, `ai`) instead of package names.\n- **Colored `--help`:** Headings are bold, commands and flags cyan. `NO_COLOR` keeps it plain.\n- **Shorter run:** The telemetry notice, the selection summary and the closing line are gone. Telemetry itself is unchanged; `--telemetry-disable` turns it off.\n- **Turkish copy:** The CLI addresses you as \"sen\".",
        why: "- **Less to read:** The run printed a notice, a summary of your own choices and a closing line around the steps. Now it shows the steps and the commands you need next.\n- **Errors you can act on:** A failed install printed the whole command output. The first line and the last lines usually hold the reason.\n- **Limits:** We checked the output with tests and on macOS. We did not try Windows terminals or light terminal themes.",
        migration:
          "**Nothing to do.** Projects created with 2.0.0 are the same; only the CLI's output changed.",
      },
      tr: {
        title: "Daha kısa ve net bir ViraStack Start CLI'ı",
        summary:
          "Adım sayaçları, ViraStack rozeti, renkli yardım ve kısa hatalar; projeler ve şablonlar değişmedi.",
        whatChanged:
          "- **Rozet ve vurgu rengi:** Kurulum ViraStack rozeti ve sürümle başlar. Adım sayaçları, spinner'lar ve vurgular terminalin kendi turkuazını kullanır, böylece temana uyar.\n- **Adım sayaçları:** Her adım `[n/toplam]` gösterir. Uzun süren adımda soluk bir süre görünür, başarısız adım kırmızı işaret alır.\n- **Kısa hatalar:** Bir hata, komutun tüm çıktısı yerine ilk satırını ve son 8 satırını soluk olarak gösterir.\n- **Tasarım skill'leri:** Tek tek ve ilerlemeyle eklenir; adları adımın altında soluk bir satırda görünür.\n- **Sonraki adımlar:** Çerçeve ve doküman linki olmadan yalnızca komutlar.\n- **Araç seçimi:** Paket adları yerine kısa adlar (`mask`, `password`, `address`, `ai`).\n- **Renkli `--help`:** Başlıklar kalın, komutlar ve flag'ler turkuaz. `NO_COLOR` düz bırakır.\n- **Daha kısa kurulum:** Telemetri bildirimi, seçim özeti ve kapanış satırı kaldırıldı. Telemetri aynı şekilde çalışıyor; `--telemetry-disable` ile kapatabilirsin.\n- **Türkçe metinler:** CLI artık \"sen\" diye hitap ediyor.",
        why: "- **Daha az okuma:** Kurulum, adımların etrafında bir bildirim, kendi seçimlerinin özeti ve bir kapanış satırı yazıyordu. Artık adımları ve sonra çalıştıracağın komutları gösteriyor.\n- **İşe yarayan hatalar:** Başarısız bir kurulum komutun tüm çıktısını yazıyordu. Sebep çoğu zaman ilk satırda ve son satırlarda.\n- **Sınırlar:** Çıktıyı testlerle ve macOS'te denedik. Windows terminallerinde ve açık terminal temalarında denemedik.",
        migration:
          "**Yapman gereken bir şey yok.** 2.0.0 ile oluşturulan projeler aynı; yalnızca CLI'ın çıktısı değişti.",
      },
    },
  },
  {
    id: "password-1-2-0",
    date: "2026-11-05",
    products: [{ id: "password", version: "1.2.0" }],
    sources: [],
    copy: {
      en: {
        title: "Password follows NIST more closely, and binds to React Hook Form",
        summary:
          "Whole-password checks, a length-based level, an mfa preset, a React Hook Form binding and a leaked password check in validatePassword.",
        whatChanged:
          '- **Whole-password comparison:** `forbidden` values and the `blocklist` are compared with the whole password after removing digits, symbols, leetspeak and repetition. "ali1990" still fails for the name Ali; "kalitelibirsabahkahvesi" no longer does.\n- **Level by length:** A valid password is `fair` at the minimum, `good` from 5 characters more and `strong` from 10 more. Uppercase letters, digits and symbols no longer raise it.\n- **Repetition:** Runs such as "aaaabbbbccccdddd" are rejected.\n- **`useViraPassword(form, schema)`:** The same hook binds to React Hook Form like `useViraMask(form, schema)`: it registers the password and confirm fields and re-checks them against each other; no `value`, `deps` or `trigger`. `useViraPassword()` without a form works as before.\n- **`mfa` preset:** 8 characters for a password used with a second factor. `legacy` is deprecated.\n- **`normalization` option:** NFKC by default, or NFC as NIST recommends.\n- **`validatePassword(..., { pwned })`:** The policy and Have I Been Pwned in one call.',
        why: 'Searching the password for a user\'s name rejected ordinary Turkish words that contain short names like "ali" or "can", and a level that rose with uppercase letters and digits brought composition rules back through the meter. NIST SP 800-63B-4 asks for neither.',
      },
      tr: {
        title: "Password NIST'e daha yakından uyuyor ve React Hook Form'a bağlanıyor",
        summary:
          "Parolanın tamamına bakan kontroller, uzunluğa göre seviye, mfa şablonu, React Hook Form bağlantısı ve validatePassword içinde sızıntı kontrolü.",
        whatChanged:
          '- **Parolanın tamamı karşılaştırılır:** `forbidden` değerleri ve `blocklist`, rakam, sembol, leetspeak ve tekrar çıkarıldıktan sonra parolanın tamamıyla karşılaştırılır. Ali adı için "ali1990" yine reddedilir; "kalitelibirsabahkahvesi" artık reddedilmez.\n- **Uzunluğa göre seviye:** Geçerli bir parola en az uzunlukta `fair`, 5 karakter fazlasıyla `good`, 10 karakter fazlasıyla `strong` olur. Büyük harf, rakam ve sembol seviyeyi artırmaz.\n- **Tekrar:** "aaaabbbbccccdddd" gibi diziler reddedilir.\n- **`useViraPassword(form, schema)`:** Aynı hook `useViraMask(form, schema)` gibi React Hook Form\'a bağlanır: parola ve tekrar alanlarını kaydeder ve birbirine göre yeniden kontrol eder; `value`, `deps` veya `trigger` gerekmez. Formsuz `useViraPassword()` eskisi gibi çalışır.\n- **`mfa` şablonu:** İkinci faktörle kullanılan parola için 8 karakter. `legacy` kullanımdan kalkıyor.\n- **`normalization` seçeneği:** Varsayılan NFKC, ya da NIST\'in önerdiği NFC.\n- **`validatePassword(..., { pwned })`:** Politika ve Have I Been Pwned tek çağrıda.',
        why: 'Parolanın içinde kullanıcı adı aramak, "ali" veya "can" gibi kısa adları içeren sıradan Türkçe kelimeleri reddediyordu; büyük harf ve rakamla artan seviye de bileşim kurallarını göstergeden geri getiriyordu. NIST SP 800-63B-4 ikisini de istemiyor.',
      },
    },
  },
  {
    id: "mask-2-3-0",
    date: "2026-11-05",
    products: [{ id: "mask", version: "2.3.0" }],
    sources: [],
    copy: {
      en: {
        title: "Test data with `@virastack/mask/testing`, and a plate preset",
        summary:
          "Generate valid TCKNs and IBANs for tests and seed data, and check Turkish registration plates against the official regulation.",
        whatChanged:
          '- **New `@virastack/mask/testing` entry:** Test and seed data generators. The root and `/server` entries don\'t export them, so they never reach production bundles. No React and no `"use client"`, about 2 KB.\n- **`generateTCKN()`:** A TCKN that passes `isValidTCKN`. No list is kept; every number is made on the spot.\n- **`generateIBAN(country, { bank })`:** Turkish IBANs follow the national layout with a bank from `turkishBanks`; `bank: "0062"` picks Garanti. Every country in the IBAN registry works, with a digits-only account part that passes `isValidIBAN`.\n- **`seed` option:** An integer seed gives the same value on every run and platform, so snapshots and seed data stay stable.\n- **`plate` preset and `isValidPlate()`:** Shows `34 ABC 123`, stores `34ABC123`. Province code 01–81, then 1 letter and 4–5 digits, 2 letters and 3–4 digits, or 3 letters and 2–3 digits, from article 34 of the vehicle registration regulation. Name plates and special plates are not checked.\n- **Smaller bank-only bundles:** Importing only `getTurkishBank` no longer pulls in every preset; it drops from 2.3 KB to under 1 KB.',
        why: "Tests and seed scripts kept copying the same few example numbers, and a hand-made TCKN or IBAN usually fails the checksum. A generated value can belong to a real person or account, so the generators are for tests and seed data only.",
      },
      tr: {
        title: "`@virastack/mask/testing` ile test verisi ve plaka preset'i",
        summary:
          "Test ve seed verisi için geçerli TCKN ve IBAN üret; tescil plakalarını resmî yönetmeliğe göre doğrula.",
        whatChanged:
          "- **Yeni `@virastack/mask/testing` girişi:** Test ve seed verisi üreteçleri. Kök ve `/server` girişleri bunları export etmez, üretim bundle'ına girmezler. React ve `\"use client\"` yok, boyutu yaklaşık 2 KB.\n- **`generateTCKN()`:** `isValidTCKN` kontrolünü geçen bir TCKN. Liste tutulmaz, her numara anında üretilir.\n- **`generateIBAN(country, { bank })`:** Türk IBAN'ları `turkishBanks` listesinden bir bankayla ulusal düzene uyar; `bank: \"0062\"` Garanti'yi seçer. IBAN kaydındaki her ülke çalışır; hesap kısmı yalnızca rakamdır ve `isValidIBAN` kontrolünü geçer.\n- **`seed` seçeneği:** Tam sayı bir seed her çalıştırmada ve platformda aynı değeri verir; snapshot'lar ve seed verisi değişmez.\n- **`plate` preset'i ve `isValidPlate()`:** `34 ABC 123` gösterir, `34ABC123` saklar. İl kodu 01–81, ardından 1 harf ve 4–5 rakam, 2 harf ve 3–4 rakam ya da 3 harf ve 2–3 rakam; tescil yönetmeliğinin 34. maddesine göre. Ad, soyad veya unvan plakaları ve özel tahsisli plakalar kontrol edilmez.\n- **Daha küçük banka bundle'ı:** Yalnızca `getTurkishBank` import edildiğinde preset'ler artık bundle'a girmiyor; 2.3 KB'tan 1 KB'ın altına iniyor.",
        why: "Test ve seed betikleri hep aynı birkaç örnek numarayı kopyalıyordu; elle yazılan TCKN ya da IBAN da çoğu zaman kontrol hanesine takılıyor. Üretilen değer gerçek bir kişiye ya da hesaba denk gelebileceği için üreteçler yalnızca test ve seed verisi içindir.",
      },
    },
  },
  {
    id: "mask-2-2-0",
    date: "2026-11-02",
    products: [{ id: "mask", version: "2.2.0" }],
    sources: [],
    commits: [
      {
        repo: "virastack/form",
        hash: "ea6406eb764c7e819a08a724ece2306c40f0597b",
        title: "Add the fullName preset",
      },
      {
        repo: "virastack/form",
        hash: "2bb15e5234e5e1f513b09c558f0cc76b82ab6fc1",
        title: "Clamp a negative max on blur",
      },
      {
        repo: "virastack/form",
        hash: "c263334c2d2af87e51067ae1f3fe6506f978d28a",
        title: "Keep Turkish phone value and display in sync",
      },
    ],
    copy: {
      en: {
        title: "`fullName` preset for name fields",
        summary: "Name and card holder fields now accept only letters and single spaces.",
        whatChanged:
          '- **`fullName` preset:** Letters of any language and single spaces, starting with a letter, 70 characters at most. It sets `autoComplete: "name"`.\n- **Card holder name:** Use `{ preset: "fullName", autoComplete: "cc-name" }`.\n- **Hyphen and apostrophe:** They are not accepted by default. To allow them, spread `presets.fullName.options` into `definePreset` with your own `n` token.\n- **Negative `max` fix:** With `signed: true` and `max: -5`, typing `-10` gave `-50`. A negative `max` now applies on blur, and `parseMasked` returns `number.max` for `-3` instead of changing it to `-5`. A `max` of zero or above works as before.\n- **Turkish phone fix:** Pasting `0905551234567` into `{ preset: "phone", country: "TR" }` showed `(905) 551 23 45`, and the value did not match the display. It now gives `(555) 123 45 67`.',
        why: "Mask 2.0 removed the `alpha` preset, so every name field needed its own pattern. The card form in the Start `checkout-card` module needed this first.",
      },
      tr: {
        title: "Ad alanları için `fullName` preset'i",
        summary:
          "Ad soyad ve kart üzerindeki ad alanları artık yalnızca harf ve tek boşluk kabul ediyor.",
        whatChanged:
          '- **`fullName` preset\'i:** Her dilden harf ve tek boşluk kabul eder, harfle başlar, en çok 70 karakterdir. `autoComplete: "name"` ayarlar.\n- **Kart üzerindeki ad:** `{ preset: "fullName", autoComplete: "cc-name" }` kullan.\n- **Tire ve apostrof:** Varsayılan olarak kabul edilmez. İzin vermek için `presets.fullName.options` değerini kendi `n` token\'ınla `definePreset` içine aktar.\n- **Negatif `max` düzeltmesi:** `signed: true` ve `max: -5` iken `-10` yazınca `-50` oluyordu. Negatif `max` artık alan terk edilince uygulanıyor; `parseMasked` de `-3` değerini `-5`\'e çevirmek yerine `number.max` hatası döndürüyor. Sıfır ve üstü `max` değerleri eskisi gibi çalışıyor.\n- **Türkçe telefon düzeltmesi:** `{ preset: "phone", country: "TR" }` alanına `0905551234567` yapıştırınca `(905) 551 23 45` görünüyor, değer de ekranla uyuşmuyordu. Artık `(555) 123 45 67` oluyor.',
        why: "Mask 2.0'da `alpha` preset'i kaldırılmıştı, bu yüzden her ad alanı kendi pattern'ini yazmak zorundaydı. İlk ihtiyaç Start `checkout-card` modülündeki kart formunda çıktı.",
      },
    },
  },
  {
    id: "start-2-0-0",
    date: "2026-11-03",
    products: [{ id: "start", version: "2.0.0" }],
    sources: [
      {
        title: "Announcing TypeScript 7.0",
        url: "https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/",
      },
      { title: "Version Support (ESLint)", url: "https://eslint.org/version-support" },
      { title: "pnpm 11", url: "https://github.com/pnpm/pnpm/releases/tag/v11.0.0" },
      { title: "pnpm 12", url: "https://github.com/pnpm/pnpm/releases/tag/v12.0.0" },
      {
        title: "2.x → 3.x (Mock Service Worker)",
        url: "https://mswjs.io/docs/migrations/2.x-to-3.x",
      },
      {
        title: "Project Structure (Bulletproof React)",
        url: "https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md",
      },
      {
        title: "Problem Details for HTTP APIs (RFC 9457)",
        url: "https://www.rfc-editor.org/rfc/rfc9457.html",
      },
      {
        title: "Query Retries (TanStack Query)",
        url: "https://tanstack.com/query/latest/docs/framework/react/guides/query-retries",
      },
      {
        title: "Installation (React Compiler)",
        url: "https://react.dev/learn/react-compiler/installation",
      },
      {
        title: "reactCompiler (Next.js)",
        url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler",
      },
      {
        title: "generateMetadata (Next.js)",
        url: "https://nextjs.org/docs/app/api-reference/functions/generate-metadata#merging",
      },
      {
        title: "Managing Multi-Regional and Multilingual Sites (Google)",
        url: "https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites",
      },
      {
        title: "Getting Started (shadcn/ui registry)",
        url: "https://ui.shadcn.com/docs/registry/getting-started",
      },
      { title: "Test Cards (iyzico)", url: "https://docs.iyzico.com/en/add-ons/test-cards" },
    ],
    copy: {
      tr: {
        title: "Yeni başlangıç sayfası, eklenip kaldırılabilen modüller ve güncel araçlar",
        summary:
          "Yeni projeler kısa bir başlangıç sayfasıyla kuruluyor, hazır modüller tek komutla eklenip kaldırılıyor; API katmanı ve araç sürümleri yenilendi, dört paket yöneticisi destekleniyor, Node aralığı yükseldi.",
        whatChanged: `- **Başlangıç sayfası:** Landing kalktı. Yerine sonraki adımları ve kullandığın stack'i sürümleriyle gösteren kısa bir sayfa geldi. Marka logosu font indirmeden inline SVG olarak çiziliyor.
- **\`virastack add <modül>\`:** \`users\`, \`checkout-address\` ve \`checkout-card\` modüllerini \`virastack.com/r\` registry'sinden dört template'e de kurar. Yalnızca feature kurar, sayfa oluşturmaz: CLI import satırını yazar, modülün sayfası framework'üne ve sayfa yoluna göre prompt ve manuel adımlar verir. \`init\` modül kurmaz; başlangıç sayfası hazır modüllere yönlendirir. i18n'de çeviriler \`src/messages\` içine birleştirilir; çakışma varsa hiçbir dosya değişmez.
- **\`checkout-address\`:** Teslimat ve fatura adresi seçimi, popup'ta ekleme ve düzenleme. Form \`@virastack/address\` ve \`@virastack/mask\` kullanır.
- **\`checkout-card\`:** Kayıtlı kart seçimi ve yeni kart formu. Kart numarası ve CVV network'e çıkmaz; POST yalnızca dummy token, marka, son dört hane, son kullanma tarihi ve adı taşır.
- **\`virastack remove <modül>\`:** Modülün dosyalarını, boş kalan klasörlerini ve çevirilerini siler, paketleri bırakır. Değiştirdiğin dosyalar varsa silmeden önce sorar.
- **API katmanı:** \`api.ts\` içinde \`api.get(path, { schema })\` yanıtı doğrular ve tipi çıkarır. \`ApiError.kind\` hatayı \`http\`, \`network\`, \`timeout\` ve \`parse\` olarak ayırır. \`createApi({ baseUrl, getHeaders })\` ile auth başlıkları yalnızca kendi API'ne gider. Varsayılan zaman aşımı 10 saniye.
- **[React](badge:react) Compiler:** [Next.js](badge:nextjs) ve [TanStack Start](badge:tanstack-start) template'lerinin ikisinde de açık. [Next.js](badge:nextjs) tarafında artık yalnızca production'da değil.
- **Araçlar:** [ESLint](badge:eslint) 10, MSW 3, [Vitest](badge:vitest) 5 ve [pnpm](badge:pnpm) 12. \`tsc\` [TypeScript](badge:typescript) 7 ile, \`typescript-eslint\` ve \`next build\` [TypeScript](badge:typescript) 6 ile çalışır.
- **[Prettier](badge:prettier):** Varsayılanlar \`semi: false\` ve \`trailingComma: "none"\`. Dört template'te aynı \`.prettierrc\` var.
- **SEO:** Başlangıç sayfasında canonical var, \`APP_URL\` yoksa production'da uyarı çıkar, kökteki sabit \`og:url\` kalktı. [Next.js](badge:nextjs) \`X-Powered-By\` başlığını göndermez.
- **Paket yöneticileri:** [npm](badge:npm), Yarn, bun ve [pnpm](badge:pnpm) destekleniyor. \`init\`, \`ci.yml\` ve husky hook'larını seçtiğin paket yöneticisine göre yazar, gereken ayar dosyasını ekler.
- **i18n:** Varsayılan dil \`/\` adresinde, diğer dil \`/tr\` altında. Dili yalnızca URL belirler, otomatik yönlendirme yok; \`hreflang\` etiketleri geliyor.
- **shadcn:** Dört template'e \`components.json\` eklendi, \`shadcn add\` kurulu projede hazır çalışır.
- **Layout shift:** [TanStack Start](badge:tanstack-start) template'lerinde Inter için metriği eşlenmiş fallback ve preload var.`,
        why: `- **Landing:** Kullanıcının ilk silmek zorunda kaldığı bir pazarlama sayfasıydı ve bir sonraki adımı göstermiyordu.
- **Modüller registry'de:** Template yalın kalıyor, modül istenince ekleniyor ve kaldırılıyor. Yeni modül için CLI sürümü gerekmiyor.
- **Sayfa kurulmaması:** Hangi sayfaya gireceğine sen karar veriyorsun; iki modül aynı sayfada çakışmıyor, \`/checkout\` gibi bir sayfayı kendin birleştiriyorsun.
- **API:** Aynı [Zod](badge:zod) kalıbı tekrar ediyordu, auth yalnızca yorum satırındaydı, retry hem \`api.ts\` hem [TanStack Query](badge:tanstack-query) içinde olunca çağrı sayısı katlanıyordu.
- **Araçlar:** [ESLint](badge:eslint) 9 artık desteklenmiyor. 1.2.0 template'leri [pnpm](badge:pnpm) 11 ve 12'de kurulumda \`ERR_PNPM_IGNORED_BUILDS\` basıyordu. [TypeScript](badge:typescript) 7.0'da API yok, bu yüzden Microsoft'un önerdiği alias ile iki sürüm birlikte çalışıyor; \`tsc\` ölçümümüzde [Next.js](badge:nextjs) için 2,6 sn'den 0,51 sn'ye, [TanStack Start](badge:tanstack-start) için 2,3 sn'den 0,37 sn'ye indi.
- **Node:** Node 20 desteği bitti. \`jsdom\` gibi bağımlılıklar da daha yüksek sürüm istiyor; Yarn 1 kurulumu bu yüzden düşüyordu.
- **Paket yöneticileri:** Yalnızca [pnpm](badge:pnpm) yazan CI, diğer yöneticilerde düşüyordu. [shadcn](badge:shadcn) \`pnpm-workspace.yaml\` dosyasını görüp [npm](badge:npm) projesinde [pnpm](badge:pnpm) çalıştırıyordu, Yarn 4'te Plug'n'Play build ve lint'i bozuyordu.
- **Tek yapı:** [ViraStack](badge:virastack) AI kuralları barrel'sız yapıyı ve tek alias'ı anlatıyor; template bununla çelişmemeli. Tek yönlü import, feature silindiğinde paylaşılan kodun bozulmamasını sağlıyor.
- **SEO:** Sayfadaki \`openGraph\` kök ayarı tamamen ezdiği için sayfa bazında \`url\` senin kararın. Template'teki \`llms.txt\` ise kullanıcının sitesinde ViraStack'i anlatıyordu.
- **i18n:** [Google](badge:google) dile göre otomatik yönlendirmemeyi öneriyor.
- **Layout shift:** Inter, [TanStack Start](badge:tanstack-start) template'inde CLS 0,207'ye yol açıyordu; üç ölçümde de 0,000 oldu.
- **Sınırlar:** Windows denenmedi. Üretilen \`ci.yml\` GitHub Actions'ta çalıştırılmadı. \`api.ts\` gerçek bir üretim API'si ve auth ile denenmedi. Modüller yalnızca dummy API ve dummy veriyle çalışır; gerçek API'yi bağlamak sana kalır.`,
        migration: `**Bu sürüm mevcut projeleri değiştirmez.** Aşağıdakiler 2.0.0 ile kurulan yeni projeler için geçerli; 1.x projeni taşımak istersen bunları elle uygulaman gerekir. \`virastack add users\` 2.0.0 projelerinde denendi, eski projelerde denenmedi.

**Kırılan değişiklikler:**

- **Node:** Template'ler \`^22.22.2 || ^24.15.0 || >=26.0.0\` istiyor. Önceki taban \`>=20.9.0\`.
- **Alias:** Yalnızca \`@/*\` var. \`@/ui\`, \`@/layout\`, \`@/hooks\`, \`@/schemas\` ve \`#/*\` kalktı.
- **Barrel:** Uygulama kodunda \`index.ts\` barrel'ları kalktı, import'lar tanımlandığı dosyaya gider.
- **Tek yönlü import:** Shared klasörler feature ve route, feature'lar route import ederse [ESLint](badge:eslint) hata verir.
- **Mesajlar:** i18n mesajları \`messages/\` yerine \`src/messages/\` altında. Paraglide ayarları \`baseLocale\`, \`locales\` ve \`{locale}\` kullanıyor.
- **\`api.ts\`:** \`retry\` seçeneği kalktı, retry \`makeQueryClient\` içinde. Şema vermezsen sonuç \`unknown\`. Yanıt gelmeyen hatalarda \`status\` \`null\`, ayrım \`kind\` ile yapılır.
- **Paketler:** \`clsx\` ve \`tailwind-merge\` yerine \`cn\` paketi var. \`motion\` kalktı. [TanStack Start](badge:tanstack-start) template'lerinde nuqs yerine \`validateSearch\` kullanılıyor.
- **MSW 3:** \`onUnhandledRequest\` yerine \`onUnhandledFrame\`, import'lar \`msw/http\` üzerinden.
- **[pnpm](badge:pnpm):** \`package.json\` içindeki \`pnpm\` alanı kalktı, ayarlar \`pnpm-workspace.yaml\` ve \`allowBuilds\` ile yazılıyor.
- **Kalkan dosyalar:** \`public/llms.txt\`, \`.changeset\` ve i18n'siz [Next.js](badge:nextjs) template'inde \`proxy.ts\`.`,
      },
      en: {
        title: "New start page, modules you can add and remove, and current tooling",
        summary:
          "New projects come with a short start page, and ready modules go in and out with one command; the API layer and tool versions were refreshed, four package managers are supported, and the Node range went up.",
        whatChanged: `- **Start page:** The landing page is gone. A short page now shows the next steps and your stack with its versions. The brand logo is an inline SVG, so no font is downloaded.
- **\`virastack add <module>\`:** Installs \`users\`, \`checkout-address\` and \`checkout-card\` from the \`virastack.com/r\` registry in all four templates. It installs only the feature and creates no page: the CLI prints the import line, and the module's page gives a prompt and manual steps for your framework and page path. \`init\` installs no module; the start page points to the ready modules. With i18n, translations are merged into \`src/messages\`; if anything conflicts, no file changes.
- **\`checkout-address\`:** Choose shipping and billing addresses, and add or edit them in a popup. The form uses \`@virastack/address\` and \`@virastack/mask\`.
- **\`checkout-card\`:** Choose a saved card or add a new one. The card number and CVV stay off the network; the POST carries only a dummy token, the brand, the last four digits, the expiry and the name.
- **\`virastack remove <module>\`:** Deletes the module's files, the folders they leave empty and its translations, and keeps the packages. It asks first if you changed any of those files.
- **API layer:** In \`api.ts\`, \`api.get(path, { schema })\` validates the response and infers its type. \`ApiError.kind\` separates \`http\`, \`network\`, \`timeout\` and \`parse\` errors. With \`createApi({ baseUrl, getHeaders })\`, auth headers go only to your own API. The default timeout is 10 seconds.
- **[React](badge:react) Compiler:** On in both the [Next.js](badge:nextjs) and [TanStack Start](badge:tanstack-start) templates. On [Next.js](badge:nextjs) it is no longer production only.
- **Tools:** [ESLint](badge:eslint) 10, MSW 3, [Vitest](badge:vitest) 5 and [pnpm](badge:pnpm) 12. \`tsc\` runs on [TypeScript](badge:typescript) 7, while \`typescript-eslint\` and \`next build\` run on [TypeScript](badge:typescript) 6.
- **[Prettier](badge:prettier):** The defaults are \`semi: false\` and \`trailingComma: "none"\`. All four templates share the same \`.prettierrc\`.
- **SEO:** The start page has a canonical, a missing \`APP_URL\` warns in production, and the fixed root \`og:url\` is gone. [Next.js](badge:nextjs) no longer sends \`X-Powered-By\`.
- **Package managers:** [npm](badge:npm), Yarn, bun and [pnpm](badge:pnpm) are supported. \`init\` writes \`ci.yml\` and the husky hooks for the one you chose and adds the config file it needs.
- **i18n:** The default language lives at \`/\` and the other at \`/tr\`. Only the URL decides the language, with no automatic redirect, and \`hreflang\` tags are included.
- **shadcn:** All four templates now have \`components.json\`, so \`shadcn add\` works in a new project right away.
- **Layout shift:** [TanStack Start](badge:tanstack-start) templates use a metric-matched fallback and a preload for Inter.`,
        why: `- **Landing:** It was a marketing page you had to delete first, and it did not show the next step.
- **Modules in the registry:** The template stays small, and a module goes in and out when you want. A new module needs no CLI release.
- **No page from \`add\`:** You decide which page a module goes on, two modules do not collide on a page, and you compose a page like \`/checkout\` yourself.
- **API:** The same [Zod](badge:zod) pattern kept repeating, auth lived only in a comment, and retries in both \`api.ts\` and [TanStack Query](badge:tanstack-query) multiplied the calls.
- **Tools:** [ESLint](badge:eslint) 9 is no longer supported. The 1.2.0 templates printed \`ERR_PNPM_IGNORED_BUILDS\` during install on [pnpm](badge:pnpm) 11 and 12. [TypeScript](badge:typescript) 7.0 has no API, so both versions run side by side through the alias Microsoft recommends; in our measurement \`tsc\` went from 2.6 s to 0.51 s on [Next.js](badge:nextjs) and from 2.3 s to 0.37 s on [TanStack Start](badge:tanstack-start).
- **Node:** Node 20 support has ended. Dependencies such as \`jsdom\` also need a higher version, which is why installs failed on Yarn 1.
- **Package managers:** A CI file that only knew [pnpm](badge:pnpm) failed on the others. [shadcn](badge:shadcn) saw \`pnpm-workspace.yaml\` and ran [pnpm](badge:pnpm) in [npm](badge:npm) projects, and Plug'n'Play broke build and lint on Yarn 4.
- **One structure:** The [ViraStack](badge:virastack) AI rules describe a structure with no barrels and one alias, and the template must not contradict them. One-way imports keep shared code working when a feature is deleted.
- **SEO:** A page's \`openGraph\` replaces the root setting entirely, so a per-page \`url\` is your decision. The template's \`llms.txt\` described ViraStack on your own site.
- **i18n:** [Google](badge:google) advises against redirecting by language automatically.
- **Layout shift:** Inter caused CLS 0.207 in the [TanStack Start](badge:tanstack-start) template; it measured 0.000 in all three runs.
- **Limits:** Windows was not tried. The generated \`ci.yml\` was not run on GitHub Actions. \`api.ts\` was not tried against a real production API or real auth. Modules run only on a dummy API and dummy data; connecting your real API is your work.`,
        migration: `**This release does not change existing projects.** The items below apply to new projects created with 2.0.0; to move a 1.x project, apply them by hand. \`virastack add users\` was tried on 2.0.0 projects, not on older ones.

**Breaking changes:**

- **Node:** The templates require \`^22.22.2 || ^24.15.0 || >=26.0.0\`. The previous floor was \`>=20.9.0\`.
- **Alias:** Only \`@/*\` remains. \`@/ui\`, \`@/layout\`, \`@/hooks\`, \`@/schemas\` and \`#/*\` are gone.
- **Barrels:** \`index.ts\` barrels are gone from application code, and imports point at the defining file.
- **One-way imports:** [ESLint](badge:eslint) fails when shared folders import features or routes, or when features import routes.
- **Messages:** i18n messages moved from \`messages/\` to \`src/messages/\`. Paraglide settings use \`baseLocale\`, \`locales\` and \`{locale}\`.
- **\`api.ts\`:** The \`retry\` option is gone, and retries live in \`makeQueryClient\`. Without a schema the result is \`unknown\`. When no response arrives, \`status\` is \`null\`; use \`kind\` to tell errors apart.
- **Packages:** The \`cn\` package replaces \`clsx\` and \`tailwind-merge\`. \`motion\` is gone. [TanStack Start](badge:tanstack-start) templates use \`validateSearch\` instead of nuqs.
- **MSW 3:** \`onUnhandledFrame\` replaces \`onUnhandledRequest\`, and imports go through \`msw/http\`.
- **[pnpm](badge:pnpm):** The \`pnpm\` field in \`package.json\` is gone; settings live in \`pnpm-workspace.yaml\` with \`allowBuilds\`.
- **Removed files:** \`public/llms.txt\`, \`.changeset\` and, in the non-i18n [Next.js](badge:nextjs) template, \`proxy.ts\`.`,
      },
    },
  },
  {
    id: "ai-2-1-0",
    date: "2026-11-03",
    products: [{ id: "ai", version: "2.1.0" }],
    sources: [
      {
        title: "Best practices for Claude Code",
        url: "https://code.claude.com/docs/en/best-practices",
      },
      {
        title: "Prompting best practices (Anthropic)",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
      },
      {
        title:
          "Compound Prompt Constraints in LLM Code Generation: A Factorial Study of Format, Persona, and Urgency",
        url: "https://arxiv.org/abs/2609.03156",
      },
      {
        title:
          "The Librarian Who Refused to Code: Model-Dependent Identity Enactment in LLM Code Generation",
        url: "https://arxiv.org/abs/2607.17420",
      },
      { title: "Rules (Cursor)", url: "https://cursor.com/docs/rules" },
      {
        title: "Project Structure (Bulletproof React)",
        url: "https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md",
      },
      {
        title: "Server Side Request Forgery Prevention (OWASP)",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html",
      },
      {
        title: "Introduction (React Compiler)",
        url: "https://react.dev/learn/react-compiler/introduction",
      },
      {
        title: "startTransition (React)",
        url: "https://react.dev/reference/react/startTransition",
      },
      {
        title: "Prevent rerenders with useShallow (Zustand)",
        url: "https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow",
      },
      { title: "Adapters (nuqs)", url: "https://nuqs.dev/docs/adapters" },
      {
        title: "QueryClient (TanStack Query)",
        url: "https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient",
      },
      {
        title: "Choose Authentication for React Apps (TanStack Start)",
        url: "https://tanstack.com/start/latest/docs/framework/react/guide/authentication-overview",
      },
      { title: "Migration guide (Zod 4)", url: "https://zod.dev/v4/changelog" },
      {
        title: "Best practices for fonts (web.dev)",
        url: "https://web.dev/articles/font-best-practices",
      },
      {
        title: "September 2026 - cn (shadcn/ui)",
        url: "https://ui.shadcn.com/docs/changelog/2026-09-cn",
      },
      {
        title: "Button (shadcn/ui)",
        url: "https://ui.shadcn.com/docs/components/base/button",
      },
      {
        title: "Localization vs. Internationalization (W3C)",
        url: "https://www.w3.org/International/questions/qa-i18n",
      },
    ],
    commits: [
      {
        repo: "virastack/ai",
        hash: "6a6cd9f342a36ff766233af736d1463a0cac4720",
        title: "CLI fixes, rule revision and Markdown sources",
      },
      {
        repo: "virastack/ai",
        hash: "d6db0b8347ffaa09b09ef27482ebf4c9d46dadf8",
        title: "Move upgrade notes out of the README",
      },
    ],
    migrationCode: [{ kind: "npm", code: "npx @virastack/ai@2 init" }],
    copy: {
      tr: {
        title: "Kurallar güncel dokümanlara göre yenilendi",
        summary:
          "Tüm kurallar kendi resmi dokümanıyla karşılaştırıldı ve sıfırdan kurulan projelerde denendi; CLI artık proje dışındaki dosyaları silemiyor ve kullanıcı metnini kaybetmiyor.",
        whatChanged: `- **Veri kaybı:** Manifest'te kural klasörleri dışındaki kayıtlar yok sayılıyor. Dengesiz \`AGENTS.md\` işaretleri çalışmayı durduruyor, dosyaya dokunmuyor.
- **\`AGENTS.md\`:** Persona ve guardrail bölümleri kalktı. Artık komutlar (kurulum ve tek dosya testi dahil), öncelik ve kural haritası var.
- **Barrel:** Kurallar uygulama kodunda barrel dosyalarını yasaklıyor ve tek \`@/*\` alias kullanıyor. Yeni suffix \`*.action.ts\`, mesajlar \`src/messages/\` altında.
- **Yükleme:** Server Action dosyaları \`nextjs\`, server function dosyaları \`tanstack-start\`, route'lar \`i18n\` kuralını alıyor. State kuralları component'lere ulaşsın diye \`react\` içine taşındı.
- **Kural düzeltmeleri:** \`satisfies\`, \`useShallow\`, [React](badge:react) Compiler, \`font-display\`, \`startTransition\`, [Zod](badge:zod) 4 API'leri, [TanStack Query](badge:tanstack-query) \`query()\`, \`.validator\`, Base UI kalıpları, \`cn\` paketi.
- **i18n:** Kural artık kelime kelime çeviri yerine localization istiyor ve dile duyarlı büyük-küçük harf ve sıralama API'lerini gösteriyor.
- **[Cursor](badge:cursor):** Çıktı dokümana uygun \`globs\` kullanıyor; kural kaynakları GitHub'da okunabilsin diye \`.md\` oldu.
- **CLI:** Üzerine yazma ve silme ayrı soruluyor, symlink'ler korunuyor. Yalnızca \`@tanstack/react-router\` olan proje [TanStack Start](badge:tanstack-start) sayılmıyor, Yarn 1 \`npx\` kullanıyor, lockfile repo köküne kadar aranıyor.`,
        why: `- **Klonlanan repo tehlikeliydi:** Manifest commit'lenen bir dosya. İçindeki \`../outside.txt\` kaydı, \`init\` ve \`remove\` ile proje dışındaki dosyayı soru sormadan siliyordu; tek başına kalan bir işaret de kullanıcı metnini siliyordu. İkisini de testle ürettik.
- **Persona:** Bir agent'ı gerçek repoda rol satırıyla ve onsuz karşılaştıran kontrollü çalışma bulamadık, yani **etkisi bilinmiyor**. Tek çağrılı çalışmalarda doğrulukta tutarlı bir kazanç görülmedi. [Claude Code](badge:claude) dokümanı bu dosyanın yalnızca koddan çıkarılamayanı taşımasını öneriyor. [Anthropic](badge:anthropic) rolü system prompt için öneriyor; bu dosya o kategoride değil.
- **Yanlış yükleme:** Action güvenlik kuralları action yazılırken context'te değildi, state kuralları component yazılırken yüklenmiyordu.
- **Yanlış içerik:** \`startTransition\` fonksiyonu hemen çalıştırır, ağır işi hızlandırmaz. \`ensureQueryData\` ve \`prefetchQuery\` kaldırılacak. nuqs [TanStack Start](badge:tanstack-start)'ı kapsamıyor. \`font-display: swap\` kendi şablonumuzda CLS 0.207'ye yol açıyordu; fallback ile 0.001'e indi.
- **Örnekler:** \`forms\` örneği Server Component'ten render edilince build'i kırıyordu, \`api\` örneğindeki göreli URL server'da hata veriyordu, \`nextjs\` örneği yeni \`create-next-app\` projelerinde build'i kırıyordu.
- **Sınırlar:** Sıfırdan kurulan [Next.js](badge:nextjs) ve [TanStack Start](badge:tanstack-start) projelerinde [Claude Code](badge:claude) ile görev başına kurallı ve kuralsız ikişer koşu yaptık. Kurallı koşuların hepsi tip, lint, build ve sayfa kontrolünden geçti; kuralsız TanStack koşuları eski \`.inputValidator\` yazıp 500 verdi. Bu az koşulu bir kontrol, kod kalitesi artışı iddiası değil. [Cursor](badge:cursor) çıktısı dokümana göre yazıldı, Cursor'da çalıştırılmadı.`,
        migration:
          "**Komutu çalıştır, elle taşınacak bir şey yok.** Değiştirmediğin kurallar güncellenir, değiştirdiklerin korunur ve listelenir. Mevcut barrel dosyaları ve alias'lar hata sayılmaz; toplu refactor gerekmez, yeni kod yeni kurallara uyar. Yalnızca `@tanstack/react-router` kullanıyorsan `--framework` vermen gerekir.",
      },
      en: {
        title: "Rules rewritten against current docs",
        summary:
          "Every rule was compared with its official docs and tried in freshly created projects; the CLI can no longer delete files outside the project or lose your text.",
        whatChanged: `- **Data loss:** Manifest entries outside the rule folders are ignored. Unbalanced \`AGENTS.md\` markers stop the run and leave the file untouched.
- **\`AGENTS.md\`:** The persona and guardrails are gone. It now holds commands, including install and single-file tests, precedence and the rule map.
- **Barrels:** The rules ban barrel files in application code and use one \`@/*\` alias. New suffix \`*.action.ts\`, and messages live in \`src/messages/\`.
- **Loading:** Server Action files load \`nextjs\`, server function files load \`tanstack-start\`, and routes load \`i18n\`. State rules moved to \`react\` so they reach components.
- **Rule corrections:** \`satisfies\`, \`useShallow\`, [React](badge:react) Compiler, \`font-display\`, \`startTransition\`, [Zod](badge:zod) 4 APIs, [TanStack Query](badge:tanstack-query) \`query()\`, \`.validator\`, Base UI patterns, the \`cn\` package.
- **i18n:** The rule now asks for localization instead of word-for-word translation and shows locale-aware case and sorting APIs.
- **[Cursor](badge:cursor):** Output uses \`globs\` as its docs describe; rule sources became \`.md\` so they read well on GitHub.
- **CLI:** Overwriting and deleting are asked separately and symlinks stay symlinks. A project with only \`@tanstack/react-router\` no longer counts as [TanStack Start](badge:tanstack-start), Yarn 1 uses \`npx\`, and the lockfile is found up to the repository root.`,
        why: `- **A cloned repository was dangerous:** The manifest is a committed file. A \`../outside.txt\` entry made \`init\` and \`remove\` delete a file outside the project without asking, and a lone marker deleted user text. We reproduced both in tests.
- **Persona:** We found no controlled study comparing an agent in a real repository with and without a role line, so **its effect is unknown**. Single-call studies show no consistent gain in correctness. The [Claude Code](badge:claude) docs recommend this file hold only what the code cannot show. [Anthropic](badge:anthropic) recommends a role for system prompts, and this file is not one.
- **Wrong loading:** Action security rules were not in context while writing actions, and state rules did not load while writing components.
- **Wrong content:** \`startTransition\` runs its function immediately, so it does not speed up heavy work. \`ensureQueryData\` and \`prefetchQuery\` are being removed. nuqs does not cover [TanStack Start](badge:tanstack-start). \`font-display: swap\` caused CLS 0.207 in our own template; a fallback brought it to 0.001.
- **Examples:** The \`forms\` example broke the build when rendered from a Server Component, the relative URL in \`api\` failed on the server, and the \`nextjs\` example broke the build in new \`create-next-app\` projects.
- **Limits:** In freshly created [Next.js](badge:nextjs) and [TanStack Start](badge:tanstack-start) projects we ran [Claude Code](badge:claude) twice per task, with and without the rules. Every run with rules passed types, lint, build and the page check; runs without rules on TanStack wrote the old \`.inputValidator\` and returned 500. This is a small check, not a claim about code quality. [Cursor](badge:cursor) output follows its docs and was not run in Cursor.`,
        migration:
          "**Run the command; there is nothing to migrate by hand.** Rules you did not change are updated, and rules you changed are kept and listed. Existing barrel files and aliases are not errors; no refactor is needed, and new code follows the new rules. If you use only `@tanstack/react-router`, pass `--framework`.",
      },
    },
  },
  {
    id: "start-1-2-0",
    date: "2026-10-31",
    products: [{ id: "start", version: "1.2.0" }],
    sources: [
      {
        title: "August 2026 Security Release (Next.js)",
        url: "https://nextjs.org/blog/august-2026-security-release",
      },
      {
        title: "Next.js Security Update for a Critical Upstream Issue (Next.js)",
        url: "https://nextjs.org/blog/nextjs-security-update-september-22-2026",
      },
      {
        title: "Next.js Security Update for Upstream Vulnerabilities (Next.js)",
        url: "https://nextjs.org/blog/nextjs-security-update-october-14-2026",
      },
      {
        title: "CSRF Middleware (TanStack Start)",
        url: "https://tanstack.com/start/latest/docs/framework/react/guide/middleware",
      },
    ],
    commits: [
      {
        repo: "virastack/start",
        hash: "670d487287bde687696fda5e32d69279ffc730fe",
        title: "Next.js and React security update",
      },
      {
        repo: "virastack/start",
        hash: "7e11e52420f1af7d113e7cc2296c3e2070064601",
        title: "TanStack Start CSRF protection",
      },
      {
        repo: "virastack/start",
        hash: "8109215682d3362f512905bfc1da975ef8d1bdd8",
        title: "@virastack/address option",
      },
    ],
    migrationCode: [
      {
        kind: "nextjs",
        code: `pnpm add next@16.4.3 react@19.3.1 react-dom@19.3.1
pnpm add -D eslint-config-next@16.4.3`,
      },
      {
        kind: "tanstack-start",
        code: `// src/start.ts
import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware],
}));`,
      },
    ],
    copy: {
      tr: {
        title: "Next.js ve TanStack Start için güvenlik güncellemesi, ViraStack Address desteği",
        summary:
          "Yeni Next.js projeleri yamalı Next.js 16.4 ile kuruluyor, TanStack Start projelerinde server function'lar CSRF'e karşı korunuyor; kurulumda ViraStack Address de seçilebiliyor.",
        whatChanged: `- Yeni [Next.js](badge:nextjs) projeleri artık \`16.2.11\` yerine [Next.js](badge:nextjs) \`~16.4.3\` ve [React](badge:react) \`^19.3.1\` ile kuruluyor; sürüm aralığı sayesinde 16.4 hattının patch sürümlerini kendiliğinden alıyor.
- Yeni [TanStack Start](badge:tanstack-start) projelerinde \`src/start.ts\` artık server function'ları \`createCsrfMiddleware\` ile koruyor, başka siteden gelen istekler \`403\` alıyor.
- CLI, kurulumdaki araç sorusunda \`@virastack/address\` paketini de sunuyor; \`--tools address\` ve \`add address\` ile de eklenebiliyor.`,
        why: `- [Next.js](badge:nextjs) 2026'da Image Optimization API ve \`next/og\` gibi alanlarda **kritik remote code execution** açıklarını yamaladı; \`16.2.11\` bu yamaların dışında kalıyor.
- [TanStack Start](badge:tanstack-start) CSRF korumasını otomatik kuruyor, ama proje *kendi* \`src/start.ts\` dosyasını tanımlarsa bunu yapmıyor. Şablonda bu dosya vardı, bu yüzden server function ekleyen projeler korumasız kalıyordu.
- \`@virastack/address\`, diğer ViraStack araçları gibi kurulumdan seçilebilsin diye eklendi.`,
        migration:
          "**Bu sürüm mevcut projeleri değiştirmez.** [Next.js](badge:nextjs) 16.2 veya 16.3 kullanan projeleri kendin yükselt. [TanStack Start](badge:tanstack-start) projende `src/start.ts` varsa middleware'i ekle ve `requestMiddleware` listendeki diğer middleware'leri koru.",
      },
      en: {
        title: "Security update for Next.js and TanStack Start, plus ViraStack Address support",
        summary:
          "New Next.js projects install patched Next.js 16.4, and server functions in TanStack Start projects are protected against CSRF; ViraStack Address can now be selected during setup.",
        whatChanged: `- New [Next.js](badge:nextjs) projects now install [Next.js](badge:nextjs) \`~16.4.3\` and [React](badge:react) \`^19.3.1\` instead of \`16.2.11\`, and the version range picks up patch releases on the 16.4 line automatically.
- In new [TanStack Start](badge:tanstack-start) projects, \`src/start.ts\` now protects server functions with \`createCsrfMiddleware\`, so cross-site requests get a \`403\`.
- The CLI also offers \`@virastack/address\` in its tools question, and you can add it with \`--tools address\` or \`add address\`.`,
        why: `- In 2026 [Next.js](badge:nextjs) patched **critical remote code execution** vulnerabilities in areas such as the Image Optimization API and \`next/og\`, and version \`16.2.11\` misses those patches.
- [TanStack Start](badge:tanstack-start) installs CSRF protection automatically, but not when a project defines *its own* \`src/start.ts\`. The template had that file, so projects that added server functions were left unprotected.
- \`@virastack/address\` was added so it can be selected during setup, like the other ViraStack tools.`,
        migration:
          "**This release does not change existing projects.** Upgrade projects on [Next.js](badge:nextjs) 16.2 or 16.3 yourself. If your [TanStack Start](badge:tanstack-start) project has `src/start.ts`, add the middleware and keep the other entries in your `requestMiddleware` list.",
      },
    },
  },
];

/** Academy and Guide are not versioned packages, so they get no release filter or page. */
const productsWithoutReleases: readonly EcosystemId[] = ["academy", "guide"];

export const releasePalettes = brandPalettes.filter(
  (palette) => !productsWithoutReleases.includes(palette.id),
);

/** Newest first; drafts are left out of production builds. */
export function getReleases(): readonly Release[] {
  return releases
    .filter((release) => !release.draft || process.env.NODE_ENV !== "production")
    .toSorted((a, b) => b.date.localeCompare(a.date));
}

/** A note lives under its first product: `/releases/start/v1.2.0`. */
export function getReleaseParams(release: Release) {
  const product = release.products[0];

  return { product: product?.id ?? "", version: `v${product?.version ?? ""}` };
}

/** The release's copy in `locale`, or English for any locale it was not written in. */
/** The note's language for a site locale; English when the note has no such language. */
export function getReleaseLocale(locale: string): EcosystemLocale {
  return isOneOf(ECOSYSTEM_LOCALES, locale) ? locale : "en";
}

export function getReleaseCopy(release: Release, locale: string): ReleaseCopy {
  return release.copy[getReleaseLocale(locale)];
}

export function getReleaseHref(release: Release) {
  const { product, version } = getReleaseParams(release);

  return `/releases/${product}/${version}`;
}

export function findRelease(product: string, version: string) {
  return getReleases().find((release) => {
    const params = getReleaseParams(release);

    return params.product === product && params.version === version;
  });
}

/** Derived from semver, so the label can never disagree with the version. */
export function getReleaseType(version: string): "major" | "minor" | "patch" {
  const [, minor, patch] = version.split(".");
  if (minor === "0" && patch === "0") return "major";

  return patch === "0" ? "minor" : "patch";
}
