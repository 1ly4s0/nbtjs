import { TagType } from './constants';
import { NBTCompound, NBTValue, ParsedNBT } from './types';

export class NBTReader {
  private buffer: Buffer;
  private offset: number;

  constructor(buffer: Buffer) {
    this.buffer = buffer;
    this.offset = 0;
  }

  public read(): ParsedNBT {
    const type = this.readByte();
    if (type !== TagType.Compound) {
      throw new Error(`Root tag must be a TAG_Compound, found ${type}`);
    }
    const name = this.readString();
    const value = this.readCompound();
    return { name, value };
  }

  private readTag(type: TagType): NBTValue {
    switch (type) {
      case TagType.End:
        return 0;
      case TagType.Byte:
        return this.readByte();
      case TagType.Short:
        return this.readShort();
      case TagType.Int:
        return this.readInt();
      case TagType.Long:
        return this.readLong();
      case TagType.Float:
        return this.readFloat();
      case TagType.Double:
        return this.readDouble();
      case TagType.ByteArray:
        return this.readByteArray();
      case TagType.String:
        return this.readString();
      case TagType.List:
        return this.readList();
      case TagType.Compound:
        return this.readCompound();
      case TagType.IntArray:
        return this.readIntArray();
      case TagType.LongArray:
        return this.readLongArray();
      default:
        throw new Error(`Unknown tag type: ${type}`);
    }
  }

  private readByte(): number {
    const value = this.buffer.readInt8(this.offset);
    this.offset += 1;
    return value;
  }

  private readShort(): number {
    const value = this.buffer.readInt16BE(this.offset);
    this.offset += 2;
    return value;
  }

  private readInt(): number {
    const value = this.buffer.readInt32BE(this.offset);
    this.offset += 4;
    return value;
  }

  private readLong(): bigint {
    const value = this.buffer.readBigInt64BE(this.offset);
    this.offset += 8;
    return value;
  }

  private readFloat(): number {
    const value = this.buffer.readFloatBE(this.offset);
    this.offset += 4;
    return value;
  }

  private readDouble(): number {
    const value = this.buffer.readDoubleBE(this.offset);
    this.offset += 8;
    return value;
  }

  private readByteArray(): Buffer {
    const length = this.readInt();
    const value = this.buffer.subarray(this.offset, this.offset + length);
    this.offset += length;
    return Buffer.from(value); // Copy to ensure safety
  }

  private readString(): string {
    const length = this.buffer.readUInt16BE(this.offset);
    this.offset += 2;
    const value = this.buffer.toString('utf8', this.offset, this.offset + length);
    this.offset += length;
    return value;
  }

  private readList(): NBTValue[] {
    const type = this.readByte();
    const length = this.readInt();
    const list: NBTValue[] = [];
    for (let i = 0; i < length; i++) {
      list.push(this.readTag(type));
    }
    return list;
  }

  private readCompound(): NBTCompound {
    const compound: NBTCompound = {};
    while (true) {
      const type = this.readByte();
      if (type === TagType.End) {
        break;
      }
      const name = this.readString();
      const value = this.readTag(type);
      compound[name] = value;
    }
    return compound;
  }

  private readIntArray(): Int32Array {
    const length = this.readInt();
    const array = new Int32Array(length);
    for (let i = 0; i < length; i++) {
      array[i] = this.readInt();
    }
    return array;
  }

  private readLongArray(): BigInt64Array {
    const length = this.readInt();
    const array = new BigInt64Array(length);
    for (let i = 0; i < length; i++) {
      array[i] = this.readLong();
    }
    return array;
  }
}

export function parse(buffer: Buffer): ParsedNBT {
  const reader = new NBTReader(buffer);
  return reader.read();
}
