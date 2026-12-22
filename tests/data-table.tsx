import { createRoot } from "react-dom/client"
import { useState } from "react"
import "@/index.css"
import { BannaaProvider } from "@/components/bannaa"
import {
  DataTable,
  type InputKind,
  type RecordColumn,
} from "@/components/data-table"
import { MenuItem } from "@ui-sdk/react/menu"
import { Orders, type Order } from "@/components/orders-table"
import "@/components/dashboard.css"
export function OrdersFixture() {
  const [submitted, submit] = useState<number[]>([])
  const [query, search] = useState("")
  const [rows, setRows] = useState<Order[]>([
    { id: 10, name: "سجل", city: "أبها", ago: 1, st: "prep", amt: 13 },
  ])
  const extra: Order = {
    id: 11,
    name: "آخر",
    city: "مكة",
    ago: 1,
    st: "prep",
    amt: 12,
  }
  return (
    <div data-slot="dashboard">
      <button onClick={() => setRows([...rows, extra])}>إضافة</button>
      <button onClick={() => setRows(rows.filter((r) => r.id !== 11))}>
        حذف
      </button>
      <button onClick={() => search("أبها")}>بحث</button>
      <output>{submitted.join(",")}</output>
      <Orders
        t={(s) => s}
        rows={rows}
        query={query}
        filter=""
        onFilter={() => {}}
        complete={(ids) => {
          submit(ids)
          setRows(
            rows.map((o) => (ids.includes(o.id) ? { ...o, st: "done" } : o))
          )
        }}
      />
    </div>
  )
}
const data = Array.from({ length: 10000 }, (_, id) => ({
  id,
  name: id ? "سجل" : "أَحْمد",
  amount: id + 1,
}))
type Row = (typeof data)[number]
const input = new URLSearchParams(location.search).get(
  "input"
) as InputKind | null
const columns: RecordColumn<Row>[] = [
  {
    id: "id",
    type: "number",
    header: "المعرّف",
    accessor: (r) => r.id,
    width: 120,
  },
  {
    id: "name",
    editable: true,
    inputType: input ?? "text",
    type: "text",
    header: "الاسم",
    accessor: (r) => r.name,
  },
  {
    id: "amount",
    type: "number",
    header: "المبلغ",
    accessor: (r) => r.amount,
    editable: true,
    aggregate: "sum",
    width:
      Number(new URLSearchParams(location.search).get("amount")) || undefined,
  },
  {
    id: "city",
    type: "tag",
    header: "المدينة",
    accessor: () => "a",
    editable: true,
    options: [
      { value: "a", label: "أبها" },
      { value: "b", label: "مكة" },
    ],
  },
  {
    id: "day",
    type: "date",
    header: "التاريخ",
    accessor: () => "2026-12-22",
    width: 220,
  },
  { id: "done", type: "boolean", header: "مكتمل", accessor: () => false },
]
export function Fixture() {
  const [rows, set] = useState(data)
  const [commits, log] = useState<string[]>([])
  const [selection, report] = useState<string[]>([])
  const [query, search] = useState("")
  return (
    <div style={{ maxWidth: 660, margin: "auto" }}>
      <h1>السجلات</h1>
      <button onClick={() => set(rows.slice(1))}>حذف</button>
      <button onClick={() => search("سجل")}>بحث</button>
      <output id="selection">{selection.join(",")}</output>
      <output id="commits">{commits.join(",")}</output>
      <DataTable
        query={query}
        onSelectionChange={report}
        data={rows}
        columns={columns}
        getRowId={(r) => String(r.id)}
        rowMenu={() => <MenuItem value="open">فتح</MenuItem>}
        onCellCommit={(id, key, value) => {
          log((prev) => [...prev, id])
          set(
            rows.map((r) =>
              String(r.id) === id ? { ...r, [key]: Number(value) } : r
            )
          )
        }}
      />
    </div>
  )
}
createRoot(document.getElementById("root")!).render(
  <BannaaProvider>
    {location.search === "?orders" ? <OrdersFixture /> : <Fixture />}
  </BannaaProvider>
)
