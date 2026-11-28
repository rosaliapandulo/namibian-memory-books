# Demo tools

Two ways to show the site, and one script to choose which one the public link shows.

## Dev server (port 8080)
The normal way you work. Every change shows at once. The first open of a page, and the editor in
particular, can be slow because the pages are prepared on request.
Use it while we are still changing things.

## Demo build (port 4173)
A finished, prepared copy of the site. The editor and every page open in under a second.
It does not change when the code changes: run `demo-build.ps1` again after every change (a few minutes).
Use it when you show the site to someone and nothing is being edited.

It keeps the preview features of the dev server (sign-in off, preview cart and orders).

## Scripts (run from PowerShell in the project folder)
1. `tools\demo\demo-build.ps1` builds the demo copy. It makes a git-ignored `.env.demo.local` if needed.
2. `tools\demo\serve-demo.ps1` starts it on port 4173. It refuses to start if the port is taken and never stops anything.
3. `tools\demo\public-link.ps1 -Mode dev` or `-Mode demo` points the public link at 8080 or 4173 and says which is live.
   Start the server first. Switch back with `-Mode dev` when you are done.

## The admin is locked to this computer
In preview mode the admin (prices, coupons, gift cards) opens only on the computer that runs the site, at
`localhost`, `127.0.0.1` or `[::1]`. Through the public link the admin page shows a lock message and the
admin requests are refused. This holds in both the dev server and the demo build.
