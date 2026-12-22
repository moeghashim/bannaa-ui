# Arabic component coverage

The shadcn search returned 63 UI entries for `ui-sdk-nova`. The CLI produced 62 component files. The remaining entry, Form, has an empty manifest. The gallery includes a native form example in its place.

The Playwright suite renders every row together in Chromium under Bannaa, Terminal, Diwan and Zellij in both modes. **Base** means RTL layout at 360 and 1280 CSS pixels, horizontal overflow, clipped control text, console errors, focus outlines and an axe scan of the gallery at desktop width. It covers the examples as rendered, with Arabic digits. Arrow, popup and search checks run once, in Bannaa light, because themes change only tokens. The chart reads chronologically from the left.

“Works as is” applies to the tested composition. “Works with our fix” includes prop choices, SDK composition and the scoped stylesheet. This is not a screen reader audit. Closed overlays are outside the base axe scan. Browser-native labels, gesture physics, individual glyph outlines and every possible state or variant remain unverified.

| Registry item | Status | Evidence beyond Base or example tested |
| --- | --- | --- |
| accordion | Works as is | Payment question and disclosure trigger |
| alert | Works as is | Arabic order update |
| alert-dialog | Works as is | Confirmation opens RTL |
| aspect-ratio | Works as is | Arabic caption fits the reserved space |
| attachment | Works as is | Invoice title |
| avatar | Works as is | Arabic fallback initial |
| badge | Works with our fix | Flexible height fits مُؤَكَّد after the fixed height clipped it |
| breadcrumb | Works with our fix | Arabic navigation name and mirrored chevron |
| bubble | Works as is | Arabic question |
| button | Works as is | Arabic save action |
| button-group | Works as is | Publish and save actions with an Arabic group name |
| calendar | Works with our fix | SDK heading outside the grid, narrow weekday names and Arabic navigation labels. Left advances a day and Right returns |
| card | Works with our fix | Room for marks in the heading |
| carousel | Works with our fix | Arabic role descriptions and button names. Mirrored arrows and viewport keys change active slide |
| chart | Works as is | Arabic sales bars with a formatted tooltip |
| checkbox | Works as is | Nested text label |
| code-block | Works as is | Isolated code and Arabic header. Default copy action omitted because its live text is English |
| collapsible | Works as is | Opening hours disclosure |
| combobox | Works with our fix | Folding matches ابها to أبها. Explicit name and no unnamed trigger |
| command | Works with our fix | Folding matches اضافه to إضافة. Empty status outside listbox, Arabic input name and stronger border |
| context-menu | Works as is | Left opens the submenu on the left and Right returns focus |
| dialog | Works with our fix | Arabic close control replaces the English default |
| drawer | Works with our fix | Right edge verified with swipeDirection set to right. Avoid the default English resize handle |
| dropdown-menu | Works as is | Right edges align. Left opens the submenu and Right returns |
| empty | Works as is | Arabic empty orders state |
| field | Works as is | Street address label and description |
| form | Known problem | No files returned. Example uses field, input and button |
| hover-card | Works as is | Arabic preview opens on hover |
| input | Works as is | Vocalized city name |
| input-group | Works with our fix | Foreground token for the unit addon fixes dark contrast |
| input-otp | Works with our fix | Pattern accepts Arabic and Persian digits. Right and Left move between slots |
| item | Works with our fix | Title line height accommodates vowel marks |
| kbd | Works as is | Isolated Latin key |
| label | Works with our fix | Extra line height for Arabic labels |
| marker | Works as is | Arabic day separator |
| menubar | Works as is | Left and Right move between triggers and enter and leave a submenu |
| message | Works as is | Arabic pickup confirmation |
| message-scroller | Works with our fix | Arabic viewport name replaces Messages |
| native-select | Works as is | Native language options. Typeahead belongs to the browser |
| navigation-menu | Works as is | Left focuses the second link and Right returns |
| pagination | Works with our fix | Arabic text and accessible names. Both icons mirrored |
| popover | Works as is | Start alignment matches the trigger’s right edge |
| progress | Works as is | Arabic upload label |
| questionnaire | Works as is | Left and Right move between radio choices |
| radio-group | Works as is | Horizontal focus follows RTL arrows |
| resizable | Works as is | Left grows the first panel and Right restores it |
| scroll-area | Works as is | Constrained city list |
| select | Works with our fix | Shared folding filter and right-edge alignment |
| separator | Works as is | Divider between order and total |
| sheet | Works with our fix | Right edge verified. CSS corrects reversed motion and example replaces the English close control |
| sidebar | Known problem | Desktop opens from the right. Collapsed controls hidden. Mobile heading and description remain English |
| skeleton | Works as is | Named Arabic loading status |
| slider | Works with our fix | Wrapping label names the range input. Formatted values, visible thumb focus and RTL increments |
| spinner | Works with our fix | Arabic accessible name overrides Loading |
| switch | Works as is | Arabic notification label |
| table | Works as is | Quantity follows digit settings |
| tabs | Works as is | Left and Right move between order views |
| textarea | Works as is | Arabic delivery instructions |
| toast | Works with our fix | Arabic notification region and close action through ToastRegion |
| toggle | Works as is | Arabic pin action |
| toggle-group | Works as is | Left and Right move between views |
| tooltip | Works as is | Arabic tooltip opens on hover |
| trace | Works as is | Search step title |

## Minimal reproductions

Use a UI SDK Nova project initialized with RTL, with `<html lang="ar" dir="rtl">`. These examples describe the upstream defaults without Bannaa CSS.

- **Form**. Search for the registry UI items and inspect the form item. It has a name and type but no files or dependencies. Adding it yields no form module.
- **Calendar**. Render `<Calendar locale="ar" />`. Header abbreviations repeat ال because the component slices two characters. Previous and Next retain English accessible names. Axe also flags the heading in the grid caption. The example supplies UI SDK calendar children instead.
- **Command**. Render `<Command><CommandInput placeholder="بحث" /><CommandList><CommandEmpty>لا نتائج</CommandEmpty><CommandItem value="a">طلب</CommandItem></CommandList></Command>`. Axe reports a status inside a listbox. Move CommandEmpty after CommandList.
- **Sheet**. Render `<Sheet defaultOpen><SheetContent side="right"><SheetTitle>طلب</SheetTitle></SheetContent></Sheet>`. Inspect the starting translation. The right-anchored panel has negative horizontal translation in RTL and starts inside the page. Its physical edge requires positive translation.
- **Sidebar**. Below 768px, open `<SidebarProvider><Sidebar side="right" /><SidebarTrigger /></SidebarProvider>`. Inspect the dialog name and description. The mobile implementation supplies “Sidebar” and “Displays the mobile sidebar.” internally. Trigger labels do not replace them.
- **Badge**. Render `<Badge>مُؤَكَّد</Badge>` in Bannaa and compare scroll height to client height. The fixed height and hidden overflow leave insufficient space for marks.

Other English strings to check when expanding these examples include breadcrumb and pagination ellipses, combobox chip removal, command dialog defaults, calendar dropdowns, the drawer handle, sidebar rail, message scrolling button and code copy announcements. Prefer explicit Arabic labels or compose public primitives where defaults are inaccessible.
