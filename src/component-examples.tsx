import { useBannaa } from "@/components/bannaa"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import {
  Attachment,
  AttachmentContent,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import { Calendar, CalendarDay } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { Marker, MarkerContent } from "@/components/ui/marker"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Toast,
  ToastClose,
  ToastRegion,
  ToastTitle,
  toast,
} from "@/components/ui/toast"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Trace, TraceLine, TraceTitle } from "@/components/ui/trace"
import { arabicFilter, formatNumber } from "@/lib/arabic"
import { Bar, BarChart } from "recharts"
export const examples = [
  { id: "input", title: "حقل نص", group: "الإدخال والاختيار", Demo: InputDemo },
  {
    id: "textarea",
    title: "نص طويل",
    group: "الإدخال والاختيار",
    Demo: TextareaDemo,
  },
  { id: "label", title: "تسمية", group: "الإدخال والاختيار", Demo: LabelDemo },
  { id: "field", title: "حقل", group: "الإدخال والاختيار", Demo: FieldDemo },
  { id: "form", title: "نموذج", group: "الإدخال والاختيار", Demo: FormDemo },
  {
    id: "input-group",
    title: "حقل مركّب",
    group: "الإدخال والاختيار",
    Demo: InputGroupDemo,
  },
  {
    id: "input-otp",
    title: "رمز التحقق",
    group: "الإدخال والاختيار",
    Demo: InputOtpDemo,
  },
  {
    id: "checkbox",
    title: "مربّع تحديد",
    group: "الإدخال والاختيار",
    Demo: CheckboxDemo,
  },
  {
    id: "switch",
    title: "مفتاح",
    group: "الإدخال والاختيار",
    Demo: SwitchDemo,
  },
  {
    id: "radio-group",
    title: "خيارات",
    group: "الإدخال والاختيار",
    Demo: RadioGroupDemo,
  },
  {
    id: "select",
    title: "قائمة اختيار",
    group: "الإدخال والاختيار",
    Demo: SelectDemo,
  },
  {
    id: "native-select",
    title: "قائمة النظام",
    group: "الإدخال والاختيار",
    Demo: NativeSelectDemo,
  },
  {
    id: "combobox",
    title: "بحث واختيار",
    group: "الإدخال والاختيار",
    Demo: ComboboxDemo,
  },
  {
    id: "command",
    title: "لوحة الأوامر",
    group: "الإدخال والاختيار",
    Demo: CommandDemo,
  },
  {
    id: "calendar",
    title: "تقويم",
    group: "الإدخال والاختيار",
    Demo: CalendarDemo,
  },
  {
    id: "slider",
    title: "منزلق",
    group: "الإدخال والاختيار",
    Demo: SliderDemo,
  },
  {
    id: "questionnaire",
    title: "استبيان",
    group: "الإدخال والاختيار",
    Demo: QuestionnaireDemo,
  },
  { id: "button", title: "زر", group: "الأفعال والتنقّل", Demo: ButtonDemo },
  {
    id: "button-group",
    title: "مجموعة أزرار",
    group: "الأفعال والتنقّل",
    Demo: ButtonGroupDemo,
  },
  {
    id: "toggle",
    title: "زر تبديل",
    group: "الأفعال والتنقّل",
    Demo: ToggleDemo,
  },
  {
    id: "toggle-group",
    title: "أزرار تبديل",
    group: "الأفعال والتنقّل",
    Demo: ToggleGroupDemo,
  },
  { id: "tabs", title: "تبويبات", group: "الأفعال والتنقّل", Demo: TabsDemo },
  {
    id: "breadcrumb",
    title: "مسار التنقّل",
    group: "الأفعال والتنقّل",
    Demo: BreadcrumbDemo,
  },
  {
    id: "pagination",
    title: "ترقيم الصفحات",
    group: "الأفعال والتنقّل",
    Demo: PaginationDemo,
  },
  {
    id: "navigation-menu",
    title: "قائمة التنقّل",
    group: "الأفعال والتنقّل",
    Demo: NavigationMenuDemo,
  },
  {
    id: "menubar",
    title: "شريط القوائم",
    group: "الأفعال والتنقّل",
    Demo: MenubarDemo,
  },
  {
    id: "sidebar",
    title: "شريط جانبي",
    group: "الأفعال والتنقّل",
    Demo: SidebarDemo,
  },
  { id: "alert", title: "تنبيه", group: "النوافذ والتنبيهات", Demo: AlertDemo },
  {
    id: "alert-dialog",
    title: "تأكيد",
    group: "النوافذ والتنبيهات",
    Demo: AlertDialogDemo,
  },
  {
    id: "dialog",
    title: "نافذة حوار",
    group: "النوافذ والتنبيهات",
    Demo: DialogDemo,
  },
  {
    id: "sheet",
    title: "لوحة جانبية",
    group: "النوافذ والتنبيهات",
    Demo: SheetDemo,
  },
  { id: "drawer", title: "درج", group: "النوافذ والتنبيهات", Demo: DrawerDemo },
  {
    id: "popover",
    title: "نافذة منبثقة",
    group: "النوافذ والتنبيهات",
    Demo: PopoverDemo,
  },
  {
    id: "hover-card",
    title: "بطاقة عند المرور",
    group: "النوافذ والتنبيهات",
    Demo: HoverCardDemo,
  },
  {
    id: "tooltip",
    title: "تلميح",
    group: "النوافذ والتنبيهات",
    Demo: TooltipDemo,
  },
  {
    id: "dropdown-menu",
    title: "قائمة منسدلة",
    group: "النوافذ والتنبيهات",
    Demo: DropdownMenuDemo,
  },
  {
    id: "context-menu",
    title: "قائمة سياق",
    group: "النوافذ والتنبيهات",
    Demo: ContextMenuDemo,
  },
  { id: "toast", title: "إشعار", group: "النوافذ والتنبيهات", Demo: ToastDemo },
  {
    id: "accordion",
    title: "أقسام قابلة للطي",
    group: "المحتوى والتخطيط",
    Demo: AccordionDemo,
  },
  {
    id: "collapsible",
    title: "محتوى قابل للطي",
    group: "المحتوى والتخطيط",
    Demo: CollapsibleDemo,
  },
  {
    id: "aspect-ratio",
    title: "نسبة الأبعاد",
    group: "المحتوى والتخطيط",
    Demo: AspectRatioDemo,
  },
  {
    id: "avatar",
    title: "صورة رمزية",
    group: "المحتوى والتخطيط",
    Demo: AvatarDemo,
  },
  { id: "badge", title: "شارة", group: "المحتوى والتخطيط", Demo: BadgeDemo },
  { id: "card", title: "بطاقة", group: "المحتوى والتخطيط", Demo: CardDemo },
  {
    id: "carousel",
    title: "عرض شرائح",
    group: "المحتوى والتخطيط",
    Demo: CarouselDemo,
  },
  {
    id: "chart",
    title: "رسم بياني",
    group: "المحتوى والتخطيط",
    Demo: ChartDemo,
  },
  {
    id: "empty",
    title: "حالة فارغة",
    group: "المحتوى والتخطيط",
    Demo: EmptyDemo,
  },
  { id: "item", title: "عنصر", group: "المحتوى والتخطيط", Demo: ItemDemo },
  { id: "kbd", title: "اختصار", group: "المحتوى والتخطيط", Demo: KbdDemo },
  {
    id: "progress",
    title: "تقدّم",
    group: "المحتوى والتخطيط",
    Demo: ProgressDemo,
  },
  {
    id: "resizable",
    title: "ألواح مرنة",
    group: "المحتوى والتخطيط",
    Demo: ResizableDemo,
  },
  {
    id: "scroll-area",
    title: "منطقة تمرير",
    group: "المحتوى والتخطيط",
    Demo: ScrollAreaDemo,
  },
  {
    id: "separator",
    title: "فاصل",
    group: "المحتوى والتخطيط",
    Demo: SeparatorDemo,
  },
  {
    id: "skeleton",
    title: "هيكل تحميل",
    group: "المحتوى والتخطيط",
    Demo: SkeletonDemo,
  },
  {
    id: "spinner",
    title: "مؤشّر تحميل",
    group: "المحتوى والتخطيط",
    Demo: SpinnerDemo,
  },
  { id: "table", title: "جدول", group: "المحتوى والتخطيط", Demo: TableDemo },
  {
    id: "attachment",
    title: "مرفق",
    group: "المحادثة والمرفقات",
    Demo: AttachmentDemo,
  },
  {
    id: "bubble",
    title: "فقاعة",
    group: "المحادثة والمرفقات",
    Demo: BubbleDemo,
  },
  {
    id: "message",
    title: "رسالة",
    group: "المحادثة والمرفقات",
    Demo: MessageDemo,
  },
  {
    id: "message-scroller",
    title: "سجلّ الرسائل",
    group: "المحادثة والمرفقات",
    Demo: MessageScrollerDemo,
  },
  {
    id: "marker",
    title: "علامة",
    group: "المحادثة والمرفقات",
    Demo: MarkerDemo,
  },
  { id: "trace", title: "تتبّع", group: "المحادثة والمرفقات", Demo: TraceDemo },
  {
    id: "code-block",
    title: "مقطع برمجي",
    group: "المحادثة والمرفقات",
    Demo: CodeBlockDemo,
  },
]
function InputDemo() {
  return <Input aria-label="المدينة" defaultValue="مَكّة المُكَرَّمة" />
}
function TextareaDemo() {
  return <Textarea aria-label="ملاحظات" placeholder="اكتب تعليمات التوصيل" />
}
function LabelDemo() {
  return (
    <Label>
      اسم المتجر
      <Input />
    </Label>
  )
}
function FieldDemo() {
  return (
    <Field>
      <FieldLabel htmlFor="address">العنوان</FieldLabel>
      <Input id="address" />
      <FieldDescription>اكتب اسم الشارع والحيّ</FieldDescription>
    </Field>
  )
}
function FormDemo() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Field>
        <FieldLabel htmlFor="product">المنتج</FieldLabel>
        <Input id="product" required />
        <Button>حفظ</Button>
      </Field>
    </form>
  )
}
function InputGroupDemo() {
  return (
    <InputGroup>
      <InputGroupInput aria-label="الوزن" />
      <InputGroupAddon align="inline-end">كجم</InputGroupAddon>
    </InputGroup>
  )
}
function InputOtpDemo() {
  return (
    <InputOTP pattern={/[0-9٠-٩۰-۹]/} aria-label="رمز التحقق" maxLength={4}>
      <InputOTPGroup>
        {[0, 1, 2, 3].map((index) => (
          <InputOTPSlot key={index} index={index} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}
function CheckboxDemo() {
  return (
    <Label>
      <Checkbox />
      تغليف الهديّة
    </Label>
  )
}
function SwitchDemo() {
  return (
    <Label>
      <Switch />
      تنبيهات الشحن
    </Label>
  )
}
function RadioGroupDemo() {
  return (
    <RadioGroup aria-label="التوصيل" className="flex" defaultValue="normal">
      <Label>
        <RadioGroupItem value="normal" />
        عاديّ
      </Label>
      <Label>
        <RadioGroupItem value="fast" />
        سريع
      </Label>
    </RadioGroup>
  )
}
function SelectDemo() {
  return (
    <Select filter={arabicFilter} defaultValue="أبها">
      <SelectTrigger aria-label="المدينة">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="أبها">أبها</SelectItem>
        <SelectItem value="جدة">جدة</SelectItem>
      </SelectContent>
    </Select>
  )
}
function NativeSelectDemo() {
  return (
    <NativeSelect aria-label="اللغة">
      <NativeSelectOption>العربيّة</NativeSelectOption>
      <NativeSelectOption>الإنجليزيّة</NativeSelectOption>
    </NativeSelect>
  )
}
function ComboboxDemo() {
  return (
    <Combobox filter={arabicFilter}>
      <ComboboxInput
        showTrigger={false}
        aria-label="المدينة"
        placeholder="ابحث عن مدينة"
      />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="أبها">أبها</ComboboxItem>
          <ComboboxItem value="جدّة">جدّة</ComboboxItem>
        </ComboboxList>
        <ComboboxEmpty>لا نتائج</ComboboxEmpty>
      </ComboboxContent>
    </Combobox>
  )
}
function CommandDemo() {
  return (
    <Command filter={arabicFilter}>
      <CommandInput placeholder="ابحث عن أمر" />
      <CommandList aria-label="الأوامر">
        <CommandItem value="إضافة طلب">إضافة طلب</CommandItem>
        <CommandItem value="تعديل">تعديل</CommandItem>
      </CommandList>
      <CommandEmpty>لا نتائج</CommandEmpty>
    </Command>
  )
}
function CalendarDemo() {
  const { digits } = useBannaa()
  return (
    <Calendar locale={`ar-u-nu-${digits}`} weekdayFormat="narrow">
      <div className="flex justify-between gap-2 text-sm">
        <CalendarPrevious aria-label="الشهر السابق">السابق</CalendarPrevious>
        <CalendarHeading />
        <CalendarNext aria-label="الشهر التالي">التالي</CalendarNext>
      </div>
      <CalendarGrid>
        <CalendarWeekdays>
          {(index) => <CalendarWeekday index={index} />}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => <CalendarDay value={cell.date} />}
        </CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  )
}
function SliderDemo() {
  const { digits } = useBannaa()
  return (
    <label>
      الصوت
      <Slider format={(v) => formatNumber(v, digits)} defaultValue={[40]} />
    </label>
  )
}
function QuestionnaireDemo() {
  return (
    <Questionnaire>
      <QuestionnaireItem name="delivery">
        <QuestionnaireTitle>كيف كان التوصيل؟</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="good">جيّد</QuestionnaireChoice>
          <QuestionnaireChoice value="late">متأخّر</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
    </Questionnaire>
  )
}
function ButtonDemo() {
  return <Button>حفظ التغييرات</Button>
}
function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="المسودة">
      <Button>نشر</Button>
      <Button variant="outline" className="border-input">
        حفظ
      </Button>
    </ButtonGroup>
  )
}
function ToggleDemo() {
  return <Toggle>تثبيت</Toggle>
}
function ToggleGroupDemo() {
  return (
    <ToggleGroup aria-label="العرض">
      <ToggleGroupItem value="list">قائمة</ToggleGroupItem>
      <ToggleGroupItem value="grid">شبكة</ToggleGroupItem>
    </ToggleGroup>
  )
}
function TabsDemo() {
  return (
    <Tabs defaultValue="all">
      <TabsList aria-label="الطلبات">
        <TabsTrigger value="all">الكل</TabsTrigger>
        <TabsTrigger value="new">الجديدة</TabsTrigger>
      </TabsList>
      <TabsContent value="all">جميع الطلبات</TabsContent>
      <TabsContent value="new">طلبات اليوم</TabsContent>
    </Tabs>
  )
}
function BreadcrumbDemo() {
  return (
    <Breadcrumb aria-label="مسار التنقّل">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="./">الرئيسية</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>المنتجات</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
function PaginationDemo() {
  return (
    <Pagination aria-label="الصفحات">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#button"
            text="السابقة"
            aria-label="السابقة"
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#card" text="التالية" aria-label="التالية" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
function NavigationMenuDemo() {
  return (
    <NavigationMenu aria-label="المتجر">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="./">الرئيسية</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="?components">المعرض</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
function MenubarDemo() {
  return (
    <Menubar aria-label="المحرّر">
      <MenubarMenu>
        <MenubarTrigger>ملف</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>حفظ</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>مشاركة</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>نسخ العنوان</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>تحرير</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>قصّ</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
function SidebarDemo() {
  return (
    <SidebarProvider defaultOpen={false} className="min-h-0">
      <Sidebar side="right">
        <SidebarContent className="p-5">
          إدارة المتجر
          <SidebarTrigger aria-label="إغلاق القائمة" />
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger aria-label="فتح القائمة" />
    </SidebarProvider>
  )
}
function AlertDemo() {
  return (
    <Alert>
      <AlertTitle>تم الحفظ</AlertTitle>
      <AlertDescription>حُدِّثت بيانات المتجر</AlertDescription>
    </Alert>
  )
}
function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button />}>حذف الطلب</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>حذف الطلب؟</AlertDialogTitle>
        <AlertDialogDescription>
          لا يمكن التراجع عن الحذف.
        </AlertDialogDescription>
        <AlertDialogCancel>إلغاء</AlertDialogCancel>
        <AlertDialogAction>حذف</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  )
}
function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>مراجعة</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>مراجعة الطلب</DialogTitle>
        <DialogClose>إغلاق</DialogClose>
      </DialogContent>
    </Dialog>
  )
}
function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger render={<Button />}>التفاصيل</SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="p-5">
        <SheetTitle>تفاصيل الطلب</SheetTitle>
        <SheetClose>إغلاق</SheetClose>
      </SheetContent>
    </Sheet>
  )
}
function DrawerDemo() {
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button />}>السلّة</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>سلّة التسوّق</DrawerTitle>
        <DrawerClose>إغلاق</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
}
function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>الشحن</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>الشحن مجّانيّ</PopoverTitle>
      </PopoverContent>
    </Popover>
  )
}
function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger href="./">بنّاء</HoverCardTrigger>
      <HoverCardContent align="start">أدوات للواجهات العربيّة</HoverCardContent>
    </HoverCard>
  )
}
function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button />}>نشر</TooltipTrigger>
      <TooltipContent>إظهار المنتج للزوّار</TooltipContent>
    </Tooltip>
  )
}
function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>إجراءات</DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>تعديل</DropdownMenuItem>
        <DropdownMenuItem>نسخ</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>مشاركة</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>نسخ العنوان</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
function ContextMenuDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger>انقر بزر الفأرة الأيمن</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>نسخ الرابط</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>مشاركة</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>نسخ العنوان</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  )
}
function ToastDemo() {
  return (
    <>
      <Button onClick={() => toast("حُفِظَت المسودة")}>حفظ المسودة</Button>
      <ToastRegion aria-label="الإشعارات">
        {() => (
          <Toast>
            <ToastTitle />
            <ToastClose aria-label="إغلاق" />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}
function AccordionDemo() {
  return (
    <Accordion>
      <AccordionItem value="payment">
        <AccordionTrigger>كيف أدفع؟</AccordionTrigger>
        <AccordionContent>بالتحويل المصرفيّ</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
function CollapsibleDemo() {
  return (
    <Collapsible>
      <CollapsibleTrigger>مواعيد العمل</CollapsibleTrigger>
      <CollapsibleContent>من الأحد إلى الخميس</CollapsibleContent>
    </Collapsible>
  )
}
function AspectRatioDemo() {
  return (
    <AspectRatio ratio={3}>
      <div className="grid h-full place-items-center bg-muted">غلاف المتجر</div>
    </AspectRatio>
  )
}
function AvatarDemo() {
  return (
    <Avatar>
      <AvatarFallback>ب</AvatarFallback>
    </Avatar>
  )
}
function BadgeDemo() {
  return <Badge>مُؤَكَّد</Badge>
}
function CardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>المبيعات</CardTitle>
      </CardHeader>
      <CardContent>ملخّص الأسبوع</CardContent>
    </Card>
  )
}
function CarouselDemo() {
  return (
    <Carousel
      aria-roledescription="عرض شرائح"
      className="mx-12"
      aria-label="المنتجات"
    >
      <CarouselContent>
        <CarouselItem aria-roledescription="شريحة" aria-label="قهوة">
          قهوة
        </CarouselItem>
        <CarouselItem aria-roledescription="شريحة" aria-label="شاي">
          شاي
        </CarouselItem>
      </CarouselContent>
      <CarouselPrevious aria-label="السابق" />
      <CarouselNext aria-label="التالي" />
    </Carousel>
  )
}
function ChartDemo() {
  const { digits } = useBannaa()
  return (
    <ChartContainer
      config={{ sales: { label: "المبيعات", color: "var(--chart-1)" } }}
      className="h-32 w-full"
    >
      <BarChart data={[{ sales: 8 }, { sales: 12 }]} aria-label="المبيعات">
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(v) => formatNumber(Number(v), digits)}
            />
          }
        />
        <Bar dataKey="sales" fill="var(--color-sales)" />
      </BarChart>
    </ChartContainer>
  )
}
function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>لا توجد طلبات</EmptyTitle>
        <EmptyDescription>ستظهر الطلبات الجديدة هنا</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
function ItemDemo() {
  return (
    <Item variant="outline">
      <ItemContent>
        <ItemTitle>باقة الأعمال</ItemTitle>
        <ItemDescription>اشتراك شهريّ</ItemDescription>
      </ItemContent>
    </Item>
  )
}
function KbdDemo() {
  return (
    <span>
      للبحث اضغط <Kbd>⌘</Kbd>{" "}
      <Kbd>
        <bdi>K</bdi>
      </Kbd>
    </span>
  )
}
function ProgressDemo() {
  return (
    <Progress value={60}>
      <ProgressLabel>رفع الملفات</ProgressLabel>
    </Progress>
  )
}
function ResizableDemo() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-20">
      <ResizablePanel>الملفات</ResizablePanel>
      <ResizableHandle withHandle aria-label="تغيير العرض" />
      <ResizablePanel>المعاينة</ResizablePanel>
    </ResizablePanelGroup>
  )
}
function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-20">
      {["الرياض", "جدة", "مكة", "أبها", "الدمام"].map((city) => (
        <p key={city}>{city}</p>
      ))}
    </ScrollArea>
  )
}
function SeparatorDemo() {
  return (
    <div>
      الطلب
      <Separator className="my-3" />
      الإجمالي
    </div>
  )
}
function SkeletonDemo() {
  return (
    <div role="status" aria-label="جارٍ تحميل الطلب">
      <Skeleton className="h-6 w-40" />
    </div>
  )
}
function SpinnerDemo() {
  return <Spinner aria-label="جارٍ التحميل" />
}
function TableDemo() {
  const { digits } = useBannaa()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>المنتج</TableHead>
          <TableHead>الكمية</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>قهوة</TableCell>
          <TableCell>{formatNumber(12, digits)}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
function AttachmentDemo() {
  return (
    <Attachment>
      <AttachmentContent>
        <AttachmentTitle>فاتورة الشراء</AttachmentTitle>
      </AttachmentContent>
    </Attachment>
  )
}
function BubbleDemo() {
  return (
    <Bubble>
      <BubbleContent>هل الطلب جاهز؟</BubbleContent>
    </Bubble>
  )
}
function MessageDemo() {
  return (
    <Message>
      <MessageContent>طلبك جاهز للاستلام</MessageContent>
    </Message>
  )
}
function MessageScrollerDemo() {
  return (
    <MessageScrollerProvider>
      <MessageScroller className="h-24">
        <MessageScrollerViewport aria-label="الرسائل">
          <MessageScrollerContent>
            <MessageScrollerItem>مرحبًا، كيف نساعدك؟</MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>
  )
}
function MarkerDemo() {
  return (
    <Marker>
      <MarkerContent>اليوم</MarkerContent>
    </Marker>
  )
}
function TraceDemo() {
  return (
    <Trace>
      <TraceLine>
        <TraceTitle>جارٍ البحث في الفهرس</TraceTitle>
      </TraceLine>
    </Trace>
  )
}
function CodeBlockDemo() {
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>الترحيب</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>
        <bdi dir="ltr">{'return "مرحبًا"'}</bdi>
      </CodeBlockContent>
    </CodeBlock>
  )
}
