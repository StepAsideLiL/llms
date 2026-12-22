# CodeMirror: Undoable Effects Example

Source: https://codemirror.net/examples/inverted-effect/

By default, the [history](https://codemirror.net/docs/ref/#commands.history) extension only tracks changes to the document and selection, and undoing will only roll back those, not any other part of the editor state.

Sometimes, you do need other actions on that state to be undoable. If you model those actions as [state effects](https://codemirror.net/docs/ref/#state.StateEffect), it is possible to wire such functionality into the core history module. The way you do that is by registering your effect to be [invertable](https://codemirror.net/docs/ref/#commands.invertedEffects). When the history sees a transaction with such an effect, it'll store its inverse, and apply that when the transaction is undone.

Let's go through an example of an extension that allows the user to highlight parts of the document, and undo that highlighting.

We'll keep the information about highlighted ranges in a [state field](https://codemirror.net/docs/ref/#state.StateField), and define effects to add and remove such ranges.

```typescript
import {StateEffect, ChangeDesc} from "@codemirror/state"

const addHighlight = StateEffect.define<{from: number, to: number}>({
  map: mapRange
})
const removeHighlight = StateEffect.define<{from: number, to: number}>({
  map: mapRange
})

function mapRange(range: {from: number, to: number}, change: ChangeDesc) {
  let from = change.mapPos(range.from), to = change.mapPos(range.to)
  return from < to ? {from, to} : undefined
}
```

Such effects can be added to a transaction, and inspected up by code looking at the transaction. Since the effect contain document positions, they need to define a mapping function in order to be adjusted properly when, for example, a change is made with the [`addToHistory`](https://codemirror.net/docs/ref/#state.Transaction%5EaddToHistory) flag set to false, causing an undone effect to be applied to a different document than the one it was originally made for.

We define a state field holding a [range set](https://codemirror.net/docs/ref/#state.RangeSet) of decorations representing the highlighted ranges. Whenever a transaction that with highlighter-related effects comes in, the field's `update` function applies those effects.

```typescript
import {Decoration, DecorationSet} from "@codemirror/view"
import {StateField} from "@codemirror/state"

const highlight = Decoration.mark({
  attributes: {style: `background-color: rgba(255, 50, 0, 0.3)`}
})

const highlightedRanges = StateField.define({
  create() {
    return Decoration.none
  },
  update(ranges, tr) {
    ranges = ranges.map(tr.changes)
    for (let e of tr.effects) {
      if (e.is(addHighlight))
        ranges = addRange(ranges, e.value)
      else if (e.is(removeHighlight))
        ranges = cutRange(ranges, e.value)
    }
    return ranges
  },
  provide: field => EditorView.decorations.from(field)
})
```

In order to make sure our range set doesn't contain overlapping or needlessly fragmented ranges, these helper methods clear or add a range by replacing all the highlights that touch the given range with either a single continuous range, when adding, or only the pieces of the old ranges that stuck out of the cleared region, when removing.

```typescript
function cutRange(ranges: DecorationSet, r: {from: number, to: number}) {
  let leftover = []
  ranges.between(r.from, r.to, (from, to, deco) => {
    if (from < r.from) leftover.push(deco.range(from, r.from))
    if (to > r.to) leftover.push(deco.range(r.to, to))
  })
  return ranges.update({
    filterFrom: r.from,
    filterTo: r.to,
    filter: () => false,
    add: leftover
  })
}

function addRange(ranges: DecorationSet, r: {from: number, to: number}) {
  ranges.between(r.from, r.to, (from, to) => {
    if (from < r.from) r = {from, to: r.to}
    if (to > r.to) r = {from: r.from, to}
  })
  return ranges.update({
    filterFrom: r.from,
    filterTo: r.to,
    filter: () => false,
    add: [highlight.range(r.from, r.to)]
  })
}
```

Now we can define our effect-inversion logic. The function we give to [`invertedEffects`](https://codemirror.net/docs/ref/#commands.invertedEffects) is called for every transaction, and returns an array of effects that the history should store alongside the inverse of that transaction.

So this function turns effects that add highlights into effects that remove them, and vice versa.

And because deleting a region around a highlight also deletes the highlight, and we might want to restore them when undoing the deletion, the function also iterates over all replaced ranges and creates a highlight effect for any covered highlight in them.

```typescript
import {invertedEffects} from "@codemirror/commands"

const invertHighlight = invertedEffects.of(tr => {
  let found = []
  for (let e of tr.effects) {
    if (e.is(addHighlight)) found.push(removeHighlight.of(e.value))
    else if (e.is(removeHighlight)) found.push(addHighlight.of(e.value))
  }
  let ranges = tr.startState.field(highlightedRanges)
  tr.changes.iterChangedRanges((chFrom, chTo) => {
    ranges.between(chFrom, chTo, (rFrom, rTo) => {
      let from = Math.max(chFrom, rFrom), to = Math.min(chTo, rTo)
      if (from < to) found.push(addHighlight.of({from, to}))
    })
  })
  return found
})
```

These two commands apply our effects to any selected ranges.

```typescript
import {EditorView} from "@codemirror/view"

function highlightSelection(view: EditorView) {
  view.dispatch({
    effects: view.state.selection.ranges.filter(r => !r.empty)
      .map(r => addHighlight.of(r))
  })
  return true
}

function unhighlightSelection(view: EditorView) {
  let highlighted = view.state.field(highlightedRanges)
  let effects = []
  for (let sel of view.state.selection.ranges) {
    highlighted.between(sel.from, sel.to, (rFrom, rTo) => {
      let from = Math.max(sel.from, rFrom), to = Math.min(sel.to, rTo)
      if (from < to) effects.push(removeHighlight.of({from, to}))
    })
  }
  view.dispatch({effects})
  return true
}
```

Note that `unhighlightSelection` only creates effects for previously highlighted ranges that overlap the selection. If we had simply created them for the entire selected ranges, inverting those effects could cause things to be highlighted that were not previously highlighted.

```typescript
import {keymap} from "@codemirror/view"

const highlightKeymap = keymap.of([
  {key: "Mod-h", run: highlightSelection},
  {key: "Shift-Mod-h", run: unhighlightSelection}
])

export function rangeHighlighting() {
  return [
    highlightedRanges,
    invertHighlight,
    highlightKeymap
  ]
}
```

If we tie all that together into an extension, it makes an editor behave like this ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtTdGF0ZUVmZmVjdCx9IGZyb20gIkBjb2RlbWlycm9yL3N0YXRlIgoKY29uc3QgYWRkSGlnaGxpZ2h0ID0gU3RhdGVFZmZlY3QuZGVmaW5lKHsKICBtYXA6IG1hcFJhbmdlCn0pCmNvbnN0IHJlbW92ZUhpZ2hsaWdodCA9IFN0YXRlRWZmZWN0LmRlZmluZSh7CiAgbWFwOiBtYXBSYW5nZQp9KQoKZnVuY3Rpb24gbWFwUmFuZ2UocmFuZ2UsIGNoYW5nZSkgewogIGxldCBmcm9tID0gY2hhbmdlLm1hcFBvcyhyYW5nZS5mcm9tKSwgdG8gPSBjaGFuZ2UubWFwUG9zKHJhbmdlLnRvKQogIHJldHVybiBmcm9tIDwgdG8gPyB7ZnJvbSwgdG99IDogdW5kZWZpbmVkCn0KCmltcG9ydCB7RWRpdG9yVmlld30gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmZ1bmN0aW9uIGhpZ2hsaWdodFNlbGVjdGlvbih2aWV3KSB7CiAgdmlldy5kaXNwYXRjaCh7CiAgICBlZmZlY3RzOiB2aWV3LnN0YXRlLnNlbGVjdGlvbi5yYW5nZXMuZmlsdGVyKHIgPT4gIXIuZW1wdHkpCiAgICAgIC5tYXAociA9PiBhZGRIaWdobGlnaHQub2YocikpCiAgfSkKICByZXR1cm4gdHJ1ZQp9CgpmdW5jdGlvbiB1bmhpZ2hsaWdodFNlbGVjdGlvbih2aWV3KSB7CiAgbGV0IGhpZ2hsaWdodGVkID0gdmlldy5zdGF0ZS5maWVsZChoaWdobGlnaHRlZFJhbmdlcykKICBsZXQgZWZmZWN0cyA9IFtdCiAgZm9yIChsZXQgc2VsIG9mIHZpZXcuc3RhdGUuc2VsZWN0aW9uLnJhbmdlcykgewogICAgaGlnaGxpZ2h0ZWQuYmV0d2VlbihzZWwuZnJvbSwgc2VsLnRvLCAockZyb20sIHJUbykgPT4gewogICAgICBsZXQgZnJvbSA9IE1hdGgubWF4KHNlbC5mcm9tLCByRnJvbSksIHRvID0gTWF0aC5taW4oc2VsLnRvLCByVG8pCiAgICAgIGlmIChmcm9tIDwgdG8pIGVmZmVjdHMucHVzaChyZW1vdmVIaWdobGlnaHQub2Yoe2Zyb20sIHRvfSkpCiAgICB9KQogIH0KICB2aWV3LmRpc3BhdGNoKHtlZmZlY3RzfSkKICByZXR1cm4gdHJ1ZQp9CgppbXBvcnQge0RlY29yYXRpb24sfSBmcm9tICJAY29kZW1pcnJvci92aWV3IgppbXBvcnQge1N0YXRlRmllbGR9IGZyb20gIkBjb2RlbWlycm9yL3N0YXRlIgoKY29uc3QgaGlnaGxpZ2h0ID0gRGVjb3JhdGlvbi5tYXJrKHsKICBhdHRyaWJ1dGVzOiB7c3R5bGU6IGBiYWNrZ3JvdW5kLWNvbG9yOiByZ2JhKDI1NSwgNTAsIDAsIDAuMylgfQp9KQoKY29uc3QgaGlnaGxpZ2h0ZWRSYW5nZXMgPSBTdGF0ZUZpZWxkLmRlZmluZSh7CiAgY3JlYXRlKCkgewogICAgcmV0dXJuIERlY29yYXRpb24ubm9uZQogIH0sCiAgdXBkYXRlKHJhbmdlcywgdHIpIHsKICAgIHJhbmdlcyA9IHJhbmdlcy5tYXAodHIuY2hhbmdlcykKICAgIGZvciAobGV0IGUgb2YgdHIuZWZmZWN0cykgewogICAgICBpZiAoZS5pcyhhZGRIaWdobGlnaHQpKQogICAgICAgIHJhbmdlcyA9IGFkZFJhbmdlKHJhbmdlcywgZS52YWx1ZSkKICAgICAgZWxzZSBpZiAoZS5pcyhyZW1vdmVIaWdobGlnaHQpKQogICAgICAgIHJhbmdlcyA9IGN1dFJhbmdlKHJhbmdlcywgZS52YWx1ZSkKICAgIH0KICAgIHJldHVybiByYW5nZXMKICB9LAogIHByb3ZpZGU6IGZpZWxkID0+IEVkaXRvclZpZXcuZGVjb3JhdGlvbnMuZnJvbShmaWVsZCkKfSkKCmZ1bmN0aW9uIGN1dFJhbmdlKHJhbmdlcywgcikgewogIGxldCBsZWZ0b3ZlciA9IFtdCiAgcmFuZ2VzLmJldHdlZW4oci5mcm9tLCByLnRvLCAoZnJvbSwgdG8sIGRlY28pID0+IHsKICAgIGlmIChmcm9tIDwgci5mcm9tKSBsZWZ0b3Zlci5wdXNoKGRlY28ucmFuZ2UoZnJvbSwgci5mcm9tKSkKICAgIGlmICh0byA+IHIudG8pIGxlZnRvdmVyLnB1c2goZGVjby5yYW5nZShyLnRvLCB0bykpCiAgfSkKICByZXR1cm4gcmFuZ2VzLnVwZGF0ZSh7CiAgICBmaWx0ZXJGcm9tOiByLmZyb20sCiAgICBmaWx0ZXJUbzogci50bywKICAgIGZpbHRlcjogKCkgPT4gZmFsc2UsCiAgICBhZGQ6IGxlZnRvdmVyCiAgfSkKfQoKZnVuY3Rpb24gYWRkUmFuZ2UocmFuZ2VzLCByKSB7CiAgcmFuZ2VzLmJldHdlZW4oci5mcm9tLCByLnRvLCAoZnJvbSwgdG8pID0+IHsKICAgIGlmIChmcm9tIDwgci5mcm9tKSByID0ge2Zyb20sIHRvOiByLnRvfQogICAgaWYgKHRvID4gci50bykgciA9IHtmcm9tOiByLmZyb20sIHRvfQogIH0pCiAgcmV0dXJuIHJhbmdlcy51cGRhdGUoewogICAgZmlsdGVyRnJvbTogci5mcm9tLAogICAgZmlsdGVyVG86IHIudG8sCiAgICBmaWx0ZXI6ICgpID0+IGZhbHNlLAogICAgYWRkOiBbaGlnaGxpZ2h0LnJhbmdlKHIuZnJvbSwgci50byldCiAgfSkKfQoKaW1wb3J0IHtpbnZlcnRlZEVmZmVjdHN9IGZyb20gIkBjb2RlbWlycm9yL2NvbW1hbmRzIgoKY29uc3QgaW52ZXJ0SGlnaGxpZ2h0ID0gaW52ZXJ0ZWRFZmZlY3RzLm9mKHRyID0+IHsKICBsZXQgZm91bmQgPSBbXQogIGZvciAobGV0IGUgb2YgdHIuZWZmZWN0cykgewogICAgaWYgKGUuaXMoYWRkSGlnaGxpZ2h0KSkgZm91bmQucHVzaChyZW1vdmVIaWdobGlnaHQub2YoZS52YWx1ZSkpCiAgICBlbHNlIGlmIChlLmlzKHJlbW92ZUhpZ2hsaWdodCkpIGZvdW5kLnB1c2goYWRkSGlnaGxpZ2h0Lm9mKGUudmFsdWUpKQogIH0KICBsZXQgcmFuZ2VzID0gdHIuc3RhcnRTdGF0ZS5maWVsZChoaWdobGlnaHRlZFJhbmdlcykKICB0ci5jaGFuZ2VzLml0ZXJDaGFuZ2VkUmFuZ2VzKChjaEZyb20sIGNoVG8pID0+IHsKICAgIHJhbmdlcy5iZXR3ZWVuKGNoRnJvbSwgY2hUbywgKHJGcm9tLCByVG8pID0+IHsKICAgICAgbGV0IGZyb20gPSBNYXRoLm1heChjaEZyb20sIHJGcm9tKSwgdG8gPSBNYXRoLm1pbihjaFRvLCByVG8pCiAgICAgIGlmIChmcm9tIDwgdG8pIGZvdW5kLnB1c2goYWRkSGlnaGxpZ2h0Lm9mKHtmcm9tLCB0b30pKQogICAgfSkKICB9KQogIHJldHVybiBmb3VuZAp9KQoKaW1wb3J0IHtrZXltYXB9IGZyb20gIkBjb2RlbWlycm9yL3ZpZXciCgpjb25zdCBoaWdobGlnaHRLZXltYXAgPSBrZXltYXAub2YoWwogIHtrZXk6ICJNb2QtaCIsIHJ1bjogaGlnaGxpZ2h0U2VsZWN0aW9ufSwKICB7a2V5OiAiU2hpZnQtTW9kLWgiLCBydW46IHVuaGlnaGxpZ2h0U2VsZWN0aW9ufQpdKQoKZXhwb3J0IGZ1bmN0aW9uIHJhbmdlSGlnaGxpZ2h0aW5nKCkgewogIHJldHVybiBbCiAgICBoaWdobGlnaHRlZFJhbmdlcywKICAgIGludmVydEhpZ2hsaWdodCwKICAgIGhpZ2hsaWdodEtleW1hcAogIF0KfQogICAgCmltcG9ydCB7YmFzaWNTZXR1cH0gZnJvbSAiY29kZW1pcnJvciIKCm5ldyBFZGl0b3JWaWV3KHsKICBkb2M6IGBTZWxlY3Qgc29tZXRoaW5nIGFuZCBwcmVzcyBjdHJsL2NtZC1oIHRvIGhpZ2hsaWdodCBpdApvciBzaGlmdC1jdHJsL2NtZC1oIHRvIHJlbW92ZSBoaWdobGlnaHRpbmcuClRyeSB1bmRvaW5nIGFuZCByZWRvaW5nIGEgaGlnaGxpZ2h0IGFjdGlvbi4KYCwKICBleHRlbnNpb25zOiBbcmFuZ2VIaWdobGlnaHRpbmcoKSwgYmFzaWNTZXR1cF0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQo=)):
