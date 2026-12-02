/**
 * Simple WP Favorites: front-end behaviour.
 * Dependency-free. Saved post IDs live in the visitor's localStorage.
 */
( function () {
	'use strict';

	var KEY = 'swpf_favorites';
	var cfg = window.swpfData || { endpoint: '', i18n: {} };
	var T = cfg.i18n || {};
	var memory = null; // Fallback when localStorage is blocked (private mode etc).

	var HEART =
		'<svg class="swpf-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
		'<path d="M12 21s-6.7-4.35-9.3-8.1C.8 10.1 1.4 6.6 4.4 5.1c2.2-1.1 4.6-.4 6 1.4l1.6 2 1.6-2c1.4-1.8 3.8-2.5 6-1.4 3 1.5 3.6 5 1.7 7.8C18.7 16.65 12 21 12 21z"/></svg>';

	function t( key, fallback ) {
		return T[ key ] || fallback;
	}

	/* ---------- storage ---------- */

	function clean( arr ) {
		var seen = {};
		var out = [];
		( Array.isArray( arr ) ? arr : [] ).forEach( function ( v ) {
			var s = String( v );
			if ( /^\d+$/.test( s ) && ! seen[ s ] ) {
				seen[ s ] = true;
				out.push( s );
			}
		} );
		return out;
	}

	function getLiked() {
		if ( memory ) {
			return memory.slice();
		}
		try {
			var raw = window.localStorage.getItem( KEY );
			return clean( raw ? JSON.parse( raw ) : [] );
		} catch ( e ) {
			return [];
		}
	}

	function setLiked( arr ) {
		arr = clean( arr );
		try {
			window.localStorage.setItem( KEY, JSON.stringify( arr ) );
			memory = null;
		} catch ( e ) {
			memory = arr;
		}
		document.dispatchEvent( new CustomEvent( 'swpf:updated', { detail: arr } ) );
	}

	function toggle( id ) {
		id = String( id );
		var liked = getLiked();
		var idx = liked.indexOf( id );
		if ( idx > -1 ) {
			liked.splice( idx, 1 );
		} else {
			liked.push( id );
		}
		setLiked( liked );
		return idx === -1;
	}

	/* ---------- hearts ---------- */

	function paint( btn, isLiked ) {
		btn.classList.toggle( 'is-liked', isLiked );
		btn.setAttribute( 'aria-pressed', isLiked ? 'true' : 'false' );
		var label = isLiked ? btn.dataset.labelRemove : btn.dataset.labelSave;
		if ( label ) {
			btn.setAttribute( 'aria-label', label );
		}
	}

	function paintAll( root ) {
		var liked = getLiked();
		( root || document ).querySelectorAll( '.swpf-btn' ).forEach( function ( btn ) {
			paint( btn, liked.indexOf( String( btn.dataset.postId ) ) > -1 );
		} );
	}

	function paintId( id, isLiked ) {
		document.querySelectorAll( '.swpf-btn[data-post-id="' + id + '"]' ).forEach( function ( btn ) {
			paint( btn, isLiked );
		} );
	}

	/* ---------- counters ---------- */

	function updateCounters() {
		var count = getLiked().length;
		document.querySelectorAll( '.swpf-counter-count' ).forEach( function ( el ) {
			el.textContent = count;
		} );
		document.querySelectorAll( '.swpf-counter' ).forEach( function ( el ) {
			el.classList.toggle( 'has-items', count > 0 );
		} );
	}

	/* ---------- saved list ---------- */

	function setMessage( container, text, cls ) {
		container.textContent = '';
		var p = document.createElement( 'p' );
		p.className = cls;
		p.textContent = text;
		container.appendChild( p );
	}

	function buildCard( item ) {
		var card = document.createElement( 'div' );
		card.className = 'swpf-card';

		var link = document.createElement( 'a' );
		link.className = 'swpf-card-link';
		link.href = item.link;

		if ( item.image ) {
			var img = document.createElement( 'img' );
			img.className = 'swpf-card-img';
			img.src = item.image;
			img.alt = '';
			img.loading = 'lazy';
			link.appendChild( img );
		} else {
			var ph = document.createElement( 'span' );
			ph.className = 'swpf-card-img swpf-card-img--empty';
			link.appendChild( ph );
		}

		var title = document.createElement( 'span' );
		title.className = 'swpf-card-title';
		title.textContent = item.title;
		link.appendChild( title );
		card.appendChild( link );

		var btn = document.createElement( 'button' );
		btn.type = 'button';
		btn.className = 'swpf-btn is-liked';
		btn.dataset.postId = item.id;
		btn.dataset.labelSave = t( 'save', 'Save “%s” to favorites' ).replace( '%s', item.title );
		btn.dataset.labelRemove = t( 'remove', 'Remove “%s” from favorites' ).replace( '%s', item.title );
		btn.innerHTML = HEART; // Static, trusted markup.
		paint( btn, true );
		card.appendChild( btn );

		return card;
	}

	function renderList( container ) {
		container.dataset.swpfInit = '1';

		var ids = getLiked();
		var emptyText = container.dataset.empty || t( 'empty', 'No favorites saved yet.' );

		if ( ! ids.length ) {
			setMessage( container, emptyText, 'swpf-empty' );
			return;
		}
		if ( ! cfg.endpoint ) {
			return;
		}

		// Newest first, capped at the 100 most recent.
		ids = ids.slice( -100 ).reverse();

		var token = ( container._swpfToken || 0 ) + 1;
		container._swpfToken = token;

		var url =
			cfg.endpoint +
			( cfg.endpoint.indexOf( '?' ) > -1 ? '&' : '?' ) +
			'post_type=' + encodeURIComponent( container.dataset.postType || 'post' ) +
			'&ids=' + ids.join( ',' );

		fetch( url, { credentials: 'same-origin' } )
			.then( function ( r ) {
				if ( ! r.ok ) {
					throw new Error( 'bad response' );
				}
				return r.json();
			} )
			.then( function ( items ) {
				if ( token !== container._swpfToken ) {
					return; // A newer render superseded this one.
				}
				if ( ! Array.isArray( items ) || ! items.length ) {
					setMessage( container, emptyText, 'swpf-empty' );
					return;
				}
				container.textContent = '';
				items.forEach( function ( item ) {
					container.appendChild( buildCard( item ) );
				} );
			} )
			.catch( function () {
				if ( token === container._swpfToken ) {
					setMessage( container, t( 'error', 'Could not load your favorites right now.' ), 'swpf-empty' );
				}
			} );
	}

	function removeCard( card ) {
		card.style.opacity = '0';
		setTimeout( function () {
			var container = card.closest( '.swpf-saved' );
			card.remove();
			if ( container && ! container.querySelector( '.swpf-card' ) ) {
				setMessage( container, container.dataset.empty || t( 'empty', 'No favorites saved yet.' ), 'swpf-empty' );
			}
		}, 150 );
	}

	/* ---------- events ---------- */

	// One delegated listener, in the capture phase so theme card-click handlers
	// don't hijack the click. Works for buttons added later (pagination, AJAX).
	document.addEventListener(
		'click',
		function ( e ) {
			var btn = e.target.closest ? e.target.closest( '.swpf-btn' ) : null;
			if ( ! btn ) {
				return;
			}
			e.preventDefault();
			e.stopPropagation();

			var id = String( btn.dataset.postId );
			if ( ! /^\d+$/.test( id ) ) {
				return;
			}

			var nowLiked = toggle( id );
			paintId( id, nowLiked );
			updateCounters();

			if ( ! nowLiked ) {
				var card = btn.closest( '.swpf-saved .swpf-card' );
				if ( card ) {
					removeCard( card );
				}
			}
		},
		true
	);

	function boot( skipTransitions ) {
		var root = document.documentElement;
		if ( skipTransitions ) {
			root.classList.add( 'swpf-no-transition' );
		}

		paintAll();
		updateCounters();
		document.querySelectorAll( '.swpf-saved' ).forEach( renderList );

		if ( skipTransitions ) {
			requestAnimationFrame( function () {
				requestAnimationFrame( function () {
					root.classList.remove( 'swpf-no-transition' );
				} );
			} );
		}
	}

	// Content swapped in after load (Query Loop pagination, infinite scroll...).
	var pending = false;
	function onDomChange( mutations ) {
		var relevant = mutations.some( function ( m ) {
			return Array.prototype.some.call( m.addedNodes, function ( n ) {
				return (
					n.nodeType === 1 &&
					( n.matches( '.swpf-btn, .swpf-counter, .swpf-saved' ) ||
						n.querySelector( '.swpf-btn, .swpf-counter, .swpf-saved' ) )
				);
			} );
		} );
		if ( ! relevant || pending ) {
			return;
		}
		pending = true;
		requestAnimationFrame( function () {
			pending = false;
			paintAll();
			updateCounters();
			document.querySelectorAll( '.swpf-saved:not([data-swpf-init])' ).forEach( renderList );
		} );
	}

	function start() {
		boot( false );
		if ( window.MutationObserver ) {
			new MutationObserver( onDomChange ).observe( document.body, { childList: true, subtree: true } );
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}

	// Back/forward cache restores a stale DOM snapshot: re-sync against storage.
	window.addEventListener( 'pageshow', function ( e ) {
		if ( e.persisted ) {
			boot( true );
		}
	} );

	// Another tab changed the favorites.
	window.addEventListener( 'storage', function ( e ) {
		if ( e.key === KEY || e.key === null ) {
			boot( true );
		}
	} );

	// Small public API for themes and developers.
	window.swpfFavorites = {
		getAll: getLiked,
		has: function ( id ) {
			return getLiked().indexOf( String( id ) ) > -1;
		},
		toggle: function ( id ) {
			var now = toggle( id );
			paintId( String( id ), now );
			updateCounters();
			return now;
		},
		refresh: function () {
			boot( false );
		},
	};
} )();
