"use client"
import {
  FolderOpen,
  SearchX,
  TriangleAlert,
  LockKeyhole,
  WifiOff,
  LoaderCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const variants = {
  empty: [
    FolderOpen,
    "لا توجد مشاريع بعد",
    "أنشئ مشروعك الأول لجمع ملفاتك ومشاركتها مع فريقك.",
    "إنشاء مشروع",
  ],
  noResults: [
    SearchX,
    "لا توجد نتائج",
    "جرّب عبارة أقصر أو أزل عوامل التصفية.",
    "مسح البحث",
  ],
  error: [
    TriangleAlert,
    "تعذّر تحميل البيانات",
    "حاول مجددًا بعد قليل. إذا استمرت المشكلة، تواصل مع الدعم.",
    "إعادة المحاولة",
  ],
  forbidden: [
    LockKeyhole,
    "لا تملك صلاحية العرض",
    "اطلب من مالك المشروع منحك صلاحية الوصول.",
    "طلب الوصول",
  ],
  offline: [
    WifiOff,
    "أنت غير متصل بالإنترنت",
    "تحقق من اتصالك ثم حاول تحميل الصفحة مجددًا.",
    "إعادة الاتصال",
  ],
  loading: [LoaderCircle, "جارٍ التحميل", "ستظهر البيانات هنا بعد قليل.", ""],
} as const
export type StatesProps = {
  state: keyof typeof variants
  title?: string
  description?: string
  action?: string
  onAction?: () => void
}
export function States({
  state,
  title,
  description,
  action,
  onAction,
}: StatesProps) {
  const [Icon, heading, body, label] = variants[state]
  return (
    <Card
      dir="rtl"
      className="items-center justify-center gap-4 p-7 text-center"
    >
      <span className="rounded-lg bg-accent p-3 text-accent-foreground">
        <Icon
          aria-hidden
          className={
            state === "loading" ? "motion-safe:animate-spin" : undefined
          }
        />
      </span>
      <div role={state === "error" ? "alert" : "status"}>
        <h2 className="text-lg font-bold">{title ?? heading}</h2>
        <p className="mt-1 max-w-sm text-muted-foreground">
          {description ?? body}
        </p>
      </div>
      {state === "loading" ? (
        <Skeleton className="h-6 w-2/3" />
      ) : (
        onAction && <Button onClick={onAction}>{action ?? label}</Button>
      )}
    </Card>
  )
}
