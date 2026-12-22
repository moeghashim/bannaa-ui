import { hydrateRoot } from "react-dom/client"
import { Fixture } from "./theme-fixture"
hydrateRoot(document.getElementById("root")!, <Fixture />)
