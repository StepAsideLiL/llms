# CodeMirror: Lint Example

Source: https://codemirror.net/examples/lint/

The [@codemirror/lint](https://codemirror.net/docs/ref/#lint) package provides a way to display errors and warnings in your editor. If you give it a [source](https://codemirror.net/docs/ref/##lint.LintSource) function that, when given an editor, produces an array of problems, it will call this function when changes are made to the document, and display its result.

The library does *not* come with a collection of lint sources. Some language packages (such as [@codemirror/lang-javascript](https://code.haverbeke.berlin/codemirror/lang-javascript/#user-content-eslint)) may include integration with lint libraries, but usually setting up a source is something you have to do yourself.

There's two ways to do this:

-   Find a linter that you can run in the browser, run it on the content, and translate its output into the [expected format](https://codemirror.net/docs/ref/#lint.Diagnostic).

-   Write one from scratch, possibly using the syntax tree kept by the editor.

In this example, we'll do the latter.

Assume for a second that the boss has decided that regular expressions are the work of the devil (to be fair, he's not entirely wrong), and should be forbidden in the entire codebase. We want a linter that highlights any use of a regular expression in JavaScript code.

Conveniently, the [JavaScript parser](https://code.haverbeke.berlin/lezer/javascript) emits a specific node type for regular expression literals, so all we have to do is iterate over the parse tree and emit a warning for every node like that we find.

```typescript
import {syntaxTree} from "@codemirror/language"
import {linter, Diagnostic} from "@codemirror/lint"

const regexpLinter = linter(view => {
  let diagnostics: Diagnostic[] = []
  syntaxTree(view.state).cursor().iterate(node => {
    if (node.name == "RegExp") diagnostics.push({
      from: node.from,
      to: node.to,
      severity: "warning",
      message: "Regular expressions are FORBIDDEN",
      actions: [{
        name: "Remove",
        apply(view, from, to) { view.dispatch({changes: {from, to}}) }
      }]
    })
  })
  return diagnostics
})
```

[Diagnostics](https://codemirror.net/docs/ref/#lint.Diagnostic) (the objects returned by a lint source) must have `from` and `to` properties indicating the range they apply to, a [severity](https://codemirror.net/docs/ref/#lint.Diagnostic.severity) field, and a message.

This one also uses the optional [`actions`](https://codemirror.net/docs/ref/#lint.Diagnostic.actions) field to add an “action” for the diagnostic. This adds a button to the diagnostic that can be clicked to perform some effect, like automatically fixing the problem (which this does in a very crude way) or providing further context.

The result of a call to [`linter`](https://codemirror.net/docs/ref/#lint.linter) is an extension that you can include in a (JavaScript) editor to get a result like this ([sandbox link](https://codemirror.net/try/#c=aW1wb3J0IHtzeW50YXhUcmVlfSBmcm9tICJAY29kZW1pcnJvci9sYW5ndWFnZSIKaW1wb3J0IHtsaW50ZXIsfSBmcm9tICJAY29kZW1pcnJvci9saW50IgoKY29uc3QgcmVnZXhwTGludGVyID0gbGludGVyKHZpZXcgPT4gewogIGxldCBkaWFnbm9zdGljcyA9IFtdCiAgc3ludGF4VHJlZSh2aWV3LnN0YXRlKS5jdXJzb3IoKS5pdGVyYXRlKG5vZGUgPT4gewogICAgaWYgKG5vZGUubmFtZSA9PSAiUmVnRXhwIikgZGlhZ25vc3RpY3MucHVzaCh7CiAgICAgIGZyb206IG5vZGUuZnJvbSwKICAgICAgdG86IG5vZGUudG8sCiAgICAgIHNldmVyaXR5OiAid2FybmluZyIsCiAgICAgIG1lc3NhZ2U6ICJSZWd1bGFyIGV4cHJlc3Npb25zIGFyZSBGT1JCSURERU4iLAogICAgICBhY3Rpb25zOiBbewogICAgICAgIG5hbWU6ICJSZW1vdmUiLAogICAgICAgIGFwcGx5KHZpZXcsIGZyb20sIHRvKSB7IHZpZXcuZGlzcGF0Y2goe2NoYW5nZXM6IHtmcm9tLCB0b319KSB9CiAgICAgIH1dCiAgICB9KQogIH0pCiAgcmV0dXJuIGRpYWdub3N0aWNzCn0pCgppbXBvcnQge2Jhc2ljU2V0dXAsIEVkaXRvclZpZXd9IGZyb20gImNvZGVtaXJyb3IiCmltcG9ydCB7amF2YXNjcmlwdH0gZnJvbSAiQGNvZGVtaXJyb3IvbGFuZy1qYXZhc2NyaXB0IgppbXBvcnQge2xpbnRHdXR0ZXJ9IGZyb20gIkBjb2RlbWlycm9yL2xpbnQiCgpuZXcgRWRpdG9yVmlldyh7CiAgZG9jOiBgZnVuY3Rpb24gaXNOdW1iZXIoc3RyaW5nKSB7CiAgcmV0dXJuIC9eXFxkKyhcXC5cXGQqKT8kLy50ZXN0KHN0cmluZykKfWAsCiAgZXh0ZW5zaW9uczogWwogICAgYmFzaWNTZXR1cCwKICAgIGphdmFzY3JpcHQoKSwKICAgIGxpbnRHdXR0ZXIoKSwKICAgIHJlZ2V4cExpbnRlcgogIF0sCiAgcGFyZW50OiBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKCIjZWRpdG9yIikgfHwgZG9jdW1lbnQuYm9keQp9KQo=)):

The gutter only appears if you also include [`lintGutter`](https://codemirror.net/docs/ref/#lint.lintGutter). You can press Ctrl-Shift-m (Cmd-Shift-m on macOS) to show a list of diagnostics in a panel below the editor.
