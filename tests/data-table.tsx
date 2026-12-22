import { createRoot } from "react-dom/client"
import { useState } from "react"
import "@/index.css"
import { BannaaProvider } from "@/components/bannaa"
import { DataTable, type RecordColumn } from "@/components/data-table"
import { MenuItem } from "@ui-sdk/react/menu"
import { Orders, type Order } from "@/components/orders-table"
import "@/components/dashboard.css"
export function OrdersFixture() {
  const [rows, setRows] = useState<Order[]>([
    { id: 10, name: "سجل", city: "أبها", ago: 1, st: "prep", amt: 13 },
  ])
  return (
    <div data-slot="dashboard">
      <Orders
        t={(s) => s}
        rows={rows}
        query=""
        filter=""
        onFilter={() => {}}
        complete={(ids) =>
          setRows(
            rows.map((o) => (ids.includes(o.id) ? { ...o, st: "done" } : o))
          )
        }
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
const columns: RecordColumn<Row>[] = [
  {
    id: "id",
    type: "number",
    header: "المعرّف",
    accessor: (r) => r.id,
    width: 120,
  },
  { id: "name", type: "text", header: "الاسم", accessor: (r) => r.name },
  {
    id: "amount",
    type: "number",
    header: "المبلغ",
    accessor: (r) => r.amount,
    editable: true,
    aggregate: "sum",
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
  return (
    <div style={{ maxWidth: 660, margin: "auto" }}>
      <h1>السجلات</h1>
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(r) => String(r.id)}
        rowMenu={() => <MenuItem value="open">فتح</MenuItem>}
        onCellCommit={(id, key, value) =>
          set(
            rows.map((r) =>
              String(r.id) === id ? { ...r, [key]: Number(value) } : r
            )
          )
        }
      />
    </div>
  )
}
createRoot(document.getElementById("root")!).render(
  <BannaaProvider>
    {location.search === "?orders" ? <OrdersFixture /> : <Fixture />}
  </BannaaProvider>
)
