# CodeMirror: Zebra Stripes Example

Source: https://codemirror.net/examples/zebra/

This example defines an extension that styles every Nth line with a background.

To style the stripes in a way that allows [themes](https://codemirror.net/docs/ref/#view.EditorView%5Etheme) to override them, we start by defining a [base theme](https://codemirror.net/docs/ref/#view.EditorView%5EbaseTheme). It styles the `cm-zebraStripe` class, with different backgrounds for light and dark base themes.

```typescript
import {EditorView} from "@codemirror/view"

const baseTheme = EditorView.baseTheme({
  "&light .cm-zebraStripe": {backgroundColor: "#a4f1f188"},
  "&dark .cm-zebraStripe": {backgroundColor: "#34474788"}
})
```

Next, as an excuse for including configuration functionality, we'll allow the caller to configure the distance between the stripes. To store the configured distance in a way that is well-defined even if multiple instances of the extension are added, we'll store it in a [facet](https://codemirror.net/docs/ref/#state.Facet).

The facet takes any number of step values (input type `number`, the first type parameter), and takes their minimum, or 2 if no values were provided, as its value (output type, the second type parameter, also `number`).

```typescript
import {Facet} from "@codemirror/state"

const stepSize = Facet.define<number, number>({
  combine: values => values.length ? Math.min(...values) : 2
})
```

We'll export a single function, which returns the [extension](https://codemirror.net/docs/ref/#state.Extension) that installs the zebra stripe functionality.

Note that extension values can be individual extensions (such as facet values, created with the [`of` method](https://codemirror.net/docs/ref/#state.Facet.of)), or arrays, possibly nested, of extensions. Thus they can be easily composed into bigger extensions.

In this case, the function returns our base theme, a value for the `stepSize` facet, if a configuration was provided, and `showStripes`, the [view plugin](https://codemirror.net/docs/ref/#view.ViewPlugin) that actually adds the styling, which we'll define in a moment.

```typescript
import {Extension} from "@codemirror/state"

export function zebraStripes(options: {step?: number} = {}): Extension {
  return [
    baseTheme,
    options.step == null ? [] : stepSize.of(options.step),
    showStripes
  ]
}
```

First, this helper function, given a view, iterates over the visible lines, creating a [line decoration](https://codemirror.net/docs/ref/#view.Decoration%5Eline) for every Nth line.

The plugin will simply recompute its decorations every time something changes. Using a [builder](https://codemirror.net/docs/ref/#state.RangeSetBuilder), this is not very expensive. In other cases, it can be preferable to preserve decorations ([mapping](https://codemirror.net/docs/ref/#state.RangeSet.map) them through document changes) across updates.

Note that, because facets are always available on every state, whether they have been added to that state or not, we can simply [read](https://codemirror.net/docs/ref/#state.EditorState.facet) the value of `stepSize` to get the appropriate step size. When no one configured it, it'll have the value `2` (the result of calling its `combine` function with the empty array).

```typescript
import {Decoration} from "@codemirror/view"
import {RangeSetBuilder} from "@codemirror/state"

const stripe = Decoration.line({
  attributes: {class: "cm-zebraStripe"}
})

function stripeDeco(view: EditorView) {
  let step = view.state.facet(stepSize)
  let builder = new RangeSetBuilder<Decoration>()
  for (let {from, to} of view.visibleRanges) {
    for (let pos = from; pos <= to;) {
      let line = view.state.doc.lineAt(pos)
      if ((line.number % step) == 0)
        builder.add(line.from, line.from, stripe)
      pos = line.to + 1
    }
  }
  return builder.finish()
}
```

The `showStripes` [view plugin](https://codemirror.net/docs/ref/#view.ViewPlugin), then, only has to advertise that it provides decorations (the `decorations` option), and make sure its `decorations` property is recomputed when the document or the [viewport](https://codemirror.net/docs/ref/#view.EditorView.viewport) changes.

```typescript
import {ViewPlugin, DecorationSet, ViewUpdate} from "@codemirror/view"

const showStripes = ViewPlugin.fromClass(class {
  decorations: DecorationSet

  constructor(view: EditorView) {
    this.decorations = stripeDeco(view)
  }

  update(update: ViewUpdate) {
    if (update.docChanged || update.viewportChanged)
      this.decorations = stripeDeco(update.view)
  }
}, {
  decorations: v => v.decorations
})
```

The result looks like this ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtFZGl0b3JWaWV3fSBmcm9tICJAY29kZW1pcnJvci92aWV3IgoKY29uc3QgYmFzZVRoZW1lID0gRWRpdG9yVmlldy5iYXNlVGhlbWUoewogICImbGlnaHQgLmNtLXplYnJhU3RyaXBlIjoge2JhY2tncm91bmRDb2xvcjogIiNhNGYxZjE4OCJ9LAogICImZGFyayAuY20temVicmFTdHJpcGUiOiB7YmFja2dyb3VuZENvbG9yOiAiIzM0NDc0Nzg4In0KfSkKCmltcG9ydCB7RmFjZXR9IGZyb20gIkBjb2RlbWlycm9yL3N0YXRlIgoKY29uc3Qgc3RlcFNpemUgPSBGYWNldC5kZWZpbmUoewogIGNvbWJpbmU6IHZhbHVlcyA9PiB2YWx1ZXMubGVuZ3RoID8gTWF0aC5taW4oLi4udmFsdWVzKSA6IDIKfSkKCgoKZXhwb3J0IGZ1bmN0aW9uIHplYnJhU3RyaXBlcyhvcHRpb25zID0ge30pIHsKICByZXR1cm4gWwogICAgYmFzZVRoZW1lLAogICAgb3B0aW9ucy5zdGVwID09IG51bGwgPyBbXSA6IHN0ZXBTaXplLm9mKG9wdGlvbnMuc3RlcCksCiAgICBzaG93U3RyaXBlcwogIF0KfQoKaW1wb3J0IHtEZWNvcmF0aW9ufSBmcm9tICJAY29kZW1pcnJvci92aWV3IgppbXBvcnQge1JhbmdlU2V0QnVpbGRlcn0gZnJvbSAiQGNvZGVtaXJyb3Ivc3RhdGUiCgpjb25zdCBzdHJpcGUgPSBEZWNvcmF0aW9uLmxpbmUoewogIGF0dHJpYnV0ZXM6IHtjbGFzczogImNtLXplYnJhU3RyaXBlIn0KfSkKCmZ1bmN0aW9uIHN0cmlwZURlY28odmlldykgewogIGxldCBzdGVwID0gdmlldy5zdGF0ZS5mYWNldChzdGVwU2l6ZSkKICBsZXQgYnVpbGRlciA9IG5ldyBSYW5nZVNldEJ1aWxkZXIoKQogIGZvciAobGV0IHtmcm9tLCB0b30gb2Ygdmlldy52aXNpYmxlUmFuZ2VzKSB7CiAgICBmb3IgKGxldCBwb3MgPSBmcm9tOyBwb3MgPD0gdG87KSB7CiAgICAgIGxldCBsaW5lID0gdmlldy5zdGF0ZS5kb2MubGluZUF0KHBvcykKICAgICAgaWYgKChsaW5lLm51bWJlciAlIHN0ZXApID09IDApCiAgICAgICAgYnVpbGRlci5hZGQobGluZS5mcm9tLCBsaW5lLmZyb20sIHN0cmlwZSkKICAgICAgcG9zID0gbGluZS50byArIDEKICAgIH0KICB9CiAgcmV0dXJuIGJ1aWxkZXIuZmluaXNoKCkKfQoKaW1wb3J0IHtWaWV3UGx1Z2luLH0gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmNvbnN0IHNob3dTdHJpcGVzID0gVmlld1BsdWdpbi5mcm9tQ2xhc3MoY2xhc3MgewogIAoKICBjb25zdHJ1Y3Rvcih2aWV3KSB7CiAgICB0aGlzLmRlY29yYXRpb25zID0gc3RyaXBlRGVjbyh2aWV3KQogIH0KCiAgdXBkYXRlKHVwZGF0ZSkgewogICAgaWYgKHVwZGF0ZS5kb2NDaGFuZ2VkIHx8IHVwZGF0ZS52aWV3cG9ydENoYW5nZWQpCiAgICAgIHRoaXMuZGVjb3JhdGlvbnMgPSBzdHJpcGVEZWNvKHVwZGF0ZS52aWV3KQogIH0KfSwgewogIGRlY29yYXRpb25zOiB2ID0+IHYuZGVjb3JhdGlvbnMKfSkKCmltcG9ydCB7a2V5bWFwfSBmcm9tICJAY29kZW1pcnJvci92aWV3IgppbXBvcnQge2RlZmF1bHRLZXltYXB9IGZyb20gIkBjb2RlbWlycm9yL2NvbW1hbmRzIgoKbGV0IHRleHQgPSBbXQpmb3IgKGxldCBpID0gMTsgaSA8PSAxMDA7IGkrKykgdGV4dC5wdXNoKCJsaW5lICIgKyBpKQoKOyh3aW5kb3cgKS52aWV3ID0gbmV3IEVkaXRvclZpZXcoewogIGV4dGVuc2lvbnM6IFt6ZWJyYVN0cmlwZXMoKSwga2V5bWFwLm9mKGRlZmF1bHRLZXltYXApXSwKICBkb2M6IHRleHQuam9pbigiXG4iKSwKICBwYXJlbnQ6IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNlZGl0b3IiKSB8fCBkb2N1bWVudC5ib2R5Cn0pCg==)):
