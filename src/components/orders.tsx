"use client"
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableFooter,
} from "@/components/ui/table"
import { arabicFilter, formatDate, formatNumber, plural } from "@/lib/arabic"
import { useBannaa } from "@/components/bannaa"
export const statuses = {
  prep: ["قيد التجهيز", "wa"],
  ship: ["قيد الشحن", "inf"],
  late: ["متأخر", "er"],
  done: ["مكتمل", "ok"],
  off: ["ملغى", "ne"],
}
export type Order = {
  id: number
  name: string
  city: string
  ago: number
  st: keyof typeof statuses
  amt: number
}
export type Translate = (text: string) => string
export const day = (ago: number) => Date.UTC(2026, 11, 22 - ago)
const columns = {
  id: "الطلب",
  name: "العميل",
  city: "المدينة",
  ago: "التاريخ",
  st: "الحالة",
  amt: "المبلغ (ر.س)",
}
const size = 8
export function Orders({
  rows,
  query,
  filter,
  onFilter,
  complete,
  t,
}: {
  rows: Order[]
  query: string
  filter: string
  onFilter: (s: string) => void
  complete: (ids: number[]) => void
  t: Translate
}) {
  const { digits, calendar } = useBannaa()
  const n = (v: number) => formatNumber(v, digits)
  const [page, setPage] = useState(0)
  const [selected, select] = useState<number[]>([])
  const [sort, setSort] = useState<keyof Order>("id")
  const [dir, direction] = useState(-1)
  const found = rows.filter((o) =>
    arabicFilter(
      { label: [o.id, o.name, o.city, t(statuses[o.st][0])].join(" ") },
      query
    )
  )
  const filtered = found
    .filter((o) => !filter || o.st === filter)
    .sort((a, b) => {
      const x = a[sort],
        y = b[sort]
      return (
        dir *
        (typeof x === "number"
          ? (x - Number(y)) * (sort === "ago" ? -1 : 1)
          : x.localeCompare(String(y), "ar"))
      )
    })
  const visible = filtered.slice(page * size, page * size + size)
  const pages = Math.max(1, Math.ceil(filtered.length / size))
  const total = filtered.reduce((s, o) => s + o.amt, 0)
  const count = (v: number) =>
    plural(
      v,
      {
        zero: t("لا طلبات"),
        one: t("طلب واحد"),
        two: t("طلبان"),
        few: t("# طلبات"),
        many: t("# طلبًا"),
        other: t("# طلب"),
      },
      digits
    )
  function toggle(ids: number[]) {
    select(
      ids.every((id) => selected.includes(id))
        ? selected.filter((id) => !ids.includes(id))
        : [...new Set([...selected, ...ids])]
    )
  }
  return (
    <section className="pn tb" id="orders">
      <div className="ph">
        <h2>{t("أحدث الطلبات")}</h2>
      </div>
      <div className="fl">
        {[
          ["", t("الكل")],
          ...Object.entries(statuses).map(([key, [label]]) => [key, t(label)]),
        ].map(([key, label]) => (
          <Button
            key={key}
            variant="ghost"
            className="chip"
            aria-pressed={key === filter}
            onClick={() => onFilter(key)}
          >
            {label} {n(found.filter((o) => !key || key === o.st).length)}
          </Button>
        ))}
      </div>
      <Table aria-label={t("أحدث الطلبات")}>
        <TableHeader>
          <TableRow>
            <TableHead className="ck">
              <Checkbox
                aria-label={t("تحديد الصفحة")}
                checked={
                  !!visible.length &&
                  visible.every((o) => selected.includes(o.id))
                }
                onClick={() => toggle(visible.map((o) => o.id))}
              />
            </TableHead>
            {(Object.keys(columns) as (keyof Order)[]).map((k) => (
              <TableHead
                key={k}
                aria-sort={
                  sort === k ? (dir === 1 ? "ascending" : "descending") : "none"
                }
              >
                <button
                  className="th"
                  data-on={sort === k ? "" : undefined}
                  onClick={() => {
                    direction(sort === k ? -dir : 1)
                    setSort(k)
                    setPage(0)
                  }}
                >
                  {t(columns[k])}
                  {sort === k ? (
                    dir === 1 ? (
                      <ArrowUp />
                    ) : (
                      <ArrowDown />
                    )
                  ) : (
                    <ArrowUpDown />
                  )}
                </button>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((o) => {
            const id = formatNumber(o.id, digits, { useGrouping: false })
            return (
              <TableRow
                key={o.id}
                className={selected.includes(o.id) ? "sel" : ""}
              >
                <TableCell className="ck">
                  <Checkbox
                    checked={selected.includes(o.id)}
                    aria-label={t("تحديد الطلب") + " " + id}
                    onClick={() => toggle([o.id])}
                  />
                </TableCell>
                <TableCell className="id">{id}</TableCell>
                <TableCell>
                  <bdi>{o.name}</bdi>
                </TableCell>
                <TableCell>
                  <bdi>{o.city}</bdi>
                </TableCell>
                <TableCell>
                  {formatDate(day(o.ago), digits, calendar, {
                    day: "numeric",
                    month: "long",
                  })}
                </TableCell>
                <TableCell>
                  <span className={"bdg " + statuses[o.st][1]}>
                    {t(statuses[o.st][0])}
                  </span>
                </TableCell>
                <TableCell>{n(o.amt)}</TableCell>
              </TableRow>
            )
          })}
          {!visible.length && (
            <TableRow>
              <TableCell colSpan={7}>{t("لا توجد طلبات مطابقة")}</TableCell>
            </TableRow>
          )}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>{count(filtered.length)}</TableCell>
            <TableCell colSpan={2}>
              {t("المتوسط")} {n(Math.round(total / (filtered.length || 1)))}
            </TableCell>
            <TableCell colSpan={2}>
              {t("المجموع")} {n(total)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      <div className="pg" aria-live="polite">
        {selected.length ? (
          <>
            {count(selected.length)}
            <div>
              <Button
                onClick={() => {
                  complete(selected)
                  select([])
                  setPage(0)
                }}
              >
                {t("تحديد كمكتمل")}
              </Button>
              <Button variant="outline" onClick={() => select([])}>
                {t("إلغاء التحديد")}
              </Button>
            </div>
          </>
        ) : (
          <>
            {t("صفحة")} {n(page + 1)} {t("من")} {n(pages)}
            <div>
              <Button
                variant="outline"
                disabled={!page}
                onClick={() => setPage(page - 1)}
              >
                {t("السابق")}
              </Button>
              <Button
                variant="outline"
                disabled={page + 1 >= pages}
                onClick={() => setPage(page + 1)}
              >
                {t("التالي")}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
