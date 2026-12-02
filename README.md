# Simple WP Favorites

A lightweight "heart to save" plugin for WordPress. Visitors click a heart on any post, page or custom post type to save it to a personal favorites list. **No login, no database tables, no cookies.** Saved items live in the visitor's own browser (`localStorage`).

Built as native Gutenberg blocks, so it works properly inside **Query Loops** and **block themes** (Full Site Editing), where shortcodes usually can't tell which post a card belongs to.

## Features

- **Favorite Heart block**: drop it into a Query Loop card or a single template. It reads the correct post through block context, so every card gets its own heart.
- **Favorites Counter block**: heart icon with a live badge for your header. Links to your favorites page.
- **Saved Favorites block**: a grid of the visitor's saved items (image, title, link) with a remove heart on each card.
- **Any post type**, including custom post types (no `show_in_rest` needed).
- **No account, no server storage.** Works for anonymous visitors and with page caching.
- **Syncs everywhere**: updates across multiple hearts on a page, across browser tabs, and after back/forward navigation.
- **Accessible**: real `<button>` elements with `aria-pressed` and per-item labels, keyboard operable, reduced-motion aware, RTL ready.
- Small and dependency-free: one ~6 KB script and one small stylesheet, loaded only on pages that use a block.
- Shortcodes included for classic themes.

## Installation

**From a release zip**

1. Download `simple-wp-favorites.zip` from the [latest release](../../releases/latest).
2. In WordPress: **Plugins → Add New → Upload Plugin**, choose the zip, activate.

Please use the release zip rather than GitHub's "Download ZIP" button. GitHub's zip has a `-main` suffix on the folder name, which makes WordPress treat it as a different plugin on upgrade.

**From source**: copy this repository into `wp-content/plugins/simple-wp-favorites/` and activate. There is no build step.

Requires WordPress 6.3+ and PHP 7.4+.

## Usage

### 1. Add hearts to your listings

Open the template that shows your posts (Site Editor → Templates → e.g. Archive, or your custom post type archive).

1. Select the Query Loop's **Post Template**.
2. Add the **Favorite Heart** block inside it.

By default the heart floats in the top-right corner of each card. Change this under *Position* in the block sidebar. Choose *Inline* to place it exactly where you drop it (for example next to the post title).

To anchor the heart to the image instead of the whole card, wrap the featured image and the heart in a Group block and give that Group the **Additional CSS class** `swpf-anchor`.

You can also add the heart to a single post or page template.

### 2. Create the favorites page

Create a page (e.g. "Favorites"), add the **Saved Favorites** block, and choose the post type to list and the number of columns.

### 3. Add the counter to your header

Edit your header template part, add the **Favorites Counter** block and pick the favorites page under *Link to page*.

### Shortcodes (classic themes)

```
[swpf_heart]                                  heart for the current post
[swpf_heart post_id="42" position="overlay"]
[swpf_counter page_id="12"]                   or url="/favorites/"
[swpf_saved post_type="post" columns="4"]
```

## Customising

Override these CSS variables in your theme or Additional CSS:

```css
:root {
  --swpf-color: #e0245e;   /* liked heart + badge. Try var(--wp--preset--color--primary) */
  --swpf-icon: #444;       /* unliked outline */
  --swpf-bg: rgba(255, 255, 255, 0.9);
  --swpf-size: 36px;
  --swpf-offset: 10px;     /* overlay distance from the corner */
  --swpf-gap: 1rem;        /* saved list gap */
  --swpf-ratio: 3 / 2;     /* saved card image ratio */
}
```

## For developers

**JavaScript API** (available after the script loads):

```js
window.swpfFavorites.getAll();     // ["12", "34"]
window.swpfFavorites.has(12);      // true
window.swpfFavorites.toggle(12);   // returns the new state
document.addEventListener('swpf:updated', e => console.log(e.detail));
```

**PHP filter**

```php
// Change the image size used in the saved list (default: medium_large).
add_filter( 'swpf_card_image_size', fn() => 'large' );
```

**REST route** used by the saved list (public data of published posts only):
`GET /wp-json/simple-wp-favorites/v1/items?post_type=post&ids=1,2,3`

## How it works

- Saved post IDs are stored in `localStorage` under `swpf_favorites`. Nothing is sent to the server when a heart is clicked.
- The Saved Favorites block sends the visitor's IDs (and nothing else) to the REST route above to fetch titles, links and images. Only published, non-password-protected posts of public post types are returned.
- The heart block declares `usesContext: [postId, postType, queryId]`, the same mechanism core blocks like Post Title use to know which post they belong to.

## Privacy

The plugin sets no cookies and stores nothing on the server. It writes post IDs to the visitor's browser only after they click a heart. It registers suggested text for your Privacy Policy page (Settings → Privacy). You are responsible for checking what your local rules require.

## Limitations

- Favorites are per browser and per device. Clearing site data or switching devices starts fresh. (This is the trade-off for needing no accounts.)
- The Saved Favorites list shows the 100 most recently saved items of the chosen post type.

## FAQ

**The heart appears in the wrong place.**
Overlay mode anchors to the nearest element with `position: relative`. In a Query Loop that is the post item. If your theme positions something else inside the card, add the class `swpf-anchor` to the element that should hold the heart, or switch the block to *Inline*.

**The favorites page says "No favorites saved yet".**
Favorites are stored per browser. Click a heart on a post first, then open the page in the same browser. Also check that the Saved Favorites block's post type matches the posts you saved.

**Does it work with caching plugins?**
Yes. The pages are the same for everyone; hearts are painted by JavaScript from the visitor's own storage.

## Contributing

Issues and pull requests are welcome. Please keep the plugin dependency-free and small.

## Releasing

1. Bump the version in `simple-wp-favorites.php`, the three `block.json` files and `readme.txt`.
2. Commit, then tag: `git tag v1.0.1 && git push --tags`.
3. The GitHub Action builds `simple-wp-favorites.zip` and attaches it to the release.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
