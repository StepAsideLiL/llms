# CodeMirror: Split View Example

Source: https://codemirror.net/examples/split/

Though it is possible to create multiple [views](https://codemirror.net/docs/ref/#view.EditorView) from a single [editor state](https://codemirror.net/docs/ref/#state.EditorState), those views will not, by themselves, stay in sync. States are immutable values, and their updated forms held in the different views will simply diverge.

Thus, to keep the content of two views in sync, you'll have to forward changes made in one view to the other. A good place to do this is either an overridden [`dispatch` function](https://codemirror.net/docs/ref/#view.EditorView.constructor%5Econfig.dispatch), or an [update listener](https://codemirror.net/docs/ref/#view.EditorView%5EupdateListener). In this example, we'll use the former.

To make sure there's only one undo history, we'll set up one state *with* the history extension, and one without. The state for the main editor is set up as normal.

```typescript
import {EditorState} from "@codemirror/state"
import {defaultKeymap, historyKeymap, history} from "@codemirror/commands"
import {drawSelection, keymap, lineNumbers} from "@codemirror/view"

let startState = EditorState.create({
  doc: "The document\nis\nshared",
  extensions: [
    history(),
    drawSelection(),
    lineNumbers(),
    keymap.of([
      ...defaultKeymap,
      ...historyKeymap,
    ])
  ]
})
```

The state for the second editor doesn't track history state, and binds history-related keys to perform undo/redo in the main editor.

```typescript
import {undo, redo} from "@codemirror/commands"

let otherState = EditorState.create({
  doc: startState.doc,
  extensions: [
    drawSelection(),
    lineNumbers(),
    keymap.of([
      ...defaultKeymap,
      {key: "Mod-z", run: () => undo(mainView)},
      {key: "Mod-y", mac: "Mod-Shift-z", run: () => redo(mainView)}
    ])
  ]
})
```

Next comes the code that will be responsible for broadcasting changes between the editors.

In order to be able to distinguish between regular transactions caused by the user and synchronizing transactions from the other editor, we define an [annotation](https://codemirror.net/docs/ref/#state.Annotation) that will be used to tag such transactions. Whenever a transaction that makes document changes and isn't a synchronizing transaction comes in, it is also dispatched to the other editor.

```typescript
import {EditorView} from "@codemirror/view"
import {Transaction, Annotation} from "@codemirror/state"

let syncAnnotation = Annotation.define<boolean>()

function syncDispatch(tr: Transaction, view: EditorView, other: EditorView) {
  view.update([tr])
  if (!tr.changes.empty && !tr.annotation(syncAnnotation)) {
    let annotations: Annotation<any>[] = [syncAnnotation.of(true)]
    let userEvent = tr.annotation(Transaction.userEvent)
    if (userEvent) annotations.push(Transaction.userEvent.of(userEvent))
    other.dispatch({changes: tr.changes, annotations})
  }
}
```

Now we can create the views, and see them in action ([sandbox](https://codemirror.net/try/#c=aW1wb3J0IHtFZGl0b3JTdGF0ZX0gZnJvbSAiQGNvZGVtaXJyb3Ivc3RhdGUiCmltcG9ydCB7ZGVmYXVsdEtleW1hcCwgaGlzdG9yeUtleW1hcCwgaGlzdG9yeX0gZnJvbSAiQGNvZGVtaXJyb3IvY29tbWFuZHMiCmltcG9ydCB7ZHJhd1NlbGVjdGlvbiwga2V5bWFwLCBsaW5lTnVtYmVyc30gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmxldCBzdGFydFN0YXRlID0gRWRpdG9yU3RhdGUuY3JlYXRlKHsKICBkb2M6ICJUaGUgZG9jdW1lbnRcbmlzXG5zaGFyZWQiLAogIGV4dGVuc2lvbnM6IFsKICAgIGhpc3RvcnkoKSwKICAgIGRyYXdTZWxlY3Rpb24oKSwKICAgIGxpbmVOdW1iZXJzKCksCiAgICBrZXltYXAub2YoWwogICAgICAuLi5kZWZhdWx0S2V5bWFwLAogICAgICAuLi5oaXN0b3J5S2V5bWFwLAogICAgXSkKICBdCn0pCgppbXBvcnQge3VuZG8sIHJlZG99IGZyb20gIkBjb2RlbWlycm9yL2NvbW1hbmRzIgoKbGV0IG90aGVyU3RhdGUgPSBFZGl0b3JTdGF0ZS5jcmVhdGUoewogIGRvYzogc3RhcnRTdGF0ZS5kb2MsCiAgZXh0ZW5zaW9uczogWwogICAgZHJhd1NlbGVjdGlvbigpLAogICAgbGluZU51bWJlcnMoKSwKICAgIGtleW1hcC5vZihbCiAgICAgIC4uLmRlZmF1bHRLZXltYXAsCiAgICAgIHtrZXk6ICJNb2QteiIsIHJ1bjogKCkgPT4gdW5kbyhtYWluVmlldyl9LAogICAgICB7a2V5OiAiTW9kLXkiLCBtYWM6ICJNb2QtU2hpZnQteiIsIHJ1bjogKCkgPT4gcmVkbyhtYWluVmlldyl9CiAgICBdKQogIF0KfSkKCmltcG9ydCB7RWRpdG9yVmlld30gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKaW1wb3J0IHtUcmFuc2FjdGlvbiwgQW5ub3RhdGlvbn0gZnJvbSAiQGNvZGVtaXJyb3Ivc3RhdGUiCgpsZXQgc3luY0Fubm90YXRpb24gPSBBbm5vdGF0aW9uLmRlZmluZSgpCgpmdW5jdGlvbiBzeW5jRGlzcGF0Y2godHIsIHZpZXcsIG90aGVyKSB7CiAgdmlldy51cGRhdGUoW3RyXSkKICBpZiAoIXRyLmNoYW5nZXMuZW1wdHkgJiYgIXRyLmFubm90YXRpb24oc3luY0Fubm90YXRpb24pKSB7CiAgICBsZXQgYW5ub3RhdGlvbnMgPSBbc3luY0Fubm90YXRpb24ub2YodHJ1ZSldCiAgICBsZXQgdXNlckV2ZW50ID0gdHIuYW5ub3RhdGlvbihUcmFuc2FjdGlvbi51c2VyRXZlbnQpCiAgICBpZiAodXNlckV2ZW50KSBhbm5vdGF0aW9ucy5wdXNoKFRyYW5zYWN0aW9uLnVzZXJFdmVudC5vZih1c2VyRXZlbnQpKQogICAgb3RoZXIuZGlzcGF0Y2goe2NoYW5nZXM6IHRyLmNoYW5nZXMsIGFubm90YXRpb25zfSkKICB9Cn0KCmxldCBtYWluVmlldyA9IG5ldyBFZGl0b3JWaWV3KHsKICBzdGF0ZTogc3RhcnRTdGF0ZSwKICBwYXJlbnQ6IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNlZGl0b3IxIikgfHwgZG9jdW1lbnQuYm9keSwKICBkaXNwYXRjaDogdHIgPT4gc3luY0Rpc3BhdGNoKHRyLCBtYWluVmlldywgb3RoZXJWaWV3KQp9KQoKbGV0IG90aGVyVmlldyA9IG5ldyBFZGl0b3JWaWV3KHsKICBzdGF0ZTogb3RoZXJTdGF0ZSwKICBwYXJlbnQ6IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNlZGl0b3IyIikgfHwgZG9jdW1lbnQuYm9keSwKICBkaXNwYXRjaDogdHIgPT4gc3luY0Rpc3BhdGNoKHRyLCBvdGhlclZpZXcsIG1haW5WaWV3KQp9KQo=)).

```typescript
let mainView = new EditorView({
  state: startState,
  parent: document.querySelector("#editor1") || document.body,
  dispatch: tr => syncDispatch(tr, mainView, otherView)
})

let otherView = new EditorView({
  state: otherState,
  parent: document.querySelector("#editor2") || document.body,
  dispatch: tr => syncDispatch(tr, otherView, mainView)
})
```

The first editor:

And the second:

Note that non-document state (like selection) isn't shared between the editors. For most such state, it wouldn't be appropriate to share it. But there might be cases where additional elements (such as, say, breakpoint information) needs to be shared. You'll have to set up your syncing code to forward updates to that shared state (probably as [effects](https://codemirror.net/docs/ref/#state.StateEffect)) alongside the document changes.
