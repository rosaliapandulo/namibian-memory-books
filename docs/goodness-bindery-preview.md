# Share the Goodness Bindery design preview

Use the `test/goodness-bindery-integration` branch. From a clean checkout, after installing dependencies:

```sh
npm run build
node scripts/design-preview.mjs
```

Open the [local design preview](http://127.0.0.1:8094/), the [sample book](http://127.0.0.1:8094/#sample-book), or [themes](http://127.0.0.1:8094/themes). The server uses the compiled build in `.output` and only listens on this computer. To label a build, pass the port and its short Git commit ID as arguments.

To share it, first [configure ngrok](https://dashboard.ngrok.com/get-started/your-authtoken) on the host and run this in a second terminal:

```sh
ngrok http http://127.0.0.1:8094 --inspect=false
```

Use the HTTPS forwarding URL. Do not commit the temporary URL or authentication token. Check that the homepage loads through HTTPS and that `/admin` and `/api` remain unavailable. The link works while the host and both processes are running.

Use sample photos, not customer material. This preview does not expose the development server, sign-in, order data, or server-side writes. See the [tester handoff](goodness-bindery-tester-handoff.md) for review steps.
