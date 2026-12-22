# CodeMirror: Internationalization Example

Source: https://codemirror.net/examples/translate/

Code editor plugins usually don't need to show a *lot* of UI text, but some of them can't get by without showing (or [speaking](https://codemirror.net/docs/ref/#view.EditorView%5Eannounce)) some human-language text. In order to be able to this without being stuck with hard-coded text that might be in the wrong language, CodeMirror contains rudimentary functionality for translatable phrases.

This support is not up to par with what real internationalization libraries support, because that would be overkill for this purpose. It just allows you to use the [`phrases` facet](https://codemirror.net/docs/ref/#state.EditorState%5Ephrases) to provide translated strings for specific fixed strings, and provides a [`phrase` method](https://codemirror.net/docs/ref/#state.EditorState.phrase) which will return the translated form of the string you give it if one is available, or the original string otherwise.

Thus, reusable components are encouraged to put a call to `state.phrase` around every human-language string they show to the user.

You are also strongly encouraged to make sure your calls match a pattern like `/\bphrase\(/`, so that they are relatively easy to find—in order to translate your component, people will first need to figure out which phrases it uses.

There is not, at this point, a repository of translations for the strings in the core modules. The only thing to work with is the example below, which will be kept up to date to cover the phrases needed to translate a basic CodeMirror setup.

## German CodeMirror

This is a map of phrases translating the phrases used in the core packages from English to German. You could base your own translations for other languages on it.

```typescript
const germanPhrases = {
  // @codemirror/view
  "Control character": "Steuerzeichen",
  // @codemirror/commands
  "Selection deleted": "Auswahl gelöscht",
  // @codemirror/language
  "Folded lines": "Eingeklappte Zeilen",
  "Unfolded lines": "Ausgeklappte Zeilen",
  "to": "bis",
  "folded code": "eingeklappter Code",
  "unfold": "ausklappen",
  "Fold line": "Zeile einklappen",
  "Unfold line": "Zeile ausklappen",
  // @codemirror/search
  "Go to line": "Springe zu Zeile",
  "go": "OK",
  "Find": "Suchen",
  "Replace": "Ersetzen",
  "next": "nächste",
  "previous": "vorherige",
  "all": "alle",
  "match case": "groß/klein beachten",
  "by word": "ganze Wörter",
  "replace": "ersetzen",
  "replace all": "alle ersetzen",
  "close": "schließen",
  "current match": "aktueller Treffer",
  "replaced $ matches": "$ Treffer ersetzt",
  "replaced match on line $": "Treffer on Zeile $ ersetzt",
  "on line": "auf Zeile",
  // @codemirror/autocomplete
  "Completions": "Vervollständigungen",
  // @codemirror/lint
  "Diagnostics": "Diagnosen",
  "No diagnostics": "Keine Diagnosen",
}
```

Given that, you can include an expression like `EditorState.phrases.of(germanPhrases)` in your configuration to enable the translation ([sandbox link](https://codemirror.net/try/#c=Y29uc3QgZ2VybWFuUGhyYXNlcyA9IHsKICAvLyBAY29kZW1pcnJvci92aWV3CiAgIkNvbnRyb2wgY2hhcmFjdGVyIjogIlN0ZXVlcnplaWNoZW4iLAogIC8vIEBjb2RlbWlycm9yL2NvbW1hbmRzCiAgIlNlbGVjdGlvbiBkZWxldGVkIjogIkF1c3dhaGwgZ2Vs9nNjaHQiLAogIC8vIEBjb2RlbWlycm9yL2xhbmd1YWdlCiAgIkZvbGRlZCBsaW5lcyI6ICJFaW5nZWtsYXBwdGUgWmVpbGVuIiwKICAiVW5mb2xkZWQgbGluZXMiOiAiQXVzZ2VrbGFwcHRlIFplaWxlbiIsCiAgInRvIjogImJpcyIsCiAgImZvbGRlZCBjb2RlIjogImVpbmdla2xhcHB0ZXIgQ29kZSIsCiAgInVuZm9sZCI6ICJhdXNrbGFwcGVuIiwKICAiRm9sZCBsaW5lIjogIlplaWxlIGVpbmtsYXBwZW4iLAogICJVbmZvbGQgbGluZSI6ICJaZWlsZSBhdXNrbGFwcGVuIiwKICAvLyBAY29kZW1pcnJvci9zZWFyY2gKICAiR28gdG8gbGluZSI6ICJTcHJpbmdlIHp1IFplaWxlIiwKICAiZ28iOiAiT0siLAogICJGaW5kIjogIlN1Y2hlbiIsCiAgIlJlcGxhY2UiOiAiRXJzZXR6ZW4iLAogICJuZXh0IjogIm7kY2hzdGUiLAogICJwcmV2aW91cyI6ICJ2b3JoZXJpZ2UiLAogICJhbGwiOiAiYWxsZSIsCiAgIm1hdGNoIGNhc2UiOiAiZ3Jv3y9rbGVpbiBiZWFjaHRlbiIsCiAgImJ5IHdvcmQiOiAiZ2FuemUgV/ZydGVyIiwKICAicmVwbGFjZSI6ICJlcnNldHplbiIsCiAgInJlcGxhY2UgYWxsIjogImFsbGUgZXJzZXR6ZW4iLAogICJjbG9zZSI6ICJzY2hsaWXfZW4iLAogICJjdXJyZW50IG1hdGNoIjogImFrdHVlbGxlciBUcmVmZmVyIiwKICAicmVwbGFjZWQgJCBtYXRjaGVzIjogIiQgVHJlZmZlciBlcnNldHp0IiwKICAicmVwbGFjZWQgbWF0Y2ggb24gbGluZSAkIjogIlRyZWZmZXIgb24gWmVpbGUgJCBlcnNldHp0IiwKICAib24gbGluZSI6ICJhdWYgWmVpbGUiLAogIC8vIEBjb2RlbWlycm9yL2F1dG9jb21wbGV0ZQogICJDb21wbGV0aW9ucyI6ICJWZXJ2b2xsc3TkbmRpZ3VuZ2VuIiwKICAvLyBAY29kZW1pcnJvci9saW50CiAgIkRpYWdub3N0aWNzIjogIkRpYWdub3NlbiIsCiAgIk5vIGRpYWdub3N0aWNzIjogIktlaW5lIERpYWdub3NlbiIsCn0KCmltcG9ydCB7RWRpdG9yVmlldywgYmFzaWNTZXR1cH0gZnJvbSAiY29kZW1pcnJvciIKaW1wb3J0IHtFZGl0b3JTdGF0ZX0gZnJvbSAiQGNvZGVtaXJyb3Ivc3RhdGUiCgo7KHdpbmRvdyApLnZpZXcgPSBuZXcgRWRpdG9yVmlldyh7CiAgZG9jOiBgQ29kZU1pcnJvciBhdWYgRGV1dHNjaCD8YmVyc2V0enQKClZlcnN1Y2hlIHp1bSBCZWlzcGllbCBTdHJnLUYgZvxyIGRpZSBTdWNoZnVua3Rpb24sIG9kZXIgYmV3ZWdlIGRpZQpNYXVzemVpZ2VyIPxiZXIgZGllc2VzIFplaWNoZW46IFx1MDAxMQpgLAogIGV4dGVuc2lvbnM6IFtiYXNpY1NldHVwLCBFZGl0b3JTdGF0ZS5waHJhc2VzLm9mKGdlcm1hblBocmFzZXMpXSwKICBwYXJlbnQ6IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoIiNlZGl0b3IiKSB8fCBkb2N1bWVudC5ib2R5Cn0pCg==)).
