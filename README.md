# Option Trace

A small Playwright assertion for in-tree listboxes that use virtualized rows. It checks that keyboard navigation leaves focus on the listbox and that **aria-activedescendant** identifies a unique, mounted, visible option after each move.

Copy `option-trace.mjs` into browser tests that already use Playwright:

```js
import { checkListbox } from './option-trace.mjs';

const result = await checkListbox(page, '[role="listbox"]', {
  steps: 2,
  settleMs: 400,
});
if (!result.ok) throw new Error(JSON.stringify(result.rows));
```

Start before the final option, with at least one available downward move per step. Match a single, in-tree listbox; this is not a test for combobox popups, portaled or aria-owns widgets, or native platform screen reader announcements. A stable ID at the end of a list is expected, so don't ask this probe to move off the end. Browser rendering and a keyboard-triggered delayed remount are exercised using synthetic fixtures.

## Run the examples

Use Node 20+ and Playwright in the current directory with a browser installed. Run `node test.mjs`. Set `PLAYWRIGHT_CHANNEL=msedge` if using Microsoft Edge, or `PLAYWRIGHT_MODULE` to a file URL for an existing Playwright installation. The probe itself has no runtime dependencies apart from the Page object you supply.
