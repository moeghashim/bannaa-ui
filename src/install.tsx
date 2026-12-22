import { items } from "../registry.json"
import { Command, createApp, t } from "./site-tools"
const descriptions: Record<string, string> = {
  start: t(
    "إعدادات اللغة والسمات والخطوط المحلية.",
    "Preferences, themes and local fonts."
  ),
  generate: t(
    "حوّل وصفًا منظّمًا إلى شاشة عربية تفاعلية.",
    "Render structured data as an interactive Arabic screen."
  ),
  arabic: t(
    "بحث عربي وتنسيق الأعداد والعملات والتواريخ والجمع.",
    "Arabic search, numbers, currencies, dates and plurals."
  ),
  hijri: t(
    "حوّل التواريخ بين الميلادي وتقويم أم القرى.",
    "Convert between Gregorian and Umm al-Qura dates."
  ),
  dashboard: t(
    "تابع المبيعات وأدر طلبات المتجر.",
    "Track sales and manage orders."
  ),
  invoice: t(
    "فاتورة بالريال السعودي قابلة للطباعة.",
    "Printable invoice in Saudi riyals."
  ),
  states: t(
    "حالات التحميل والخطأ والنتائج الفارغة.",
    "Loading, error and empty states."
  ),
  login: t("تسجيل الدخول برمز تحقق.", "Sign in with a verification code."),
  settings: t(
    "إدارة الحساب وتفضيلات العرض.",
    "Account and display preferences."
  ),
  assistant: t(
    "مساعد يعرض رسومًا وجداول ونماذج تفاعلية.",
    "Assistant with interactive charts, tables and forms."
  ),
  chat: t("محادثة تدعم الردود المتدفقة.", "Chat with streaming replies."),
  "data-table": t(
    "جدول يدعم الفرز والتصفية والتحرير.",
    "Sort, filter and edit records."
  ),
  "orders-table": t("جدول طلبات بتمرير افتراضي.", "Virtualized order table."),
  "date-picker": t(
    "اختر يومًا أو فترة بالتقويمين.",
    "Pick a date or range in either calendar."
  ),
  "sales-chart": t("رسم المبيعات في لوحة التحكم.", "Dashboard sales plot."),
  "chart-line": t(
    "قارن تغيّر القيم بخطوط بيانية.",
    "Compare trends with lines."
  ),
  "chart-bar": t("قارن القيم بأعمدة بيانية.", "Compare values with bars."),
  "theme-bannaa": t(
    "ألوان دافئة وبطاقات مستديرة.",
    "Warm surfaces and rounded cards."
  ),
  "theme-diwan": t("خط النسخ وفواصل رفيعة.", "Naskh headings and fine rules."),
  "theme-zellij": t(
    "شريط جانبي أزرق ولمسات زعفرانية.",
    "Cobalt sidebar with saffron accents."
  ),
  "theme-terminal": t(
    "شبكة دقيقة وخط ثابت العرض للأرقام.",
    "A precise grid with monospaced digits."
  ),
}
const groups = [
  t("ابدأ هنا", "Start here"),
  t("الشاشات", "Screens"),
  t("المكوّنات", "Components"),
  t("السمات", "Themes"),
]
function group({ type, name }: (typeof items)[number]) {
  if (name === "start" || name === "generate") return 0
  return type === "registry:block" ? 1 : type === "registry:theme" ? 3 : 2
}
export default function Install() {
  return (
    <main className="public installs">
      <h1>{t("التثبيت", "Install")}</h1>
      <p>
        {t(
          "ابدأ بتطبيق جديد، أو أضف ما تحتاج إليه إلى مشروع يدعم الكتابة من اليمين إلى اليسار ويستخدم",
          "Start a new app, or add what you need to an RTL project using"
        )}{" "}
        <bdi>shadcn/ui · UI SDK · Tailwind CSS 4</bdi>
      </p>
      <section>
        <h2>{t("مشروع جديد", "New project")}</h2>
        <article>
          <div>
            <strong>
              <bdi>Vite</bdi>
            </strong>
            <p>
              {t(
                "أنشئ تطبيقًا جديدًا يتضمّن لوحة التحكم.",
                "Create a new app with the dashboard included."
              )}
            </p>
          </div>
          <Command item="dashboard" value={createApp} />
        </article>
      </section>
      {groups.map((title, i) => (
        <section key={title}>
          <h2>{title}</h2>
          {items
            .filter((item) => group(item) === i)
            .map(({ name, description }) => (
              <article key={name}>
                <div>
                  <strong>
                    <bdi>{name}</bdi>
                  </strong>
                  <p>{descriptions[name] ?? description}</p>
                </div>
                <Command item={name} />
              </article>
            ))}
        </section>
      ))}
    </main>
  )
}
