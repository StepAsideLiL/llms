# CodeMirror: Tooltip Example

Source: https://codemirror.net/examples/tooltip/

The [@codemirror/view](https://codemirror.net/docs/ref/#h_tooltips) package provides functionality for displaying tooltips over the editor—widgets floating over the content, aligned to some position in that content.

In keeping with the style of the rest of the interface, tooltips are not added and removed to an editor through side effects, but instead controlled by the content of a [facet](https://codemirror.net/docs/ref/#view.showTooltip). This does make them slightly involved to set up, but by directly tying the tooltips to the state they reflect we avoid a whole class of potential synchronization problems.

## Cursor Position

This first example implements a tooltip that displays a row:column position above the cursor ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHsgc2hvd1Rvb2x0aXB9IGZyb20gIkBjb2RlbWlycm9yL3ZpZXciCmltcG9ydCB7U3RhdGVGaWVsZH0gZnJvbSAiQGNvZGVtaXJyb3Ivc3RhdGUiCgpjb25zdCBjdXJzb3JUb29sdGlwRmllbGQgPSBTdGF0ZUZpZWxkLmRlZmluZSh7CiAgY3JlYXRlOiBnZXRDdXJzb3JUb29sdGlwcywKCiAgdXBkYXRlKHRvb2x0aXBzLCB0cikgewogICAgaWYgKCF0ci5kb2NDaGFuZ2VkICYmICF0ci5zZWxlY3Rpb24pIHJldHVybiB0b29sdGlwcwogICAgcmV0dXJuIGdldEN1cnNvclRvb2x0aXBzKHRyLnN0YXRlKQogIH0sCgogIHByb3ZpZGU6IGYgPT4gc2hvd1Rvb2x0aXAuY29tcHV0ZU4oW2ZdLCBzdGF0ZSA9PiBzdGF0ZS5maWVsZChmKSkKfSkKCgoKZnVuY3Rpb24gZ2V0Q3Vyc29yVG9vbHRpcHMoc3RhdGUpIHsKICByZXR1cm4gc3RhdGUuc2VsZWN0aW9uLnJhbmdlcwogICAgLmZpbHRlcihyYW5nZSA9PiByYW5nZS5lbXB0eSkKICAgIC5tYXAocmFuZ2UgPT4gewogICAgICBsZXQgbGluZSA9IHN0YXRlLmRvYy5saW5lQXQocmFuZ2UuaGVhZCkKICAgICAgbGV0IHRleHQgPSBsaW5lLm51bWJlciArICI6IiArIChyYW5nZS5oZWFkIC0gbGluZS5mcm9tKQogICAgICByZXR1cm4gewogICAgICAgIHBvczogcmFuZ2UuaGVhZCwKICAgICAgICBhYm92ZTogdHJ1ZSwKICAgICAgICBzdHJpY3RTaWRlOiB0cnVlLAogICAgICAgIGFycm93OiB0cnVlLAogICAgICAgIGNyZWF0ZTogKCkgPT4gewogICAgICAgICAgbGV0IGRvbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImRpdiIpCiAgICAgICAgICBkb20uY2xhc3NOYW1lID0gImNtLXRvb2x0aXAtY3Vyc29yIgogICAgICAgICAgZG9tLnRleHRDb250ZW50ID0gdGV4dAogICAgICAgICAgcmV0dXJuIHtkb219CiAgICAgICAgfQogICAgICB9CiAgICB9KQp9CgppbXBvcnQge0VkaXRvclZpZXd9IGZyb20gIkBjb2RlbWlycm9yL3ZpZXciCgpjb25zdCBjdXJzb3JUb29sdGlwQmFzZVRoZW1lID0gRWRpdG9yVmlldy5iYXNlVGhlbWUoewogICIuY20tdG9vbHRpcC5jbS10b29sdGlwLWN1cnNvciI6IHsKICAgIGJhY2tncm91bmRDb2xvcjogIiM2NmIiLAogICAgY29sb3I6ICJ3aGl0ZSIsCiAgICBib3JkZXI6ICJub25lIiwKICAgIHBhZGRpbmc6ICIycHggN3B4IiwKICAgIGJvcmRlclJhZGl1czogIjRweCIsCiAgICAiJiAuY20tdG9vbHRpcC1hcnJvdzpiZWZvcmUiOiB7CiAgICAgIGJvcmRlclRvcENvbG9yOiAiIzY2YiIKICAgIH0sCiAgICAiJiAuY20tdG9vbHRpcC1hcnJvdzphZnRlciI6IHsKICAgICAgYm9yZGVyVG9wQ29sb3I6ICJ0cmFuc3BhcmVudCIKICAgIH0KICB9Cn0pCgpleHBvcnQgZnVuY3Rpb24gY3Vyc29yVG9vbHRpcCgpIHsKICByZXR1cm4gW2N1cnNvclRvb2x0aXBGaWVsZCwgY3Vyc29yVG9vbHRpcEJhc2VUaGVtZV0KfQoKaW1wb3J0IHtiYXNpY1NldHVwfSBmcm9tICJjb2RlbWlycm9yIgoKbmV3IEVkaXRvclZpZXcoewogIGRvYzogIk1vdmUgdGhyb3VnaCB0aGlzIHRleHQgdG9cbnNlZSB5b3VyIHRvb2x0aXBcbiIsCiAgZXh0ZW5zaW9uczogW2Jhc2ljU2V0dXAsIGN1cnNvclRvb2x0aXAoKV0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQo=)).

Dynamic facet values need to be rooted somewhere—usually in a state field. The field below holds the set of tooltips, basing them on the current selection state. We'll only show tooltips for cursors (not range selections), but there can be multiple cursors, so the tooltips are kept in an array.

```typescript
import {Tooltip, showTooltip} from "@codemirror/view"
import {StateField} from "@codemirror/state"

const cursorTooltipField = StateField.define<readonly Tooltip[]>({
  create: getCursorTooltips,

  update(tooltips, tr) {
    if (!tr.docChanged && !tr.selection) return tooltips
    return getCursorTooltips(tr.state)
  },

  provide: f => showTooltip.computeN([f], state => state.field(f))
})
```

The [`provide`](https://codemirror.net/docs/ref/#state.StateField%5Edefine%5Econfig.provide) option, used with [`computeN`](https://codemirror.net/docs/ref/#state.Facet.computeN), is the way to provide multiple facet inputs from a state field.

Often the field that manages your tooltips will be a bit less trivial. For example, the autocompletion extension tracks the active completion state in a field, and provides zero or one tooltips (the completion widget) from that.

The helper function used by that state field looks like this:

```typescript
import {EditorState} from "@codemirror/state"

function getCursorTooltips(state: EditorState): readonly Tooltip[] {
  return state.selection.ranges
    .filter(range => range.empty)
    .map(range => {
      let line = state.doc.lineAt(range.head)
      let text = line.number + ":" + (range.head - line.from)
      return {
        pos: range.head,
        above: true,
        strictSide: true,
        arrow: true,
        create: () => {
          let dom = document.createElement("div")
          dom.className = "cm-tooltip-cursor"
          dom.textContent = text
          return {dom}
        }
      }
    })
}
```

Tooltips are represented as [objects](https://codemirror.net/docs/ref/#view.Tooltip) that provide the position of the tooltip, its orientation relative to that position (we want our tooltips above the cursor, [even](https://codemirror.net/docs/ref/#view.Tooltip.strictSide) when there's no room in the viewport), whether to show a triangle-arrow on the tooltip, and a function that draws it.

This [`create`](https://codemirror.net/docs/ref/#view.Tooltip.create) function handles the DOM-related and imperative part of the tooltip. Its [return value](https://codemirror.net/docs/ref/#view.TooltipView) can also define functions that should be called when the tooltip is added to the DOM or the view state updates.

Active tooltips are displayed as fixed-position elements. We add some padding and a border radius to ours, and set the background on both the element and the arrow to purple. The `:after` element produces a pseudo-border for the arrow, which we don't want here, so we make it transparent.

```typescript
import {EditorView} from "@codemirror/view"

const cursorTooltipBaseTheme = EditorView.baseTheme({
  ".cm-tooltip.cm-tooltip-cursor": {
    backgroundColor: "#66b",
    color: "white",
    border: "none",
    padding: "2px 7px",
    borderRadius: "4px",
    "& .cm-tooltip-arrow:before": {
      borderTopColor: "#66b"
    },
    "& .cm-tooltip-arrow:after": {
      borderTopColor: "transparent"
    }
  }
})
```

And finally we can define a function that returns the extensions needed to enable this feature: the field and the base theme.

```typescript
export function cursorTooltip() {
  return [cursorTooltipField, cursorTooltipBaseTheme]
}
```

## Hover Tooltips

The tooltip package also exports a helper function [`hoverTooltip`](https://codemirror.net/docs/ref/#view.hoverTooltip), which can be used to define tooltips that show up when the user hovers over the document. This demo will show tooltips with the word you're hovering over ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtob3ZlclRvb2x0aXB9IGZyb20gIkBjb2RlbWlycm9yL3ZpZXciCgpleHBvcnQgY29uc3Qgd29yZEhvdmVyID0gaG92ZXJUb29sdGlwKCh2aWV3LCBwb3MsIHNpZGUpID0+IHsKICBsZXQge2Zyb20sIHRvLCB0ZXh0fSA9IHZpZXcuc3RhdGUuZG9jLmxpbmVBdChwb3MpCiAgbGV0IHN0YXJ0ID0gcG9zLCBlbmQgPSBwb3MKICB3aGlsZSAoc3RhcnQgPiBmcm9tICYmIC9cdy8udGVzdCh0ZXh0W3N0YXJ0IC0gZnJvbSAtIDFdKSkgc3RhcnQtLQogIHdoaWxlIChlbmQgPCB0byAmJiAvXHcvLnRlc3QodGV4dFtlbmQgLSBmcm9tXSkpIGVuZCsrCiAgaWYgKHN0YXJ0ID09IHBvcyAmJiBzaWRlIDwgMCB8fCBlbmQgPT0gcG9zICYmIHNpZGUgPiAwKQogICAgcmV0dXJuIG51bGwKICByZXR1cm4gewogICAgcG9zOiBzdGFydCwKICAgIGVuZCwKICAgIGFib3ZlOiB0cnVlLAogICAgY3JlYXRlKHZpZXcpIHsKICAgICAgbGV0IGRvbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoImRpdiIpCiAgICAgIGRvbS50ZXh0Q29udGVudCA9IHRleHQuc2xpY2Uoc3RhcnQgLSBmcm9tLCBlbmQgLSBmcm9tKQogICAgICByZXR1cm4ge2RvbX0KICAgIH0KICB9Cn0pCgppbXBvcnQge0VkaXRvclZpZXcsIGJhc2ljU2V0dXB9IGZyb20gImNvZGVtaXJyb3IiCgpuZXcgRWRpdG9yVmlldyh7CiAgZG9jOiAiSG92ZXIgb3ZlciB3b3JkcyB0byBnZXQgdG9vbHRpcHNcbiIsCiAgZXh0ZW5zaW9uczogW2Jhc2ljU2V0dXAsIHdvcmRIb3Zlcl0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjaG92ZXItZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQo=)).

When defining a hover tooltip, you provide a function that will be called when the pointer pauses over the editor. It gets the position near the pointer and the side of that position the pointer is on, and can optionally return a tooltip that should be displayed.

```typescript
import {hoverTooltip} from "@codemirror/view"

export const wordHover = hoverTooltip((view, pos, side) => {
  let {from, to, text} = view.state.doc.lineAt(pos)
  let start = pos, end = pos
  while (start > from && /\w/.test(text[start - from - 1])) start--
  while (end < to && /\w/.test(text[end - from])) end++
  if (start == pos && side < 0 || end == pos && side > 0)
    return null
  return {
    pos: start,
    end,
    above: true,
    create(view) {
      let dom = document.createElement("div")
      dom.textContent = text.slice(start - from, end - from)
      return {dom}
    }
  }
})
```

The function crudely determines the word boundaries around the given position and, if the pointer is inside that word, returns a tooltip with the word. The `end` field is used to determine the range that the pointer can move over without closing the tooltip. This can be useful when the tooltip contains controls that the user can interact with—the tooltip shouldn't close when the pointer is moving towards such controls.
