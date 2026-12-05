const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function parseSprites(code) {
    const element = { style: {}, addEventListener() {} };
    const context = vm.createContext({
        document: { getElementById() { return element; } },
        fetch: async () => ({ ok: true, text: async () => '<svg/>' }),
        DOMParser: class {
            parseFromString() {
                return { documentElement: { getAttribute() { return 'Total visits: 1 / 1'; } } };
            }
        },
        console
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'web', 'app.js'), 'utf8'), context);
    vm.runInContext('renderSprites = validateAll = updateTabCounts = () => {};', context);
    context.code = code;
    return JSON.parse(vm.runInContext(
        'parseCode(code, null, false); JSON.stringify(sprites.map(({name, width, height, sizeExplicit}) => ({name, width, height, sizeExplicit})))',
        context
    ));
}

test('image2cpp dimensions after the array are matched by name', () => {
    const sprites = parseSprites(`
        const uint16_t logo[] PROGMEM = { 1, 2, 3, 4, 5, 6 };
        const int logo_width = 3;
        const int logo_height = 2;
        const uint16_t other[] = { 1, 2, 3, 4 };
        const int unrelated_width = 4;
        const int unrelated_height = 1;
        const uint16_t incomplete[] = { 1, 2, 3, 4 };
        const int incomplete_width = 4;
        // const int incomplete_height = 1;
    `);
    assert.deepEqual(sprites, [
        { name: 'logo', width: 3, height: 2, sizeExplicit: true },
        { name: 'other', width: 2, height: 2, sizeExplicit: false },
        { name: 'incomplete', width: 2, height: 2, sizeExplicit: false }
    ]);
});

test('existing size arrays and macros take precedence over integer dimensions', () => {
    const sprites = parseSprites(`
        const uint16_t first[] = { 1, 2, 3, 4, 5, 6 };
        const byte first_size[2] = {3, 2};
        #define first_width 2
        #define first_height 3
        const int first_width = 6;
        const int first_height = 1;
        const uint16_t second[] = { 1, 2, 3, 4, 5, 6 };
        #define second_width 2
        #define second_height 3
        const int second_width = 6;
        const int second_height = 1;
    `);
    assert.deepEqual(sprites, [
        { name: 'first', width: 3, height: 2, sizeExplicit: true },
        { name: 'second', width: 2, height: 3, sizeExplicit: true }
    ]);
});
