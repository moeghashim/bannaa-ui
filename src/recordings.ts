import type { ScreenSpec } from "./components/screen-catalogue"
export const recordings = [
  {
    title: "مواعيد العيادة",
    prompt: "أنشئ شاشة لحجز موعد في العيادة مع عرض الفترات المتاحة.",
    sections: [
      {
        layout: "stack",
        items: [
          { type: "heading", text: "حجز موعد في العيادة" },
          {
            type: "tabs",
            label: "الفترات المتاحة",
            items: [
              {
                label: "صباحًا",
                text: "تتوفر مواعيد في عيادة الأسنان وطب الأسرة.",
              },
              { label: "مساءً", text: "تتوفر مواعيد في عيادة الأسنان فقط." },
            ],
          },
        ],
      },
      {
        layout: "grid",
        items: [
          {
            type: "select",
            name: "clinic",
            label: "العيادة",
            options: ["طب الأسرة", "الأسنان"],
          },
          {
            type: "select",
            name: "period",
            label: "الفترة المفضلة",
            options: ["صباحًا", "مساءً"],
          },
        ],
      },
      {
        layout: "stack",
        items: [
          { type: "switch", name: "reminder", label: "ذكّرني قبل الموعد" },
          { type: "button", action: "book", label: "طلب موعد" },
        ],
      },
    ],
  },
  {
    title: "فاتورة",
    prompt: "Build an Arabic invoice with itemized costs and a payment action.",
    sections: [
      {
        layout: "stack",
        items: [
          { type: "heading", text: "فاتورة خدمات التصميم" },
          { type: "badge", text: "بانتظار الدفع" },
          {
            type: "table",
            columns: ["الخدمة", "الكمية", "المبلغ بالريال"],
            rows: [
              ["تصميم الهوية", 1, 3200],
              ["قوالب العروض", 3, 900],
            ],
          },
          { type: "stat", label: "الإجمالي بالريال السعودي", value: 4100 },
          { type: "button", label: "متابعة الدفع", action: "pay" },
        ],
      },
    ],
  },
  {
    title: "طلب توظيف",
    prompt: "صمّم نموذجًا للتقدّم إلى وظيفة في فريق المنتج.",
    sections: [
      {
        layout: "stack",
        items: [
          { type: "heading", text: "انضم إلى فريق المنتج" },
          { type: "text", text: "حدّد الدور الذي يهمّك وأخبرنا عن خبرتك." },
          { type: "input", label: "المسمّى الوظيفي الحالي", name: "role" },
          {
            type: "select",
            label: "المجال",
            name: "area",
            options: ["التصميم", "الهندسة", "إدارة المنتج"],
          },
          {
            type: "textarea",
            label: "ما المشروع الذي تفتخر به؟",
            name: "project",
          },
          { type: "button", action: "apply", label: "إرسال الطلب" },
        ],
      },
    ],
  },
  {
    title: "تقرير المبيعات",
    prompt: "Compare monthly sales and orders, with highlights in Arabic.",
    sections: [
      {
        layout: "stack",
        items: [
          { type: "heading", text: "تقرير المبيعات الفصلي" },
          { type: "alert", text: "سجّل شهر مارس أعلى مبيعات الربع." },
        ],
      },
      {
        layout: "grid",
        items: [
          { type: "stat", label: "المبيعات بالريال", value: 42800 },
          { type: "stat", label: "الطلبات", value: 214 },
        ],
      },
      {
        layout: "stack",
        items: [
          {
            type: "line",
            label: "المبيعات بالريال",
            data: [
              { label: "يناير", current: 12000 },
              { label: "فبراير", current: 14000 },
              { label: "مارس", current: 16800 },
            ],
          },
          {
            type: "bar",
            label: "الطلبات",
            data: [
              { label: "يناير", current: 60 },
              { label: "فبراير", current: 70 },
              { label: "مارس", current: 84 },
            ],
          },
          {
            type: "list",
            items: ["ارتفعت المبيعات شهريًا.", "ظلّ متوسط قيمة الطلب ثابتًا."],
          },
          { type: "empty", text: "لا توجد مرتجعات لهذا الربع" },
        ],
      },
    ],
  },
] satisfies (ScreenSpec & { title: string; prompt: string })[]

export function snapshot(sections: ScreenSpec["sections"], step: number) {
  let remaining = step
  return {
    sections: sections
      .map((s) => {
        const items = s.items.slice(0, Math.max(0, remaining))
        remaining -= items.length
        return { ...s, items }
      })
      .filter((s) => s.items.length),
  }
}
