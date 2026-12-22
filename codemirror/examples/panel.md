# CodeMirror: Panel Example

Source: https://codemirror.net/examples/panel/

A “panel”, as supported by the [@codemirror/view](https://codemirror.net/docs/ref/#h_panels) package, is a UI element shown above or below the editor. They will sit inside the editor's vertical space for editors with fixed height. When the editor is partially scrolled out of view, panels will be positioned to stay in view.

This example shows how to add panels to your editor.

## Opening and Closing Panels

The set of panels to show at a given time is determined by the value of the [`showPanel`](https://codemirror.net/docs/ref/#view.showPanel) facet. To track the current state of our panel, we define this [state field](https://codemirror.net/docs/ref/#state.StateField), with an [effect](https://codemirror.net/docs/ref/#state.StateEffect) to turn it on or off.

```typescript
import {showPanel, Panel} from "@codemirror/view"
import {StateField, StateEffect} from "@codemirror/state"

const toggleHelp = StateEffect.define<boolean>()

const helpPanelState = StateField.define<boolean>({
  create: () => false,
  update(value, tr) {
    for (let e of tr.effects) if (e.is(toggleHelp)) value = e.value
    return value
  },
  provide: f => showPanel.from(f, on => on ? createHelpPanel : null)
})
```

The `provide` option wires this field up to the `showPanel` facet. The `createHelpPanel` function is defined like this:

```typescript
import {EditorView} from "@codemirror/view"

function createHelpPanel(view: EditorView) {
  let dom = document.createElement("div")
  dom.textContent = "F1: Toggle the help panel"
  dom.className = "cm-help-panel"
  return {top: true, dom}
}
```

It's not a very useful panel. The [object](https://codemirror.net/docs/ref/#view.Panel) it returns can, apart from providing the panel's DOM structure, configure whether the panel should be at the top or bottom of the editor.

Next we define a [key binding](https://codemirror.net/docs/ref/#view.KeyBinding) that makes F1 toggle the field on and off.

```typescript
const helpKeymap = [{
  key: "F1",
  run(view) {
    view.dispatch({
      effects: toggleHelp.of(!view.state.field(helpPanelState))
    })
    return true
  }
}]
```

And tie everything together in the `helpPanel` function, which creates the extension that enables the field, the key binding, and a simple styling for the panel ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtzaG93UGFuZWwsfSBmcm9tICJAY29kZW1pcnJvci92aWV3IgppbXBvcnQge1N0YXRlRmllbGQsIFN0YXRlRWZmZWN0fSBmcm9tICJAY29kZW1pcnJvci9zdGF0ZSIKCmNvbnN0IHRvZ2dsZUhlbHAgPSBTdGF0ZUVmZmVjdC5kZWZpbmUoKQoKY29uc3QgaGVscFBhbmVsU3RhdGUgPSBTdGF0ZUZpZWxkLmRlZmluZSh7CiAgY3JlYXRlOiAoKSA9PiBmYWxzZSwKICB1cGRhdGUodmFsdWUsIHRyKSB7CiAgICBmb3IgKGxldCBlIG9mIHRyLmVmZmVjdHMpIGlmIChlLmlzKHRvZ2dsZUhlbHApKSB2YWx1ZSA9IGUudmFsdWUKICAgIHJldHVybiB2YWx1ZQogIH0sCiAgcHJvdmlkZTogZiA9PiBzaG93UGFuZWwuZnJvbShmLCBvbiA9PiBvbiA/IGNyZWF0ZUhlbHBQYW5lbCA6IG51bGwpCn0pCgppbXBvcnQge0VkaXRvclZpZXd9IGZyb20gIkBjb2RlbWlycm9yL3ZpZXciCgpmdW5jdGlvbiBjcmVhdGVIZWxwUGFuZWwodmlldykgewogIGxldCBkb20gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCJkaXYiKQogIGRvbS50ZXh0Q29udGVudCA9ICJGMTogVG9nZ2xlIHRoZSBoZWxwIHBhbmVsIgogIGRvbS5jbGFzc05hbWUgPSAiY20taGVscC1wYW5lbCIKICByZXR1cm4ge3RvcDogdHJ1ZSwgZG9tfQp9Cgpjb25zdCBoZWxwS2V5bWFwID0gW3sKICBrZXk6ICJGMSIsCiAgcnVuKHZpZXcpIHsKICAgIHZpZXcuZGlzcGF0Y2goewogICAgICBlZmZlY3RzOiB0b2dnbGVIZWxwLm9mKCF2aWV3LnN0YXRlLmZpZWxkKGhlbHBQYW5lbFN0YXRlKSkKICAgIH0pCiAgICByZXR1cm4gdHJ1ZQogIH0KfV0KCmltcG9ydCB7a2V5bWFwfSBmcm9tICJAY29kZW1pcnJvci92aWV3IgoKY29uc3QgaGVscFRoZW1lID0gRWRpdG9yVmlldy5iYXNlVGhlbWUoewogICIuY20taGVscC1wYW5lbCI6IHsKICAgIHBhZGRpbmc6ICI1cHggMTBweCIsCiAgICBiYWNrZ3JvdW5kQ29sb3I6ICIjZmZmYThmIiwKICAgIGZvbnRGYW1pbHk6ICJtb25vc3BhY2UiCiAgfQp9KQoKZXhwb3J0IGZ1bmN0aW9uIGhlbHBQYW5lbCgpIHsKICByZXR1cm4gW2hlbHBQYW5lbFN0YXRlLCBrZXltYXAub2YoaGVscEtleW1hcCksIGhlbHBUaGVtZV0KfQoKaW1wb3J0IHtiYXNpY1NldHVwfSBmcm9tICJjb2RlbWlycm9yIgoKOyh3aW5kb3cgKS52aWV3ID0gbmV3IEVkaXRvclZpZXcoewogIGRvYzogIkluIHRoaXMgZWRpdG9yLCBGMSBpcyBib3VuZCB0byBhIHBhbmVsLXRvZ2dsaW5nXG5jb21tYW5kLlxuIiwKICBleHRlbnNpb25zOiBbaGVscFBhbmVsKCksIGJhc2ljU2V0dXBdLAogIHBhcmVudDogZG9jdW1lbnQucXVlcnlTZWxlY3RvcigiI2VkaXRvciIpIHx8IGRvY3VtZW50LmJvZHkKfSkK)).

```typescript
import {keymap} from "@codemirror/view"

const helpTheme = EditorView.baseTheme({
  ".cm-help-panel": {
    padding: "5px 10px",
    backgroundColor: "#fffa8f",
    fontFamily: "monospace"
  }
})

export function helpPanel() {
  return [helpPanelState, keymap.of(helpKeymap), helpTheme]
}
```

## Dynamic Panel Content

It is often necessary to keep the content of a panel in sync with the rest of the editor. For this purpose, the [object](https://codemirror.net/docs/ref/#view.Panel) returned by a panel constructor may have an [`update`](https://codemirror.net/docs/ref/#view.Panel.update) method that, much like the `update` method in view plugins, gets called every time the editor view updates.

Here we'll build a little extension that sets up a word-counting panel.

First we need a (very crude, entirely Unicode-unaware) function that counts the words in a document.

```typescript
import {Text} from "@codemirror/state"

function countWords(doc: Text) {
  let count = 0, iter = doc.iter()
  while (!iter.next().done) {
    let inWord = false
    for (let i = 0; i < iter.value.length; i++) {
      let word = /\w/.test(iter.value[i])
      if (word && !inWord) count++
      inWord = word
    }
  }
  return `Word count: ${count}`
}
```

Next, a [panel constructor](https://codemirror.net/docs/ref/#view.PanelConstructor) building a panel that re-counts the words every time the document changes.

```typescript
import {EditorView, Panel} from "@codemirror/view"

function wordCountPanel(view: EditorView): Panel {
  let dom = document.createElement("div")
  dom.textContent = countWords(view.state.doc)
  return {
    dom,
    update(update) {
      if (update.docChanged)
        dom.textContent = countWords(update.state.doc)
    }
  }
}
```

And finally, a function that build the extension that enables the panel in an editor ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtFZGl0b3JWaWV3LH0gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmZ1bmN0aW9uIHdvcmRDb3VudFBhbmVsKHZpZXcpIHsKICBsZXQgZG9tID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgiZGl2IikKICBkb20udGV4dENvbnRlbnQgPSBjb3VudFdvcmRzKHZpZXcuc3RhdGUuZG9jKQogIHJldHVybiB7CiAgICBkb20sCiAgICB1cGRhdGUodXBkYXRlKSB7CiAgICAgIGlmICh1cGRhdGUuZG9jQ2hhbmdlZCkKICAgICAgICBkb20udGV4dENvbnRlbnQgPSBjb3VudFdvcmRzKHVwZGF0ZS5zdGF0ZS5kb2MpCiAgICB9CiAgfQp9CgoKCmZ1bmN0aW9uIGNvdW50V29yZHMoZG9jKSB7CiAgbGV0IGNvdW50ID0gMCwgaXRlciA9IGRvYy5pdGVyKCkKICB3aGlsZSAoIWl0ZXIubmV4dCgpLmRvbmUpIHsKICAgIGxldCBpbldvcmQgPSBmYWxzZQogICAgZm9yIChsZXQgaSA9IDA7IGkgPCBpdGVyLnZhbHVlLmxlbmd0aDsgaSsrKSB7CiAgICAgIGxldCB3b3JkID0gL1x3Ly50ZXN0KGl0ZXIudmFsdWVbaV0pCiAgICAgIGlmICh3b3JkICYmICFpbldvcmQpIGNvdW50KysKICAgICAgaW5Xb3JkID0gd29yZAogICAgfQogIH0KICByZXR1cm4gYFdvcmQgY291bnQ6ICR7Y291bnR9YAp9CgppbXBvcnQge3Nob3dQYW5lbH0gZnJvbSAiQGNvZGVtaXJyb3IvdmlldyIKCmV4cG9ydCBmdW5jdGlvbiB3b3JkQ291bnRlcigpIHsKICByZXR1cm4gc2hvd1BhbmVsLm9mKHdvcmRDb3VudFBhbmVsKQp9CgppbXBvcnQge2Jhc2ljU2V0dXB9IGZyb20gImNvZGVtaXJyb3IiCgpuZXcgRWRpdG9yVmlldyh7CiAgZG9jOiAiVHlwZSBoZXJlIGFuZCB0aGUgZWRpdG9yIHdpbGwgY291bnQgeW91clxud29yZHMuIiwKICBleHRlbnNpb25zOiBbYmFzaWNTZXR1cCwgd29yZENvdW50ZXIoKV0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjY291bnQtZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQo=)).

```typescript
import {showPanel} from "@codemirror/view"

export function wordCounter() {
  return showPanel.of(wordCountPanel)
}
```
