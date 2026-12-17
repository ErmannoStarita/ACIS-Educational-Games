# ACIS Educational Games

Learning games made by students, for students.

One free Cloudflare Worker, **acis-educational-games**, runs everything:

- `index.html`, `covers/` and `games/` are the games site.
- `worker/index.js` answers `/reviews` (read and post reviews) and serves the site for every other address.
- `wrangler.toml` holds the settings, including the free D1 database **acis-reviews** where reviews are kept.

Live address: https://acis-educational-games.ermanno-starita.workers.dev/

## Updating the site
Change files here and push to GitHub. Cloudflare rebuilds the Worker from this repository by itself.

## Reviews
Anyone can review a game: a name, 1 to 5 stars for gameplay, presentation and replay value, and one reason.
Links and rude words are blocked. There is no limit on how many reviews a student writes.

## Teacher page
Open https://acis-educational-games.ermanno-starita.workers.dev/teacher and type the teacher password.
It lists every review with its time, name, game and stars. Tick the fake ones and click **Delete selected**.

The password is a Cloudflare secret, never stored in this repository:
Cloudflare > Workers & Pages > acis-educational-games > Settings > Variables and Secrets > Add,
type **Secret**, name `TEACHER_PASSWORD`, then your password, and Deploy.
After 8 wrong passwords in 15 minutes the page waits 15 minutes.
