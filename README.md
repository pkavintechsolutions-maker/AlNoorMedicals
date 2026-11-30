# Al Noor Medical Complex website

A website for Al Noor Medical Complex in Sur, Oman. The pages use HTML, CSS, and JavaScript, and the live photo gallery uses PHP on cPanel. No build step or JavaScript dependencies are required for cPanel.

## Preview locally

If PHP is installed locally, run from the repository root and open `http://localhost:8000/`.

```sh
php -S localhost:8000
```

## Update the photo gallery

In cPanel File Manager, open your domain's document root, usually `public_html`, and upload approved public photographs to `gallery/photos/`. Use descriptive filenames such as `community-health-event.jpg`. The gallery accepts JPG, PNG, WebP, GIF, and AVIF and shows the most recently modified files first.

Open `/gallery/` through the website URL. The page reads `gallery/photos.php` and shows additions, replacements, and removals on reload or within about 30 seconds while the page is open. Open `/gallery/photos.php` directly to check that the server returns a JSON list of photos.

If you open `gallery/index.html` directly from disk, it displays the saved snapshot. Use the hosted gallery URL for automatic updates.

## Edit the site

### Homepage announcements and offers

Publish announcements and offers to the clinic's public Facebook Page. The homepage uses the Facebook Page Plugin to display the latest public posts.

### Page files

- Edit the homepage in `index.html`, `home.css`, and `home.js`.
- Each inner page has its own folder with `index.html`, a matching stylesheet, and a matching JavaScript module. For example, edit `doctors/index.html` to update the roster.
- Edit `assets/site.css` for shared styles and `assets/site.js` for shared navigation behavior.
- Update the repeated navigation, footer, and clinic contact markup across the HTML files when those details change. Page content and links are available even when JavaScript is disabled.
- The homepage uses an illustrative image at `assets/hero.webp`. If replacing it, update its alternative text, dimensions, caption, and social image metadata.

## Publish to the production domain

Serve the repository’s website files from the HTTPS domain root. The server should serve each directory’s `index.html` at its trailing-slash URL. Keep the redirects from HTTP and alternate hostnames pointed at `https://alnoormedicals.com` and retain any existing redirects for older public URLs.

Before switching from the current site, compare its public URL inventory with `sitemap.xml` and configure permanent redirects for any old URLs that moved. Verify the doctor roster, contact details, and map destination with the clinic.

Each page includes a title, description, canonical URL, social metadata, and structured data. Update these together with `sitemap.xml` when adding or renaming a page. After publishing, submit `https://alnoormedicals.com/sitemap.xml` in Google Search Console and inspect the production homepage and service URLs.
