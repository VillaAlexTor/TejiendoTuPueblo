# What the browser knows

A browser receives HTML and then downloads referenced CSS and JavaScript. Anyone using the browser can inspect those client-side files, including comments and source code that the rendered page does not show.

The challenge begins on a visible village noticeboard. The player must use the authored Inspect action to reveal the files received by the browser. The first fragment is in an HTML comment inside `index.html`. The second is in a CSS comment inside `style.css`.

`robots.txt` is public. It asks cooperative search crawlers to avoid listed paths, but it is not access control and can reveal interesting public routes. Its `Disallow: /drafts/` entry leads to a public draft containing the final fragment.

Defensive lesson: secrets must stay on a protected server and must never be placed in HTML, CSS, JavaScript, comments, source maps, `robots.txt`, or public routes.
