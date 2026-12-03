import { Database, Home, MessageSquare, Settings } from "lucide-react"
import { AimyMark } from "@/components/aimy-mark"
import { AppShell, Page, PageHead } from "@/components/app-shell"
import { Button } from "@/components/button"
import { Rail } from "@/components/rail"
import { SideNav, SideNavRead, type SideNavPage } from "@/components/side-nav"
import { toast, Toaster } from "@/components/toast"
import { Topnav, UserMenu } from "@/components/topnav"
import { MenuItem } from "@/components/menu"

const retry = () => toast("Syncing the 3 sources again")

const pages: SideNavPage[] = [
  { id: "home", label: "Home", href: "/", icon: <Home aria-hidden="true" /> },
  {
    id: "sources",
    label: "Sources",
    href: "/sources",
    icon: <Database aria-hidden="true" />,
    badge: 42,
    current: true,
    read: (
      <SideNavRead state="detected" tone="warn" action={{ label: "Sync the 3 again", onClick: retry }}>
        <b>3 of 42 sources</b> failed their last sync, so answers miss what changed in them.
      </SideNavRead>
    ),
  },
  { id: "answers", label: "Answers", href: "/answers", icon: <MessageSquare aria-hidden="true" />, badge: 128 },
  { id: "settings", label: "Settings", href: "/settings", icon: <Settings aria-hidden="true" /> },
]

export default function Screen() {
  return (
    <>
      <AppShell
        topnav={
          <Topnav
            logo={<AimyMark variant="lockup" title="AiMY Knowledge" />}
            products={[
              { label: "Sales", href: "/sales" },
              { label: "Knowledge", current: true },
              { label: "Talent", href: "/talent" },
            ]}
            actions={
              <UserMenu name="Engy Hassan" role="Knowledge lead">
                <MenuItem onSelect={() => toast("Signed out")}>Sign out</MenuItem>
              </UserMenu>
            }
          />
        }
        rail={
          <Rail>
            <SideNav pages={pages} label="Knowledge pages" />
          </Rail>
        }
      >
        <Page>
          <PageHead
            title="Sources"
            stamp="Synced 09:12"
            lead="42 connected sources. 3 failed their last sync, so answers miss what changed in them."
            actions={
              <Button variant="brand" onClick={retry}>
                Sync the 3 again
              </Button>
            }
          />
        </Page>
      </AppShell>
      <Toaster />
    </>
  )
}
