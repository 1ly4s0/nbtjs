const { writeSync, parseSync, tag, TagType } = require('../dist/index.js');
const assert = require('assert');

console.log('Running tests...');

const originalData = {
    name: 'TestRoot',
    value: {
        byteTest: 127,
        explicitByte: tag(TagType.Byte, 100),
        explicitShort: tag(TagType.Short, 30000),
        explicitFloat: tag(TagType.Float, 1.5),
        shortTest: 32000,
        intTest: 2147483647,
        longTest: 9223372036854775807n,
        floatTest: 3.1415927410125732, // Float precision
        doubleTest: 3.141592653589793,
        stringTest: 'Hello NBT',
        listTest: [1, 2, 3, 4, 5],
        compoundTest: {
            nested: 'value'
        },
        byteArrayTest: Buffer.from([1, 2, 3, 4]),
        intArrayTest: new Int32Array([10, 20, 30]),
        longArrayTest: new BigInt64Array([100n, 200n, 300n])
    }
};

// Test Uncompressed
console.log('Testing Uncompressed Write/Read...');
const buffer = writeSync(originalData, false);
const parsed = parseSync(buffer);

// Basic assertions
assert.strictEqual(parsed.name, originalData.name);
assert.strictEqual(parsed.value.byteTest, originalData.value.byteTest); // Note: Heuristic might make this Int
assert.strictEqual(parsed.value.stringTest, originalData.value.stringTest);
assert.strictEqual(parsed.value.longTest, originalData.value.longTest);
assert.deepStrictEqual(parsed.value.byteArrayTest, originalData.value.byteArrayTest);

// Test Compressed
console.log('Testing Compressed Write/Read...');
const compressedBuffer = writeSync(originalData, true);
const parsedCompressed = parseSync(compressedBuffer);

assert.strictEqual(parsedCompressed.name, originalData.name);
assert.strictEqual(parsedCompressed.value.stringTest, originalData.value.stringTest);

console.log('All tests passed!');
