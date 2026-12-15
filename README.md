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
Links and rude words are blocked, and one computer can post at most 10 reviews every 10 minutes.

To remove a review: Cloudflare > Storage & databases > D1 > acis-reviews > Console, then run
`DELETE FROM reviews WHERE id = 12;` with the review's number.
