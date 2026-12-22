"use client"
import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import {
  useBannaa,
  themes,
  type Settings as Preferences,
} from "@/components/bannaa"
import { formatNumber } from "@/lib/arabic"

export const settingsLabels = {
  profile: "الملف الشخصي",
  name: "الاسم المعروض",
  invalid: "اكتب اسمًا لعرضه في حسابك.",
  save: "حفظ الاسم",
  notifications: "إشعارات البريد الإلكتروني",
  preferences: "تفضيلات العرض",
  language: "اللغة",
  ar: "العربية",
  en: "الإنجليزية",
  digits: "الأرقام",
  calendar: "التقويم",
  theme: "السمة",
  mode: "المظهر",
  light: "فاتح",
  dark: "داكن",
  gregory: "ميلادي",
  "islamic-umalqura": "هجري",
  bannaa: "بنّاء",
  terminal: "طرفية",
  diwan: "ديوان",
  zellij: "زليج",
  remove: "حذف الحساب",
  warning: "سيُحذف حسابك وجميع بياناتك نهائيًا.",
  confirm: "نعم، احذف حسابي",
  cancel: "إلغاء",
}
export type SettingsProps = {
  labels?: Partial<typeof settingsLabels>
  name: string
  language: "ar" | "en"
  notifications: boolean
  onSave: (name: string) => void
  onLanguageChange?: (language: "ar" | "en") => void
  onNotificationsChange: (enabled: boolean) => void
  onDelete: () => void
}
type DisplayPreferences = Preferences & Pick<SettingsProps, "language">
export function Settings({
  labels,
  name,
  language,
  notifications,
  onSave,
  onLanguageChange,
  onNotificationsChange,
  onDelete,
}: SettingsProps) {
  const id = useId(),
    prefs = useBannaa(),
    [invalid, setInvalid] = useState(false)
  const t = {
    ...settingsLabels,
    ...labels,
    latn: formatNumber(123),
    arab: formatNumber(123, "arab"),
  }
  function choices<K extends keyof DisplayPreferences>(
    key: K,
    values: readonly DisplayPreferences[K][],
    current: DisplayPreferences[K],
    change: (value: DisplayPreferences[K]) => void
  ) {
    return (
      <div
        key={key}
        role="group"
        aria-label={t[key]}
        className="flex flex-wrap items-center justify-between gap-3 py-3"
      >
        <span>{t[key]}</span>
        <div className="flex flex-wrap gap-2">
          {values.map((v) => {
            const active = v === current
            return (
              <Button
                key={v}
                aria-pressed={active}
                variant={active ? "default" : "outline"}
                className={
                  active ? undefined : "border-input dark:bg-transparent"
                }
                onClick={() => change(v)}
              >
                <bdi>{(t as Record<string, string>)[v] ?? v}</bdi>
              </Button>
            )
          })}
        </div>
      </div>
    )
  }
  return (
    <div dir="rtl" className="grid gap-7">
      <Card className="p-5">
        <CardTitle>
          <h2 className="text-lg">{t.profile}</h2>
        </CardTitle>
        <form
          noValidate
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const input = e.currentTarget.elements.namedItem(
              "profile"
            ) as HTMLInputElement
            if (!input.value.trim()) {
              setInvalid(true)
              input.focus()
              return
            }
            onSave(input.value.trim())
          }}
        >
          <label htmlFor={id}>{t.name}</label>
          <div className="flex gap-2">
            <Input
              key={name}
              id={id}
              name="profile"
              required
              defaultValue={name}
              onChange={() => setInvalid(false)}
              aria-invalid={invalid}
              aria-describedby={invalid ? id + "-error" : undefined}
            />
            <Button type="submit">{t.save}</Button>
          </div>
          {invalid && (
            <p role="alert" className="text-destructive" id={id + "-error"}>
              {t.invalid}
            </p>
          )}
        </form>
        <label className="flex items-center justify-between gap-3 border-t pt-4">
          {t.notifications}
          <Switch
            aria-label={t.notifications}
            checked={notifications}
            onCheckedChange={onNotificationsChange}
          />
        </label>
      </Card>
      <Card className="p-5">
        <CardTitle>
          <h2 className="text-lg">{t.preferences}</h2>
        </CardTitle>
        <div className="divide-y">
          {onLanguageChange &&
            choices("language", ["ar", "en"], language, onLanguageChange)}
          {choices("digits", ["latn", "arab"], prefs.digits, (digits) =>
            prefs.update({ digits })
          )}
          {choices(
            "calendar",
            ["gregory", "islamic-umalqura"],
            prefs.calendar,
            (calendar) => prefs.update({ calendar })
          )}
          {choices("theme", themes, prefs.theme, (theme) =>
            prefs.update({ theme })
          )}
          {choices("mode", ["light", "dark"], prefs.mode, (mode) =>
            prefs.update({ mode })
          )}
        </div>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p>{t.warning}</p>
        <Dialog>
          <DialogTrigger
            render={
              <Button
                variant="outline"
                className="border-input text-destructive dark:bg-transparent"
              />
            }
          >
            {t.remove}
          </DialogTrigger>
          <DialogContent showCloseButton={false} dir="rtl">
            <DialogTitle>{t.remove}</DialogTitle>
            <DialogDescription>{t.warning}</DialogDescription>
            <div className="flex gap-3">
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    className="border-input dark:bg-transparent"
                  />
                }
              >
                {t.cancel}
              </DialogClose>
              <DialogClose
                render={
                  <Button
                    className="border-input text-destructive dark:bg-transparent"
                    variant="outline"
                  />
                }
                onClick={onDelete}
              >
                {t.confirm}
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
