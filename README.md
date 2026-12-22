<div align="center">

# Bannaa UI · بنّاء

**Build Arabic, right-to-left software that feels native. For people and coding agents.**

واجهات عربية جاهزة للبناء، من اليمين إلى اليسار

[**Live preview →**](https://moeghashim.github.io/bannaa-ui/) · [Plan](PLAN.md) · [Credits](CREDITS.md)

</div>

> **Status: in development.** The live preview is a working design mockup. Installable components are being built now, and install commands will appear here once they have been tested in a clean project.

## Four themes, one interface

Each link opens the live preview in that theme. Every theme has light and dark modes.

| [Bannaa · بنّاء](https://moeghashim.github.io/bannaa-ui/#bannaa) | [Terminal · طرفية](https://moeghashim.github.io/bannaa-ui/#terminal) |
| --- | --- |
| [![Arabic store dashboard in the warm cream and green Bannaa theme](.github/assets/bannaa.png)](https://moeghashim.github.io/bannaa-ui/#bannaa) | [![The same dashboard in the monospace Terminal theme](.github/assets/terminal.png)](https://moeghashim.github.io/bannaa-ui/#terminal) |
| [**Diwan · ديوان**](https://moeghashim.github.io/bannaa-ui/#diwan) | [**Zellij · زليج**](https://moeghashim.github.io/bannaa-ui/#zellij) |
| [![The same dashboard in the ruled black and red Diwan theme](.github/assets/diwan.png)](https://moeghashim.github.io/bannaa-ui/#diwan) | [![The same dashboard in the cobalt and saffron Zellij theme](.github/assets/zellij.png)](https://moeghashim.github.io/bannaa-ui/#zellij) |

## Why

Setting `dir="rtl"` flips the layout. It does not make software Arabic. Bannaa UI covers the rest:

- **Search that understands Arabic.** `احمد` finds `أحمد`, and `مكه` finds `مكة`.
- **Digits and dates your way.** 123 or ١٢٣, Gregorian or Hijri.
- **Correct plurals.** طلب واحد, طلبان, 3 طلبات, 11 طلباً.
- **Tables and charts that read from the right.**

Try all of it in the [live preview](https://moeghashim.github.io/bannaa-ui/).

## Built on

[UI SDK](https://ui-sdk.dev) by Vercel for behaviour and accessibility, [shadcn/ui](https://ui.shadcn.com) for components and installation, and [Signalt table](https://github.com/Codehagen/Table) by Codehagen for data tables. Full list, including fonts, in [CREDITS.md](CREDITS.md).

## Licence

[MIT](LICENSE). The Bannaa name and logo are not included.
