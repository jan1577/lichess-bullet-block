const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const puzzle = fs.readFileSync(require.resolve('../src/puzzle.js'), 'utf8');
const variants = ['storm', 'racer', 'streak'];

for (const variant of variants) {
    test(`block only ${variant} links with or without a language prefix`, async () => {
        const paths = variants.flatMap(name => [`/${name}`, `/es/${name}`, `/ast/${name}`]);
        paths.push(`/api/${variant}`, `/${variant}/dashboard`, `https://example.org/${variant}`, null);
        const links = paths.map(href => ({
            href,
            getAttribute(name) { return this[name]; },
            parentElement: { role: 'group' },
            style: {}
        }));

        vm.runInNewContext(puzzle, {
            document: { getElementsByTagName: () => links },
            StorageService: { get: async ([key]) => ({ [key]: key === `block_puzzle_${variant}` }) }
        });
        await new Promise(resolve => setImmediate(resolve));

        const hidden = links.filter(link => link.style.display === 'none');
        assert.deepEqual(hidden.map(link => link.href), [
            `/${variant}`, `/es/${variant}`, `/ast/${variant}`
        ]);
    });
}
