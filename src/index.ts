import { parse as parseNBT } from './reader';
import { write as writeNBT } from './writer';
import { ParsedNBT, Tag, NBTValue } from './types';
import { TagType } from './constants';
import * as zlib from 'zlib';
import { promisify } from 'util';

const gunzip = promisify(zlib.gunzip);
const gzip = promisify(zlib.gzip);

export * from './types';
export * from './constants';
export { parseNBT, writeNBT };

/**
 * Creates a tagged NBT value to enforce a specific type.
 * @param type The NBT tag type.
 * @param value The value.
 * @returns A Tag wrapper.
 */
export function tag(type: TagType, value: NBTValue): Tag {
  return new Tag(type, value);
}

/**
 * Parses an NBT buffer. Automatically detects if the buffer is gzipped.
 * @param buffer The buffer to parse.
 * @returns The parsed NBT data.
 */
export async function parse(buffer: Buffer): Promise<ParsedNBT> {

  if (isGzipped(buffer)) {
    buffer = await gunzip(buffer);
  }
  return parseNBT(buffer);
}

/**
 * Parses an NBT buffer synchronously. Automatically detects if the buffer is gzipped.
 * @param buffer The buffer to parse.
 * @returns The parsed NBT data.
 */
export function parseSync(buffer: Buffer): ParsedNBT {
  if (isGzipped(buffer)) {
    buffer = zlib.gunzipSync(buffer);
  }
  return parseNBT(buffer);
}

/**
 * Serializes NBT data to a buffer.
 * @param nbt The NBT data to serialize.
 * @param compress Whether to gzip the output. Default is false.
 * @returns The serialized NBT buffer.
 */
export async function write(nbt: ParsedNBT, compress: boolean = false): Promise<Buffer> {
  let buffer = writeNBT(nbt);
  if (compress) {
    buffer = await gzip(buffer);
  }
  return buffer;
}

/**
 * Serializes NBT data to a buffer synchronously.
 * @param nbt The NBT data to serialize.
 * @param compress Whether to gzip the output. Default is false.
 * @returns The serialized NBT buffer.
 */
export function writeSync(nbt: ParsedNBT, compress: boolean = false): Buffer {
  let buffer = writeNBT(nbt);
  if (compress) {
    buffer = zlib.gzipSync(buffer);
  }
  return buffer;
}

function isGzipped(buffer: Buffer): boolean {
  return buffer.length > 2 && buffer[0] === 0x1f && buffer[1] === 0x8b;
}
