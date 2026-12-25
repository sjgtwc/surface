# Motion

`surface-motion` gives a view two parts. `Motion` moves rows when the server changes a list. `Scene` carries a heading or label from one page to the next.

## Integrated by design, optional by dependency

Surface sends [two events](wire.md#browser-events-attributes-and-cookies) to the document. The library measures each row at `surface:showing`, before the patch, and again at `surface:shown`, after the patch. Surface keeps the same element for a row whose key stays the same. The server decides where the row belongs. The browser moves the row from its old position to its new one.

An app chooses motion by adding a library. Surface and the kit both build without it. The library uses the same checker and loader as any other component. A misspelt entrance such as `enter="rase"` fails the build. Only pages with a `Motion` list fetch its script, which ships ready to serve.

A reply takes effect even if the script has yet to arrive. A reader who asks for less motion sees each change straight away.

## Setup

1. Add `surface-motion` to [Cargo.toml](../examples/workshop/Cargo.toml) from the same checkout or Git revision as `surface`.
2. Register it on the [app](../examples/workshop/src/lib.rs) with `.library(surface_motion::MOTION)`.
3. Put `"@motion"` before `"app"` in the `sources` array in [surface.json](../examples/workshop/surface.json).

Run `cargo run -p workshop -- dev` from the repository root to try the examples.

## Lists

Give each direct child a stable `data-key`. The wrapper leaves the layout to its parent.

```html
<div class="grid gap-4">
  <Motion enter="rise">
    <article each="n in notes" data-key="{n.id}">{n.words}</article>
  </Motion>
</div>
```

New rows fade in by default. `enter="rise"` adds a short upward movement. `enter="none"` leaves only the movement of existing rows. A removed row leaves immediately. The rows that remain slide into their places once the script has loaded and the browser supports web animations.

In the [workshop](../examples/workshop/app/pages/notes/notes.view.html), open the tin steamboat, choose Notes and add a note. The new note appears first. The earlier note slides down.

## Page changes

Put one `Scene` on each page that shares a label.

```html
<h1><Scene>{name}</Scene></h1>
```

On a browser with view transitions, the old label gives way to the new one as the page changes. A label on just one side of a navigation fades in or out. Other browsers show the destination as usual.

Open [the bench](http://127.0.0.1:4411/jobs). The job cards rise into place. Open a job and follow the heading as it changes from the bench title to the name of the object.
