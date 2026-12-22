import { DatePicker } from "@/components/date-picker"
import { SelectInput, SelectList } from "@ui-sdk/react/select"
import { useState } from "react"
import { ChartLine } from "@/components/chart-line"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ChartBar } from "@/components/chart-bar"
import { arabicFilter } from "@/lib/arabic"
const cities = ["الرياض", "مكة", "أبها"]
export function Gallery() {
  const [rtl, set] = useState(false)
  const data = ["السبت", "الأحد", "الاثنين", "الثلاثاء"].map((label, i) => ({
    label,
    current: 100 + i * 25,
    previous: 70 + i * 12,
  }))
  const direction = rtl ? "rtl" : undefined
  return (
    <main className="mx-auto grid max-w-4xl gap-8 p-6">
      <h1 className="text-3xl">معرض المكوّنات</h1>
      <section className="grid min-w-0 gap-4 sm:grid-cols-2">
        <DatePicker />
        <DatePicker mode="range" />
      </section>
      <Card>
        <CardHeader>
          <CardTitle>إعدادات المتجر</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Tabs defaultValue="store">
            <TabsList aria-label="الإعدادات">
              {["المتجر", "الشحن", "الدفع"].map((name, i) => (
                <TabsTrigger
                  key={name}
                  value={["store", "shipping", "payment"][i]}
                >
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="store">بيانات المتجر</TabsContent>
            <TabsContent value="shipping">طرق الشحن</TabsContent>
            <TabsContent value="payment">طرق الدفع</TabsContent>
          </Tabs>
          <Separator />
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>س</AvatarFallback>
            </Avatar>
            متجر سدرة<Badge>نشط</Badge>
          </div>
          <Label htmlFor="name">اسم المتجر</Label>
          <Input id="name" defaultValue="سدرة" />
          <Select filter={arabicFilter} defaultValue={cities[0]}>
            <SelectTrigger aria-label="المدينة">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectInput
                aria-label="بحث في المدن"
                className="w-full border-b p-2"
              />
              <SelectList>
                {cities.map((c) => (
                  <SelectItem value={c} key={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectList>
            </SelectContent>
          </Select>
          <Label htmlFor="note">تعليمات التوصيل</Label>
          <Textarea id="note" />
          <Label>
            <Checkbox />
            تغليف الهدايا
          </Label>
          <Label>
            <Switch />
            إشعارات الطلبات
          </Label>
          <Dialog>
            <DialogTrigger render={<Button />}>مراجعة</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogTitle>مراجعة الإعدادات</DialogTitle>
              <DialogClose render={<Button />}>إغلاق</DialogClose>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
      <Alert>
        <AlertTitle>الشحن</AlertTitle>
        <AlertDescription>التوصيل متاح في جميع المدن</AlertDescription>
      </Alert>
      <Skeleton className="h-5 w-1/2" />
      <Button variant="outline" aria-pressed={rtl} onClick={() => set(!rtl)}>
        بدء الرسم من اليمين
      </Button>
      <ChartBar
        title="الطلبات حسب اليوم"
        data={data}
        timeDirection={direction}
      />
      <ChartLine
        title="الطلبات حسب اليوم"
        data={data}
        timeDirection={direction}
      />
    </main>
  )
}
