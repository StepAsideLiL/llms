# CodeMirror: Gutter Example

Source: https://codemirror.net/examples/gutter/

The [view module](https://codemirror.net/docs/ref/#h_gutters) provides functionality for adding *gutters* (vertical bars in front of the code) to your editor. The simplest use of gutters is to simply dump [`lineNumbers()`](https://codemirror.net/docs/ref/#view.lineNumbers) into your configuration to get a line number gutter. But the module also helps when you want to define your own gutters and show custom controls in them.

## Adding a Gutter

Conceptually, the editor displays a collection of gutters next to each other, each of which has its own style and content (though you'll often want to keep their default style so that they blend in with the others, looking like a single big gutter). For each line, each gutter may display something. The line number gutter will show a line number—obviously.

To add a gutter, call the [`gutter`](https://codemirror.net/docs/ref/#view.gutter) function and include the result in your state configuration. The position of this extension relative to other gutter extensions determines the ordering of the gutters. So this, for example, will put our gutter after the line numbers:

```
extensions: [lineNumbers(), gutter({class: "cm-mygutter"})]
```

Unless the `cm-mygutter` CSS class sets some minimum width, you won't see such a gutter though—it'll just be an empty element (in a CSS flexbox), which the browser will collapse.

To put content into the gutter, we can use either the [`lineMarker`](https://codemirror.net/docs/ref/#view.gutter%5Econfig.lineMarker) option, which will be called for each visible line to determine what to show there, or the [`markers`](https://codemirror.net/docs/ref/#view.gutter%5Econfig.markers) option, which allows you to build a persistent set of markers (using the same [range set](https://codemirror.net/docs/ref/#state.RangeSet) data structure used in [decorations](https://codemirror.net/examples/decoration/)) to show in your gutter.

As with [decorations](https://codemirror.net/docs/ref/#view.WidgetType), gutter markers are represented by lightweight immutable values that know how to render themselves to DOM nodes, in order to allow updates to be represented in a declarative way without recreating a lot of DOM nodes on every transaction. Gutter markers can also [add a CSS class](https://codemirror.net/docs/ref/#view.GutterMarker.elementClass) to a gutter element.

This code defines two gutters, one that shows an ø sign on every empty line, and one that allows you to toggle a 'breakpoint' marker per line by clicking on that gutter. The first is easy:

```typescript
import {EditorView, gutter, GutterMarker} from "@codemirror/view"

const emptyMarker = new class extends GutterMarker {
  toDOM() { return document.createTextNode("ø") }
}

const emptyLineGutter = gutter({
  lineMarker(view, line) {
    return line.from == line.to ? emptyMarker : null
  },
  initialSpacer: () => emptyMarker
})
```

(The `new class` construct creates an anonymous class and then initializes a single instance of it. Since there's only one type of empty-line marker, we use this to get our `GutterMarker` instance.)

To avoid the problem with empty gutters not showing up at all, gutters allow you to [configure](https://codemirror.net/docs/ref/#view.gutter%5Econfig.initialSpacer) a 'spacer' element that is rendered invisibly in the gutter to set its minimal width. This is often easier than setting an explicit with with CSS and making sure it covers the expected content.

The `lineMarker` option checks if the line is zero-length, and if so, returns our marker.

The breakpoint gutter is a bit more involved. It needs to track state (the position of the breakpoints), for which we use a [state field](https://codemirror.net/docs/ref/#state.StateField), with a [state effect](https://codemirror.net/docs/ref/#state.StateEffect) that can update it.

```typescript
import {StateField, StateEffect, RangeSet} from "@codemirror/state"

const breakpointEffect = StateEffect.define<{pos: number, on: boolean}>({
  map: (val, mapping) => ({pos: mapping.mapPos(val.pos), on: val.on})
})

const breakpointState = StateField.define<RangeSet<GutterMarker>>({
  create() { return RangeSet.empty },
  update(set, transaction) {
    set = set.map(transaction.changes)
    for (let e of transaction.effects) {
      if (e.is(breakpointEffect)) {
        if (e.value.on)
          set = set.update({add: [breakpointMarker.range(e.value.pos)]})
        else
          set = set.update({filter: from => from != e.value.pos})
      }
    }
    return set
  }
})

function toggleBreakpoint(view: EditorView, pos: number) {
  let breakpoints = view.state.field(breakpointState)
  let hasBreakpoint = false
  breakpoints.between(pos, pos, () => {hasBreakpoint = true})
  view.dispatch({
    effects: breakpointEffect.of({pos, on: !hasBreakpoint})
  })
}
```

The state starts empty, and when a transaction happens, it [maps](https://codemirror.net/docs/ref/#state.ChangeDesc.mapPos) the positions of the breakpoints through the changes (if any), and looks for effects that add or remove breakpoints, adjusting the set of breakpoints as appropriate.

The `breakpointGutter` extension combines this state field with a gutter and a bit of styling for that gutter.

```typescript
const breakpointMarker = new class extends GutterMarker {
  toDOM() { return document.createTextNode("💔") }
}

const breakpointGutter = [
  breakpointState,
  gutter({
    class: "cm-breakpoint-gutter",
    markers: v => v.state.field(breakpointState),
    initialSpacer: () => breakpointMarker,
    domEventHandlers: {
      mousedown(view, line) {
        toggleBreakpoint(view, line.from)
        return true
      }
    }
  }),
  EditorView.baseTheme({
    ".cm-breakpoint-gutter .cm-gutterElement": {
      color: "red",
      paddingLeft: "5px",
      cursor: "default"
    }
  })
]
```

The [`domEventHandlers`](https://codemirror.net/docs/ref/#view.gutter%5Econfig.domEventHandlers) option allows you to specify event handlers for this gutter, which we use to set up a mousedown handler to toggle the breakpoint for the line that was clicked.

This is what an editor with the breakpoint gutter before the line numbers and the empty line gutter after it looks like ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtFZGl0b3JWaWV3LCBndXR0ZXIsIEd1dHRlck1hcmtlcn0gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmNvbnN0IGVtcHR5TWFya2VyID0gbmV3IGNsYXNzIGV4dGVuZHMgR3V0dGVyTWFya2VyIHsKICB0b0RPTSgpIHsgcmV0dXJuIGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKCL4IikgfQp9Cgpjb25zdCBlbXB0eUxpbmVHdXR0ZXIgPSBndXR0ZXIoewogIGxpbmVNYXJrZXIodmlldywgbGluZSkgewogICAgcmV0dXJuIGxpbmUuZnJvbSA9PSBsaW5lLnRvID8gZW1wdHlNYXJrZXIgOiBudWxsCiAgfSwKICBpbml0aWFsU3BhY2VyOiAoKSA9PiBlbXB0eU1hcmtlcgp9KQoKaW1wb3J0IHtTdGF0ZUZpZWxkLCBTdGF0ZUVmZmVjdCwgUmFuZ2VTZXR9IGZyb20gIkBjb2RlbWlycm9yL3N0YXRlIgoKY29uc3QgYnJlYWtwb2ludEVmZmVjdCA9IFN0YXRlRWZmZWN0LmRlZmluZSh7CiAgbWFwOiAodmFsLCBtYXBwaW5nKSA9PiAoe3BvczogbWFwcGluZy5tYXBQb3ModmFsLnBvcyksIG9uOiB2YWwub259KQp9KQoKY29uc3QgYnJlYWtwb2ludFN0YXRlID0gU3RhdGVGaWVsZC5kZWZpbmUoewogIGNyZWF0ZSgpIHsgcmV0dXJuIFJhbmdlU2V0LmVtcHR5IH0sCiAgdXBkYXRlKHNldCwgdHJhbnNhY3Rpb24pIHsKICAgIHNldCA9IHNldC5tYXAodHJhbnNhY3Rpb24uY2hhbmdlcykKICAgIGZvciAobGV0IGUgb2YgdHJhbnNhY3Rpb24uZWZmZWN0cykgewogICAgICBpZiAoZS5pcyhicmVha3BvaW50RWZmZWN0KSkgewogICAgICAgIGlmIChlLnZhbHVlLm9uKQogICAgICAgICAgc2V0ID0gc2V0LnVwZGF0ZSh7YWRkOiBbYnJlYWtwb2ludE1hcmtlci5yYW5nZShlLnZhbHVlLnBvcyldfSkKICAgICAgICBlbHNlCiAgICAgICAgICBzZXQgPSBzZXQudXBkYXRlKHtmaWx0ZXI6IGZyb20gPT4gZnJvbSAhPSBlLnZhbHVlLnBvc30pCiAgICAgIH0KICAgIH0KICAgIHJldHVybiBzZXQKICB9Cn0pCgpmdW5jdGlvbiB0b2dnbGVCcmVha3BvaW50KHZpZXcsIHBvcykgewogIGxldCBicmVha3BvaW50cyA9IHZpZXcuc3RhdGUuZmllbGQoYnJlYWtwb2ludFN0YXRlKQogIGxldCBoYXNCcmVha3BvaW50ID0gZmFsc2UKICBicmVha3BvaW50cy5iZXR3ZWVuKHBvcywgcG9zLCAoKSA9PiB7aGFzQnJlYWtwb2ludCA9IHRydWV9KQogIHZpZXcuZGlzcGF0Y2goewogICAgZWZmZWN0czogYnJlYWtwb2ludEVmZmVjdC5vZih7cG9zLCBvbjogIWhhc0JyZWFrcG9pbnR9KQogIH0pCn0KCmNvbnN0IGJyZWFrcG9pbnRNYXJrZXIgPSBuZXcgY2xhc3MgZXh0ZW5kcyBHdXR0ZXJNYXJrZXIgewogIHRvRE9NKCkgeyByZXR1cm4gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoIv892P+U3CIpIH0KfQoKY29uc3QgYnJlYWtwb2ludEd1dHRlciA9IFsKICBicmVha3BvaW50U3RhdGUsCiAgZ3V0dGVyKHsKICAgIGNsYXNzOiAiY20tYnJlYWtwb2ludC1ndXR0ZXIiLAogICAgbWFya2VyczogdiA9PiB2LnN0YXRlLmZpZWxkKGJyZWFrcG9pbnRTdGF0ZSksCiAgICBpbml0aWFsU3BhY2VyOiAoKSA9PiBicmVha3BvaW50TWFya2VyLAogICAgZG9tRXZlbnRIYW5kbGVyczogewogICAgICBtb3VzZWRvd24odmlldywgbGluZSkgewogICAgICAgIHRvZ2dsZUJyZWFrcG9pbnQodmlldywgbGluZS5mcm9tKQogICAgICAgIHJldHVybiB0cnVlCiAgICAgIH0KICAgIH0KICB9KSwKICBFZGl0b3JWaWV3LmJhc2VUaGVtZSh7CiAgICAiLmNtLWJyZWFrcG9pbnQtZ3V0dGVyIC5jbS1ndXR0ZXJFbGVtZW50IjogewogICAgICBjb2xvcjogInJlZCIsCiAgICAgIHBhZGRpbmdMZWZ0OiAiNXB4IiwKICAgICAgY3Vyc29yOiAiZGVmYXVsdCIKICAgIH0KICB9KQpdCgppbXBvcnQge2Jhc2ljU2V0dXB9IGZyb20gImNvZGVtaXJyb3IiCgoKbmV3IEVkaXRvclZpZXcoewogIGRvYzogIlNvbWVcbnRleHRcbndpdGhcblxuYmxhbmtcblxubGluZXNcbi5cbiIsCiAgZXh0ZW5zaW9uczogW2JyZWFrcG9pbnRHdXR0ZXIsIGJhc2ljU2V0dXAsIGVtcHR5TGluZUd1dHRlcl0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQoK)):

## Customizing the Line Number Gutter

The [`lineNumbers`](https://codemirror.net/docs/ref/#view.lineNumbers) function also takes configuration parameters, allowing you to add [event handlers](https://codemirror.net/docs/ref/#view.lineNumbers%5Econfig.domEventHandlers) or customize the way line numbers are [displayed](https://codemirror.net/docs/ref/#view.lineNumbers%5Econfig.formatNumber).

```
const hexLineNumbers = lineNumbers({
  formatNumber: n => n.toString(16)
})
```

It is also possible to add markers to the line number gutter, which replace the line numbers for affected lines. This is done through the [`lineNumberMarkers`](https://codemirror.net/docs/ref/#view.lineNumberMarkers) facet, which works a lot like `markers` on custom gutters, but can be provided by any extension, rather than being configured directly for a single gutter.
