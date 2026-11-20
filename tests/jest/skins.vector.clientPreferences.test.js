const clientPreferences = require( '../../resources/skins.vector.clientPreferences/clientPreferences.js' );

let cp;
describe( 'clientPreferences', () => {
	beforeEach( () => {
		document.body.innerHTML = '';
		cp = document.createElement( 'div' );
		cp.id = 'cp';
		document.body.appendChild( cp );
		mw.requestIdleCallback = ( callback ) => callback();
		mw.user.clientPrefs = {
			get: jest.fn( () => '1' )
		};
		const portlet = document.createElement( 'div' );
		portlet.innerHTML = `
			<div class="vector-menu-heading">Width</div>
			<div class="vector-menu-content">
				<ul class="vector-menu-content-list"></ul>
			</div>
		`;
		mw.util.addPortlet = jest.fn( () => portlet );
		mw.util.addPortletLink = jest.fn( () => {
			const li = document.createElement( 'li' );
			const a = document.createElement( 'a' );
			li.appendChild( a );
			portlet.appendChild( li );
			return li;
		} );
		mw.message = jest.fn( ( key ) => ( {
			text: () => `msg:${ key }`,
			parse: () => `msg:${ key }`,
			exists: () => true
		} ) );
	} );

	test( 'render empty', () => clientPreferences.render( '#cp', {} ).then( () => {
		expect( cp.innerHTML ).toMatchSnapshot();
	} ) );

	test( 'render font size', () => {
		document.documentElement.setAttribute( 'class', 'vector-feature-custom-font-size-clientpref-2' );
		return clientPreferences.render( '#cp', {
			'vector-feature-custom-font-size': {
				options: [ '0', '1', '2' ],
				preferenceKey: 'vector-font-size'
			}
		} ).then( () => {
			expect( cp.innerHTML ).toMatchSnapshot();
		} );
	} );

	describe( 'font size help link', () => {
		const fontSizeConfig = {
			'vector-feature-custom-font-size': {
				options: [ '0', '1', '2' ],
				linkLabelMessage: 'vector-feature-custom-font-size-link-label',
				linkLabelUrl: 'vector-feature-custom-font-size-link-url',
				linkInExclusionNotice: true,
				preferenceKey: 'vector-font-size'
			}
		};
		const urlKey = 'vector-feature-custom-font-size-link-url';
		const originalMsg = mw.msg;
		const mockUrl = ( url ) => {
			mw.msg = jest.fn( ( key ) => key === urlKey ? url : `msg:${ key }` );
			mw.message = jest.fn( ( key ) => ( {
				text: () => key === urlKey ? url : `msg:${ key }`,
				plain: () => key === urlKey ? url : `msg:${ key }`,
				parse: () => `msg:${ key }`,
				exists: () => true
			} ) );
		};
		afterEach( () => {
			mw.msg = originalMsg;
		} );

		test( 'is shown at the end of the exclusion notice when the wiki sets a URL', () => {
			document.documentElement.setAttribute( 'class',
				'vector-feature-custom-font-size-clientpref-0 vector-feature-custom-font-size-clientpref--excluded' );
			mockUrl( 'https://example.org/wiki/Help:Text_size' );
			return clientPreferences.render( '#cp', fontSizeConfig ).then( () => {
				const link = cp.querySelector( 'li .skin-client-pref-exclusion-notice a' );
				expect( link ).not.toBeNull();
				expect( link.getAttribute( 'href' ) ).toBe( 'https://example.org/wiki/Help:Text_size' );
				expect( link.textContent ).toBe( 'msg:vector-feature-custom-font-size-link-label' );
				expect( cp.querySelectorAll( 'a' ) ).toHaveLength( 1 );
			} );
		} );

		test( 'is not shown on pages where the text size can be changed', () => {
			document.documentElement.setAttribute( 'class', 'vector-feature-custom-font-size-clientpref-1' );
			mockUrl( 'https://example.org/wiki/Help:Text_size' );
			return clientPreferences.render( '#cp', fontSizeConfig ).then( () => {
				expect( cp.querySelector( '#vector-feature-custom-font-size-beta-notice' ) ).toBeNull();
				expect( cp.querySelectorAll( 'a' ) ).toHaveLength( 0 );
			} );
		} );

		test( 'is not shown while the URL message is disabled', () => {
			document.documentElement.setAttribute( 'class',
				'vector-feature-custom-font-size-clientpref-0 vector-feature-custom-font-size-clientpref--excluded' );
			mockUrl( '-' );
			return clientPreferences.render( '#cp', fontSizeConfig ).then( () => {
				expect( cp.querySelector( 'li .skin-client-pref-exclusion-notice a' ) ).toBeNull();
				expect( cp.querySelector( 'li .skin-client-pref-exclusion-notice' ).textContent )
					.toBe( 'msg:vector-feature-custom-font-size-exclusion-notice' );
			} );
		} );
	} );

	test( 'doesnt render exclusion notice if the msg key doesnt exist', () => {
		mw.message = jest.fn( ( key ) => ( {
			text: () => `msg:${ key }`,
			parse: () => `msg:${ key }`,
			exists: () => key !== 'vector-feature-limited-width-exclusion-notice'
		} ) );
		document.documentElement.setAttribute( 'class', 'vector-feature-limited-width-clientpref-0' );
		return clientPreferences.render( '#cp', {
			'vector-feature-limited-width': {
				options: [ '1', '0' ],
				preferenceKey: 'vector-limited-width'
			}
		} ).then( () => {
			expect( cp.innerHTML ).toMatchSnapshot();
		} );
	} );

	test( 'render toggle', () => {
		document.documentElement.setAttribute( 'class', 'expandAll-clientpref-1' );
		return clientPreferences.render( '#cp', {
			expandAll: {
				options: [ '0', '1' ],
				preferenceKey: 'expandAll',
				type: 'switch'
			}
		} ).then( () => {
			expect( cp.innerHTML ).toMatchSnapshot();
		} );
	} );
} );
