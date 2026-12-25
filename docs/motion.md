# Motion

`surface-motion` gives a view two parts. `Motion` moves rows when the server changes a list. `Scene` carries a heading or label from one page to the next.

## Integrated by design, optional by dependency

Surface sends [two events](wire.md#browser-events-attributes-and-cookies) to the document. For a patch that touches the list, the library measures each row at `surface:showing`, before the patch, and again at `surface:shown`, after the patch. Surface keeps the same element for a row whose key stays the same. The server decides where the row belongs. The browser moves the row from its old position to its new one.

An app chooses motion by adding a library. Surface and the kit both build without it. The library uses the same checker and loader as any other component. A misspelt entrance such as `enter="rase"` fails the build. Only pages with a `Motion` list fetch its script, which ships ready to serve.

A reply takes effect even if the script has yet to arrive. A reader who asks for less motion sees each change straight away.

## Setup

1. Add `surface-motion` to [Cargo.toml](../examples/workshop/Cargo.toml) from the same checkout or Git revision as `surface`.
2. Register it on the [app](../examples/workshop/src/lib.rs) with `.library(surface_motion::MOTION)`.
3. Put `"@motion"` before `"app"` in the `sources` array in [surface.json](../examples/workshop/surface.json).

Run `cargo run -p site -- dev` at the repository root and open [Motion](http://127.0.0.1:4400/motion). Choose a speed and easing curve. Replay starts the entrance again. Reorder moves the first object to the end. Remove the sampler and restore it while it fades. A [short recording](motion.gif) shows the controls in use.

The [workshop](http://127.0.0.1:4400/jobs) runs on the same site. To run it alone, use `cargo run -p workshop -- dev` and open [the bench](http://127.0.0.1:4411/jobs).

## Lists

Give each direct child a stable `data-key`. The wrapper leaves the layout to its parent.

```html
<div class="grid gap-4">
  <Motion enter="rise" exit="fade" speed="normal" stagger="{60}">
    <article each="n in notes" data-key="{n.id}">{n.words}</article>
  </Motion>
</div>
```

New rows fade in by default. `enter="rise"` adds a short upward movement. `enter="none"` leaves only the movement of existing rows. The browser needs the Web Animations API and the list script for these effects.

Rows leave immediately by default. With `exit="fade"`, a temporary copy fades where the row was. The copy takes no space and cannot receive focus. Use this for self-contained rows. Forms, fields, buttons and islands leave immediately. A new patch can interrupt the movement and start from the positions on screen.

## Timing

| Parameter | Effect |
| --- | --- |
| `speed` | `fast` takes 150 ms, `normal` takes 300 ms and `slow` takes 600 ms |
| `duration` | A number of milliseconds overrides speed. `duration="{0}"` turns off list motion |
| `stagger` | A number of milliseconds between new rows. The default is zero |
| `easing` | `theme` uses the theme curve. Other choices are `linear`, `ease-in`, `ease-out` and `ease-in-out` |

An app can override the [tokens](../crates/surface-motion/motion/theme/tokens.css) in `app/theme/tokens.css`. The scale multiplies list durations, stagger delays and the time a scene takes to move. A value of 2 doubles these times.

```css
:root {
  --motion-normal: 350ms;
  --motion-ease: ease-in-out;
  --motion-scale: 2;
}
```

In the [workshop](../examples/workshop/app/pages/notes/notes.view.html), open the tin steamboat, choose Notes and add a note. The new note appears first. The earlier note slides down.

## Page changes

Put one `Scene` on each page that shares a label.

```html
<h1><Scene>{name}</Scene></h1>
```

On a browser with view transitions, the old label gives way to the new one as the page changes. A label on just one side of a navigation fades in or out. Other browsers show the destination as usual.

On the bench the job cards rise into place. Open a job and follow the heading as it changes from the bench title to the name of the object.
