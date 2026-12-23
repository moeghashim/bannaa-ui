"use client"
import { useId, useState, type FormEvent } from "react"
import { arabicFilter, fold, formatNumber } from "@/lib/arabic"
import { useBannaa } from "@/components/bannaa"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SelectLabel } from "@ui-sdk/react/select"
import { KeyRound } from "lucide-react"

const countries: Record<string, number> = {
  السعودية: 966,
  الإمارات: 971,
  الأردن: 962,
  البحرين: 973,
  الجزائر: 213,
  السودان: 249,
  الصومال: 252,
  العراق: 964,
  الكويت: 965,
  المغرب: 212,
  اليمن: 967,
  تونس: 216,
  "جزر القمر": 269,
  جيبوتي: 253,
  سوريا: 963,
  عُمان: 968,
  فلسطين: 970,
  قطر: 974,
  لبنان: 961,
  ليبيا: 218,
  مصر: 20,
  موريتانيا: 222,
}
const copy = {
  title: "تسجيل الدخول",
  hint: "سنرسل لك رمزًا لتسجيل الدخول مرة واحدة.",
  email: "البريد الإلكتروني",
  mobile: "الهاتف المحمول",
  search: "ابحث عن دولة أو مفتاح اتصال",
  country: "مفتاح الدولة",
  empty: "لم نجد دولة مطابقة. عدّل بحثك.",
  phone: "رقم الهاتف دون مفتاح الدولة",
  send: "إرسال الرمز",
  code: "رمز التحقق",
  sent: "أدخل الرمز المرسل إلى",
  verify: "تحقق",
  change: "تعديل بيانات الدخول",
  invalidEmail: "أدخل عنوان بريد إلكتروني صالحًا.",
  invalidPhone: "أدخل رقم هاتف صالحًا دون مفتاح الدولة.",
  invalidCode: "أدخل رمز التحقق المكوّن من ستة أرقام.",
  failed: "تعذّر إتمام الطلب. حاول مرة أخرى.",
}
type Result = void | string
export type LoginProps = {
  labels?: Partial<typeof copy>
  countries?: Record<string, number>
  onRequest: (destination: string) => Result | Promise<Result>
  onVerify: (destination: string, code: string) => Result | Promise<Result>
}
export function Login({
  labels,
  countries: prefixes = countries,
  onRequest,
  onVerify,
}: LoginProps) {
  const t = { ...copy, ...labels },
    id = useId(),
    { digits } = useBannaa()
  const [mobile, setMobile] = useState(false),
    [query, search] = useState(""),
    [prefix, choose] = useState("")
  const [value, setValue] = useState(""),
    [destination, setDestination] = useState(""),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false)
  const options = Object.entries(prefixes).filter(([label, n]) =>
    arabicFilter({ label, keywords: ["+" + n] }, query)
  )
  const country = options.find(([, n]) => String(n) === prefix) ?? options[0]
  const selected = country?.[1]
  const countryLabel = ([name, n]: (typeof options)[number]) =>
    name + " \u2066+" + formatNumber(n, digits) + "\u2069"
  const verifying = !!destination
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const input = e.currentTarget.elements.namedItem(
      "contact"
    ) as HTMLInputElement
    const number = value
      .trim()
      .replace(/[٠-٩۰-۹]/g, fold)
      .replace(/[ -]/g, "")
    const address = mobile ? "+" + selected + number : value.trim()
    if (
      verifying
        ? !/^\d{6}$/.test(number)
        : mobile
          ? !selected || !/^\d{6,12}$/.test(number) || address.length > 16
          : !value.trim() || !input.validity.valid
    ) {
      fail(verifying ? t.invalidCode : mobile ? t.invalidPhone : t.invalidEmail)
      input.focus()
      return
    }
    setBusy(true)
    try {
      const message = await (verifying
        ? onVerify(destination, number)
        : onRequest(address))
      if (message) fail(message)
      else if (!verifying) {
        setDestination(address)
        setValue("")
        fail("")
      }
    } catch {
      fail(t.failed)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card dir="rtl" className="mx-auto w-full max-w-md gap-4 p-6 sm:p-8">
      <CardTitle>
        <h2 className="text-xl">{t.title}</h2>
      </CardTitle>
      <KeyRound
        aria-hidden
        className="size-11 rounded-lg bg-accent p-2.5 text-accent-foreground"
      />
      <p className="wrap-anywhere text-muted-foreground">
        {verifying ? (
          <>
            {t.sent} <bdi dir="ltr">{destination}</bdi>
          </>
        ) : (
          t.hint
        )}
      </p>
      <form noValidate onSubmit={submit}>
        <fieldset disabled={busy} className="grid min-w-0 gap-4">
          {!verifying && (
            <>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                {[false, true].map((m) => (
                  <Button
                    key={String(m)}
                    type="button"
                    variant={mobile === m ? "default" : "ghost"}
                    aria-pressed={mobile === m}
                    onClick={() => {
                      if (m !== mobile) {
                        setMobile(m)
                        setValue("")
                        fail("")
                      }
                    }}
                  >
                    {m ? t.mobile : t.email}
                  </Button>
                ))}
              </div>
              {mobile && (
                <>
                  <Input
                    className="dark:bg-transparent"
                    aria-label={t.search}
                    placeholder={t.search}
                    value={query}
                    onChange={(e) => {
                      search(e.target.value)
                      choose("")
                      fail("")
                    }}
                  />
                  <div className="grid gap-2">
                    <Select
                      filter={arabicFilter}
                      value={selected ? String(selected) : null}
                      onValueChange={(n) => n && choose(n)}
                    >
                      <SelectLabel>{t.country}</SelectLabel>
                      <SelectTrigger className="w-full data-[size=default]:h-10 dark:bg-transparent dark:hover:bg-transparent">
                        <SelectValue>
                          {country && countryLabel(country)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent
                        className="max-h-[min(18rem,var(--available-height))] p-1"
                        alignItemWithTrigger={false}
                      >
                        {options.map((option) => (
                          <SelectItem key={option[1]} value={String(option[1])}>
                            {countryLabel(option)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {!selected && <p role="status">{t.empty}</p>}
                </>
              )}
            </>
          )}
          <label htmlFor={id}>
            {verifying ? t.code : mobile ? t.phone : t.email}
          </label>
          <Input
            key={destination}
            autoFocus={verifying}
            id={id}
            name="contact"
            dir="ltr"
            className="h-11 dark:bg-transparent"
            required
            type={verifying ? "text" : mobile ? "tel" : "email"}
            inputMode={verifying ? "numeric" : mobile ? "tel" : "email"}
            autoComplete={
              verifying ? "one-time-code" : mobile ? "tel-national" : "email"
            }
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              fail("")
            }}
            aria-invalid={!!error}
            aria-describedby={error ? id + "-error" : undefined}
          />
          {error && (
            <p role="alert" className="text-destructive" id={id + "-error"}>
              {error}
            </p>
          )}
          <Button className="h-10" type="submit">
            {verifying ? t.verify : t.send}
          </Button>
          {verifying && (
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                setDestination("")
                setValue("")
                fail("")
              }}
            >
              {t.change}
            </Button>
          )}
        </fieldset>
      </form>
    </Card>
  )
}
