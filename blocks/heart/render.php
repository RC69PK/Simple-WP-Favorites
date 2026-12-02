<?php
/**
 * Server-side render for simple-wp-favorites/heart.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance.
 *
 * @package SimpleWPFavorites
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Block context gives the correct post inside a Query Loop; fall back to the current post.
$swpf_post_id = ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : (int) get_the_ID();

$swpf_position = isset( $attributes['position'] ) ? $attributes['position'] : 'auto';
if ( 'auto' === $swpf_position ) {
	// Inside a Query Loop card: float over the card. Elsewhere: sit in the flow.
	$swpf_position = isset( $block->context['queryId'] ) ? 'overlay' : 'inline';
}

echo swpf_heart_markup( $swpf_post_id, $swpf_position, array(), true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
