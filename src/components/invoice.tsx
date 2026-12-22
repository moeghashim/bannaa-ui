"use client"
import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { useBannaa } from "@/components/bannaa"
import {
  formatCurrency,
  formatDate,
  formatNumber,
  type Digits,
} from "@/lib/arabic"
import "./invoice.css"

export const invoiceLabels = {
  title: "فاتورة",
  print: "طباعة",
  from: "صادرة عن",
  to: "إلى",
  issued: "تاريخ الإصدار",
  item: "البند",
  quantity: "الكمية",
  price: "سعر الوحدة",
  amount: "المبلغ",
  subtotal: "المجموع قبل الضريبة",
  tax: "ضريبة القيمة المضافة",
  total: "الإجمالي المستحق",
}
export type InvoiceProps = {
  number: string
  seller: string
  customer: string
  date: string
  items: readonly {
    name: string
    code: string
    quantity: number
    unitHalalas: number
  }[]
  vatBasisPoints: number
  digits?: Digits
  labels?: Partial<typeof invoiceLabels>
  onPrint?: () => void
}
export function Invoice({
  number,
  seller,
  customer,
  date,
  items,
  vatBasisPoints,
  digits: override,
  labels,
  onPrint,
}: InvoiceProps) {
  const { digits: preferred } = useBannaa(),
    digits = override ?? preferred,
    t = { ...invoiceLabels, ...labels }
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitHalalas * item.quantity,
    0
  )
  const tax = Math.round((subtotal * vatBasisPoints) / 10000)
  const money = (halalas: number) => (
    <bdi>{formatCurrency(halalas / 100, "SAR", digits)}</bdi>
  )
  return (
    <Card
      dir="rtl"
      className="bannaa-invoice gap-6 p-3 wrap-anywhere tabular-nums sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-primary pb-4">
        <div>
          <h2 className="text-3xl font-bold">{t.title}</h2>
          <bdi dir="ltr" className="font-mono">
            {number}
          </bdi>
        </div>
        <Button
          className="print:hidden"
          onClick={() => (onPrint ? onPrint() : window.print())}
        >
          <Printer aria-hidden />
          {t.print}
        </Button>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          [t.from, seller],
          [t.to, customer],
        ].map(([label, value], i) => (
          <div key={i}>
            <dt className="mb-1 text-muted-foreground">{label}</dt>
            <dd className="font-bold">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
        <div>
          <dt className="mb-1 text-muted-foreground">{t.issued}</dt>
          <dd>
            {formatDate(date, digits)}
            <br />
            {formatDate(date, digits, "islamic-umalqura")}
          </dd>
        </div>
      </dl>
      <Table
        aria-label={t.title}
        className="table-fixed max-sm:text-xs [&_td]:whitespace-normal max-sm:[&_td]:px-1 [&_th]:whitespace-normal max-sm:[&_th]:px-1"
      >
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead className="w-[32%]">{t.item}</TableHead>
            <TableHead className="w-[16%]">{t.quantity}</TableHead>
            <TableHead>{t.price}</TableHead>
            <TableHead>{t.amount}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map(({ code, name, quantity, unitHalalas }, i) => (
            <TableRow key={i}>
              <TableCell className="py-4">
                <bdi>{name}</bdi>
                <br />
                <bdi
                  dir="ltr"
                  className="font-mono text-xs text-muted-foreground"
                >
                  {code}
                </bdi>
              </TableCell>
              <TableCell>{formatNumber(quantity, digits)}</TableCell>
              <TableCell>{money(unitHalalas)}</TableCell>
              <TableCell>{money(quantity * unitHalalas)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <dl className="ms-auto grid w-full max-w-sm break-inside-avoid gap-3 [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-2 [&>div]:px-3">
        <div>
          <dt>{t.subtotal}</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        <div>
          <dt>
            {t.tax}{" "}
            <bdi>
              {formatNumber(vatBasisPoints / 10000, digits, {
                style: "percent",
                maximumFractionDigits: 2,
              })}
            </bdi>
          </dt>
          <dd>{money(tax)}</dd>
        </div>
        <div className="rounded-lg bg-primary py-3 text-base font-bold text-primary-foreground">
          <dt>{t.total}</dt>
          <dd>{money(subtotal + tax)}</dd>
        </div>
      </dl>
    </Card>
  )
}
