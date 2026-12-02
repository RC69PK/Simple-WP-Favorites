=== Simple WP Favorites ===
Contributors: Petr Kinzel
Tags: favorites, wishlist, heart, bookmark, block
Requires at least: 6.3
Tested up to: 6.9
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Heart-to-save favorites for any post type. No login, no database tables, no cookies. Native blocks for Query Loops and block themes.

== Description ==

Simple WP Favorites lets visitors click a heart on any post, page or custom post type to save it to a personal favorites list. Everything is stored in the visitor's own browser, so there are no accounts, no database tables and no cookies.

It is built as native blocks, so the heart works correctly inside Query Loops and block themes (Full Site Editing).

**Blocks**

* **Favorite Heart**: put it in a Query Loop card or a single template. Floats over the card corner or sits inline.
* **Favorites Counter**: heart icon with a live badge, for your header. Links to your favorites page.
* **Saved Favorites**: a grid of the visitor's saved items. Pick the post type and columns.

**Highlights**

* Works with any post type, including custom post types.
* No login and no server-side storage. Works with page caching.
* Stays in sync across hearts on a page, across browser tabs and after back/forward navigation.
* Accessible buttons with per-item labels, keyboard support, reduced-motion and RTL support.
* Small, dependency-free script and stylesheet, loaded only where a block is used.
* Shortcodes for classic themes: `[swpf_heart]`, `[swpf_counter]`, `[swpf_saved]`.

**Limitations**

Favorites are per browser and device. Clearing browser data or switching devices starts a fresh list.

= Privacy =

The plugin sets no cookies and stores nothing on the server. Post IDs of items a visitor saves are kept in their browser's localStorage. When a page lists the visitor's favorites, those IDs are sent to your site to look up titles, links and images. Suggested privacy policy text is added under Settings → Privacy.

== Installation ==

1. Upload the `simple-wp-favorites` folder to `/wp-content/plugins/`, or install it from the Plugins screen.
2. Activate the plugin.
3. In the Site Editor, add the **Favorite Heart** block to your Query Loop's Post Template.
4. Create a page with the **Saved Favorites** block, and add the **Favorites Counter** block to your header.

== Frequently Asked Questions ==

= The heart appears in the wrong place =

Overlay mode anchors to the nearest element with `position: relative`; in a Query Loop that is the post item. Add the CSS class `swpf-anchor` to the element that should hold the heart, or set the block's Position to Inline.

= The favorites page is empty =

Favorites are stored per browser. Click a heart on a post first, then open the page in the same browser. Make sure the Saved Favorites block is set to the same post type as the posts you saved.

= Can I change the colors? =

Yes. Override CSS variables such as `--swpf-color`, `--swpf-icon`, `--swpf-bg` and `--swpf-size`. To use your theme color: `:root { --swpf-color: var(--wp--preset--color--primary); }`

= Does it need show_in_rest on my post type? =

No. The plugin uses its own small REST route that returns only public data of published posts.

= Does it work in classic themes? =

Yes, with shortcodes: `[swpf_heart]`, `[swpf_counter page_id="12"]` and `[swpf_saved post_type="post"]`.

== Screenshots ==

1. Favorite Heart on Query Loop cards.
2. Saved Favorites page.
3. Counter in the header.

== Changelog ==

= 1.0.0 =
* First public release.

== Upgrade Notice ==

= 1.0.0 =
First public release.
