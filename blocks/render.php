<?php
/**
 * Server-side render for simple-wp-favorites/counter.
 *
 * @var array $attributes Block attributes.
 *
 * @package SimpleWPFavorites
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$swpf_page_id = isset( $attributes['pageId'] ) ? absint( $attributes['pageId'] ) : 0;

echo swpf_counter_markup( $swpf_page_id, '', array(), true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
