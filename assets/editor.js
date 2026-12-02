( function ( blocks, element, blockEditor, components, data, i18n ) {
	var el = element.createElement;
	var __ = i18n.__;
	var TD = 'simple-wp-favorites';

	var useBlockProps = blockEditor.useBlockProps;
	var InspectorControls = blockEditor.InspectorControls;
	var PanelBody = components.PanelBody;
	var SelectControl = components.SelectControl;
	var RangeControl = components.RangeControl;
	var TextControl = components.TextControl;

	var HEART_PATH =
		'M12 21s-6.7-4.35-9.3-8.1C.8 10.1 1.4 6.6 4.4 5.1c2.2-1.1 4.6-.4 6 1.4l1.6 2 1.6-2c1.4-1.8 3.8-2.5 6-1.4 3 1.5 3.6 5 1.7 7.8C18.7 16.65 12 21 12 21z';

	function heartIcon( size, filled ) {
		return el(
			'svg',
			{ viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, focusable: 'false' },
			el( 'path', {
				d: HEART_PATH,
				fill: filled ? 'currentColor' : 'none',
				stroke: 'currentColor',
				strokeWidth: 1.5,
			} )
		);
	}

	var previewBox = {
		display: 'inline-flex',
		alignItems: 'center',
		gap: '8px',
		padding: '8px 12px',
		border: '1px dashed #999',
		borderRadius: '6px',
		fontSize: '13px',
		color: '#555',
	};

	/* ---------------- Favorite Heart ---------------- */

	blocks.registerBlockType( 'simple-wp-favorites/heart', {
		edit: function ( props ) {
			var position = props.attributes.position;
			var blockProps = useBlockProps( { style: previewBox } );

			return el(
				'div',
				blockProps,
				el(
					InspectorControls,
					{},
					el(
						PanelBody,
						{ title: __( 'Heart settings', TD ) },
						el( SelectControl, {
							label: __( 'Position', TD ),
							value: position,
							options: [
								{ value: 'auto', label: __( 'Automatic (overlay in Query Loop, inline elsewhere)', TD ) },
								{ value: 'overlay', label: __( 'Overlay (top-right corner of the card)', TD ) },
								{ value: 'inline', label: __( 'Inline (where the block is placed)', TD ) },
							],
							help: __(
								'Overlay anchors to the nearest positioned parent. In a Query Loop that is the post item.',
								TD
							),
							onChange: function ( value ) {
								props.setAttributes( { position: value } );
							},
						} )
					)
				),
				heartIcon( 20, false ),
				__( 'Favorite heart (appears on the front end)', TD )
			);
		},
		save: function () {
			return null; // Dynamic block.
		},
	} );

	/* ---------------- Favorites Counter ---------------- */

	blocks.registerBlockType( 'simple-wp-favorites/counter', {
		edit: function ( props ) {
			var pageId = props.attributes.pageId;
			var blockProps = useBlockProps( { style: previewBox } );

			var pages = data.useSelect( function ( select ) {
				return select( 'core' ).getEntityRecords( 'postType', 'page', {
					per_page: 100,
					orderby: 'title',
					order: 'asc',
				} );
			}, [] );

			var options = [ { value: 0, label: __( '— No link —', TD ) } ].concat(
				( pages || [] ).map( function ( page ) {
					var title = page.title && ( page.title.rendered || page.title.raw );
					return { value: page.id, label: title || '#' + page.id };
				} )
			);

			return el(
				'div',
				blockProps,
				el(
					InspectorControls,
					{},
					el(
						PanelBody,
						{ title: __( 'Counter settings', TD ) },
						el( SelectControl, {
							label: __( 'Link to page', TD ),
							value: pageId,
							options: options,
							help: __( 'Choose the page that contains your Saved Favorites block.', TD ),
							onChange: function ( value ) {
								props.setAttributes( { pageId: parseInt( value, 10 ) || 0 } );
							},
						} )
					)
				),
				heartIcon( 20, true ),
				__( 'Favorites counter (shows the live count on the front end)', TD )
			);
		},
		save: function () {
			return null;
		},
	} );

	/* ---------------- Saved Favorites ---------------- */

	blocks.registerBlockType( 'simple-wp-favorites/saved-list', {
		edit: function ( props ) {
			var attrs = props.attributes;
			var blockProps = useBlockProps();

			var postTypes = data.useSelect( function ( select ) {
				var types = select( 'core' ).getPostTypes( { per_page: -1 } );
				return types
					? types.filter( function ( t ) {
							return t.viewable && t.slug !== 'attachment';
					  } )
					: null;
			}, [] );

			var typeOptions = ( postTypes || [] ).map( function ( t ) {
				return { value: t.slug, label: t.name };
			} );
			if ( ! typeOptions.some( function ( o ) { return o.value === attrs.postType; } ) ) {
				typeOptions.unshift( { value: attrs.postType, label: attrs.postType } );
			}

			var cards = [];
			for ( var i = 0; i < Math.min( attrs.columns, 6 ); i++ ) {
				cards.push(
					el(
						'div',
						{ key: i, className: 'swpf-card' },
						el( 'div', { className: 'swpf-card-img swpf-card-img--empty' } ),
						el( 'span', { className: 'swpf-card-title' }, __( 'Saved item', TD ) )
					)
				);
			}

			return el(
				'div',
				blockProps,
				el(
					InspectorControls,
					{},
					el(
						PanelBody,
						{ title: __( 'List settings', TD ) },
						el( SelectControl, {
							label: __( 'Post type to list', TD ),
							value: attrs.postType,
							options: typeOptions,
							onChange: function ( value ) {
								props.setAttributes( { postType: value } );
							},
						} ),
						el( RangeControl, {
							label: __( 'Columns', TD ),
							value: attrs.columns,
							min: 1,
							max: 6,
							onChange: function ( value ) {
								props.setAttributes( { columns: value } );
							},
						} ),
						el( TextControl, {
							label: __( 'Empty message', TD ),
							value: attrs.emptyMessage,
							placeholder: __( 'No favorites saved yet.', TD ),
							onChange: function ( value ) {
								props.setAttributes( { emptyMessage: value } );
							},
						} )
					)
				),
				el(
					'div',
					{ className: 'swpf-saved', style: { '--swpf-columns': attrs.columns } },
					cards
				),
				el(
					'p',
					{ style: { fontSize: '12px', opacity: 0.7, marginTop: '8px' } },
					__( 'Preview only. Visitors see their own saved items on the front end.', TD )
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )(
	window.wp.blocks,
	window.wp.element,
	window.wp.blockEditor,
	window.wp.components,
	window.wp.data,
	window.wp.i18n
);
