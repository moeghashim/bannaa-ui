// Node's native TS loader requires extensions, while consumer projects can reject them.
import { registerHooks } from "node:module"

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./hijri" || specifier === "./hijri-data")
      return nextResolve(specifier + ".ts", context)
    return nextResolve(specifier, context)
  },
})
