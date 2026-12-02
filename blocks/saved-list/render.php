<?php
/**
 * Server-side render for simple-wp-favorites/saved-list.
 *
 * @var array $attributes Block attributes.
 *
 * @package SimpleWPFavorites
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo swpf_saved_markup( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
	isset( $attributes['postType'] ) ? $attributes['postType'] : 'post',
	isset( $attributes['columns'] ) ? $attributes['columns'] : 4,
	isset( $attributes['emptyMessage'] ) ? $attributes['emptyMessage'] : '',
	array(),
	true
);
