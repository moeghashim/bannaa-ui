import { BannaaProvider, useBannaa } from "../src/components/bannaa"

function Picker() {
  const { theme, update } = useBannaa()
  return <button onClick={() => update({ theme: "acme" })}>{theme}</button>
}

export function Fixture() {
  return (
    <BannaaProvider themes={["acme"]} defaultTheme="diwan">
      <Picker />
    </BannaaProvider>
  )
}
