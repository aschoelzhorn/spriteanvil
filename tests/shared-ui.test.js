const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const web = path.join(__dirname, '..', 'web');

test('all pages have consistent navigation that preserves work', () => {
    for (const [file, current] of [
        ['index.html', 'Viewer'],
        ['editor.html', 'Editor'],
        ['composer.html', 'Composer']
    ]) {
        const html = fs.readFileSync(path.join(web, file), 'utf8');
        const nav = html.match(/<nav class="app-nav"[\s\S]*?<\/nav>/);
        assert.ok(nav, `${file} has application navigation`);
        const entries = [...nav[0].matchAll(/<(a|span)\b([^>]*)>(Viewer|Editor|Composer)<\/\1>/g)];
        assert.deepEqual(entries.map(entry => entry[3]), ['Viewer', 'Editor', 'Composer']);
        for (const [, tag, attributes, label] of entries) {
            if (label === current) {
                assert.equal(tag, 'span');
                assert.match(attributes, /aria-current="page"/);
            } else {
                assert.equal(tag, 'a');
                assert.match(attributes, /target="_blank"/);
                assert.match(attributes, /rel="noopener"/);
            }
        }
        assert.match(html, /href="shared\.css"/);
        assert.match(html, /src="share\.js"/);
    }
});

test('share menu closes on outside click and Escape restores focus', () => {
    const listeners = {};
    let focused = false;
    const inside = {};
    const content = { innerHTML: '' };
    const summary = { focus() { focused = true; } };
    const menu = {
        open: true,
        contains(target) { return target === inside; },
        querySelector(selector) { return selector === '.share-content' ? content : summary; },
        addEventListener(event, callback) { listeners[event] = callback; }
    };
    const document = {
        querySelector() { return menu; },
        addEventListener(event, callback) { listeners[event] = callback; }
    };
    vm.runInNewContext(fs.readFileSync(path.join(web, 'share.js'), 'utf8'), { document });
    assert.equal((content.innerHTML.match(/<a class="social-/g) || []).length, 6);
    const links = [...content.innerHTML.matchAll(/<a class="social-([^"]+)" href="([^"]+)"/g)];
    for (const [, platform, href] of links) {
        const url = new URL(href.replaceAll('&amp;', '&'));
        const parameter = platform === 'facebook' ? 'u' : platform === 'whatsapp' ? 'text' : 'url';
        const expected = platform === 'whatsapp'
            ? 'SpriteAnvil https://github.com/aschoelzhorn/spriteanvil'
            : 'https://github.com/aschoelzhorn/spriteanvil';
        assert.equal(url.searchParams.get(parameter), expected, platform);
    }

    listeners.click({ target: inside });
    assert.equal(menu.open, true);
    listeners.click({ target: {} });
    assert.equal(menu.open, false);

    menu.open = true;
    listeners.keydown({ key: 'Escape' });
    assert.equal(menu.open, false);
    assert.equal(focused, true);
});
