<?php
/**
 * Plugin Name:       Simple WP Favorites
 * Plugin URI:        https://github.com/RC69PK/simple-wp-favorites
 * Description:       Heart-to-save favorites for any post type. No login, no database tables: saved items live in the visitor's browser. Built as native blocks for Query Loops and block themes.
 * Version:           1.0.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Petr Kinzel
 * Author URI:        https://petrkinzel.com.au
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       simple-wp-favorites
 *
 * @package SimpleWPFavorites
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

define( 'SWPF_VERSION', '1.0.0' );
define( 'SWPF_DIR', plugin_dir_path( __FILE__ ) );
define( 'SWPF_URL', plugin_dir_url( __FILE__ ) );

require_once SWPF_DIR . 'includes/markup.php';
require_once SWPF_DIR . 'includes/rest.php';

/**
 * Register the shared front-end and editor assets.
 *
 * The blocks and shortcodes enqueue these only where they are actually used.
 */
function swpf_register_assets() {
	wp_register_style( 'swpf-style', SWPF_URL . 'assets/style.css', array(), SWPF_VERSION );

	wp_register_script(
		'swpf-view',
		SWPF_URL . 'assets/view.js',
		array(),
		SWPF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);

	// Strings and endpoint for the front-end script (no jQuery, no wp-i18n).
	$data = array(
		'endpoint' => esc_url_raw( rest_url( 'simple-wp-favorites/v1/items' ) ),
		'i18n'     => array(
			/* translators: %s: post title */
			'save'      => __( 'Save “%s” to favorites', 'simple-wp-favorites' ),
			/* translators: %s: post title */
			'remove'    => __( 'Remove “%s” from favorites', 'simple-wp-favorites' ),
			'loading'   => __( 'Loading your favorites…', 'simple-wp-favorites' ),
			'empty'     => __( 'No favorites saved yet.', 'simple-wp-favorites' ),
			'error'     => __( 'Could not load your favorites right now.', 'simple-wp-favorites' ),
		),
	);
	wp_add_inline_script( 'swpf-view', 'window.swpfData = ' . wp_json_encode( $data ) . ';', 'before' );

	wp_register_script(
		'swpf-editor',
		SWPF_URL . 'assets/editor.js',
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-core-data', 'wp-i18n' ),
		SWPF_VERSION,
		true
	);
	wp_set_script_translations( 'swpf-editor', 'simple-wp-favorites' );
}
add_action( 'init', 'swpf_register_assets', 5 );

/**
 * Register the three blocks (Favorite Heart, Favorites Counter, Saved Favorites).
 */
function swpf_register_blocks() {
	register_block_type( SWPF_DIR . 'blocks/heart' );
	register_block_type( SWPF_DIR . 'blocks/counter' );
	register_block_type( SWPF_DIR . 'blocks/saved-list' );
}
add_action( 'init', 'swpf_register_blocks' );

/**
 * Shortcodes, for classic themes or places where blocks cannot go.
 */
function swpf_register_shortcodes() {
	add_shortcode( 'swpf_heart', 'swpf_shortcode_heart' );
	add_shortcode( 'swpf_counter', 'swpf_shortcode_counter' );
	add_shortcode( 'swpf_saved', 'swpf_shortcode_saved' );
}
add_action( 'init', 'swpf_register_shortcodes' );

/**
 * Suggested privacy policy text (Settings → Privacy).
 */
function swpf_privacy_policy_content() {
	if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
		return;
	}
	$content = '<p>' . esc_html__( 'Simple WP Favorites stores the IDs of the items a visitor chooses to save in their own browser (localStorage), only after they click a heart. No cookies are set and nothing is saved on the server. When the visitor opens a page that lists their favorites, those IDs are sent to this site to look up the titles, links and images to display.', 'simple-wp-favorites' ) . '</p>';
	wp_add_privacy_policy_content( 'Simple WP Favorites', wp_kses_post( $content ) );
}
add_action( 'admin_init', 'swpf_privacy_policy_content' );
