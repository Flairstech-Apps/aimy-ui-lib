import { Phone } from "lucide-react"
import { Button } from "@/components/button"
import { Card, CardFacts, CardFoot, CardHead, CardSummary, CardTitle, CardType } from "@/components/card"
import { Tag } from "@/components/tag"
import { toast, Toaster } from "@/components/toast"

type State = "reply" | "meeting" | "new"
type Contact = { id: string; name: string; role: string; company: string; lastCall: string; state: State }

const STATES: Record<State, { tone: "warn" | "ok" | "info"; word: string; status?: "warn" | "ok" }> = {
  reply: { tone: "warn", word: "بانتظار الرد", status: "warn" },
  meeting: { tone: "ok", word: "اجتماع محجوز", status: "ok" },
  new: { tone: "info", word: "جهة اتصال جديدة" },
}

const CONTACTS: Contact[] = [
  { id: "1", name: "يوسف أمين", role: "مدير المشتريات", company: "هاربور فودز", lastCall: "آخر مكالمة: أمس", state: "reply" },
  { id: "2", name: "مريم فاروق", role: "المديرة المالية", company: "دلتا للمنسوجات", lastCall: "آخر مكالمة: منذ ٣ أيام", state: "meeting" },
  { id: "3", name: "عمر نبيل", role: "مدير العمليات", company: "النيل للأدوية", lastCall: "آخر مكالمة: منذ أسبوع", state: "reply" },
  { id: "4", name: "سلمى فتحي", role: "رئيسة قسم المبيعات", company: "أوريون للاتصالات", lastCall: "لم نتصل بها بعد", state: "new" },
  { id: "5", name: "كريم سعيد", role: "المدير العام", company: "أطلس للطاقة", lastCall: "آخر مكالمة: اليوم", state: "meeting" },
]

export default function Screen() {
  const call = (c: Contact) => toast(`جارٍ الاتصال بـ${c.name}`)
  const open = (c: Contact) => toast(`فُتح ملف ${c.name}`)
  return (
    <main dir="rtl" lang="ar" className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">جهات الاتصال لفريق القاهرة</h1>
      <p className="text-sm text-ink-secondary">٥ جهات اتصال، اثنتان منها بانتظار الرد.</p>
      <ul className="grid gap-3">
        {CONTACTS.map((c) => {
          const s = STATES[c.state]
          return (
            <li key={c.id}>
              <Card status={s.status}>
                <CardHead>
                  <Tag tone={s.tone}>{s.word}</Tag>
                  <CardType>جهة اتصال</CardType>
                </CardHead>
                <CardTitle level={2} onClick={() => open(c)}>{c.name}</CardTitle>
                <CardSummary>
                  {c.role}، {c.company}
                </CardSummary>
                <CardFacts>
                  <p>{c.lastCall}</p>
                </CardFacts>
                <CardFoot>
                  <Button size="sm" variant="brand" onClick={() => call(c)}>
                    <Phone aria-hidden="true" />
                    اتصل بـ{c.name.split(" ")[0]}
                  </Button>
                </CardFoot>
              </Card>
            </li>
          )
        })}
      </ul>
      <Toaster />
    </main>
  )
}
