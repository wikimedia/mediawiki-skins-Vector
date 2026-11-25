'use strict';

/**
 * Jest transformer for `.mustache` files.
 *
 * In the browser, ResourceLoader makes `require( 'Foo.mustache' )` return the
 * template source as a string, and the code compiles it itself. This does the
 * same in Jest, so tests load templates the way production does.
 *
 * Replaces the unmaintained mustache-jest package, which does not support
 * Jest 28+ (T395186).
 */
module.exports = {
	process( sourceText ) {
		return { code: `module.exports = ${ JSON.stringify( sourceText ) };` };
	}
};
