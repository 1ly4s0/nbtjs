import { TagType } from './constants';
import { NBTCompound, NBTValue, ParsedNBT, Tag } from './types';

export class NBTWriter {
  private buffer: Buffer;
  private offset: number;

  constructor() {
    this.buffer = Buffer.alloc(1024);
    this.offset = 0;
  }

  private ensureCapacity(size: number) {
    if (this.offset + size > this.buffer.length) {
      const newLength = Math.max(this.buffer.length * 2, this.offset + size);
      const newBuffer = Buffer.alloc(newLength);
      this.buffer.copy(newBuffer);
      this.buffer = newBuffer;
    }
  }

  public write(nbt: ParsedNBT): Buffer {
    this.writeByte(TagType.Compound);
    this.writeString(nbt.name || '');
    this.writeCompound(nbt.value);
    return this.buffer.subarray(0, this.offset);
  }

  private writeTag(value: NBTValue, type?: TagType): void {
    if (value instanceof Tag) {
      if (type === undefined) {
        type = value.type;
      }
      value = value.value;
    }

    const inferredType = type ?? this.inferType(value);
    
    switch (inferredType) {
      case TagType.Byte:
        this.writeByte(typeof value === 'boolean' ? (value ? 1 : 0) : Number(value));
        break;
      case TagType.Short:
        this.writeShort(Number(value));
        break;
      case TagType.Int:
        this.writeInt(Number(value));
        break;
      case TagType.Long:
        this.writeLong(BigInt(value as any));
        break;
      case TagType.Float:
        this.writeFloat(Number(value));
        break;
      case TagType.Double:
        this.writeDouble(Number(value));
        break;
      case TagType.ByteArray:
        this.writeByteArray(value as Buffer);
        break;
      case TagType.String:
        this.writeString(String(value));
        break;
      case TagType.List:
        this.writeList(value as NBTValue[]);
        break;
      case TagType.Compound:
        this.writeCompound(value as NBTCompound);
        break;
      case TagType.IntArray:
        this.writeIntArray(value as Int32Array);
        break;
      case TagType.LongArray:
        this.writeLongArray(value as BigInt64Array);
        break;
      default:
        throw new Error(`Unsupported tag type: ${inferredType}`);
    }
  }

  private inferType(value: NBTValue): TagType {
    if (value instanceof Tag) {
      return value.type;
    }
    if (typeof value === 'boolean') {
      return TagType.Byte;
    }
    if (typeof value === 'number') {
      return Number.isInteger(value) ? TagType.Int : TagType.Double;
    }
    if (typeof value === 'bigint') {
      return TagType.Long;
    }
    if (typeof value === 'string') {
      return TagType.String;
    }
    if (Buffer.isBuffer(value)) {
      return TagType.ByteArray;
    }
    if (value instanceof Int32Array) {
      return TagType.IntArray;
    }
    if (value instanceof BigInt64Array) {
      return TagType.LongArray;
    }
    if (Array.isArray(value)) {
      return TagType.List;
    }
    if (typeof value === 'object' && value !== null) {
      return TagType.Compound;
    }
    throw new Error(`Cannot infer type for value: ${value}`);
  }


  private writeByte(value: number) {
    this.ensureCapacity(1);
    this.buffer.writeInt8(value, this.offset);
    this.offset += 1;
  }

  private writeShort(value: number) {
    this.ensureCapacity(2);
    this.buffer.writeInt16BE(value, this.offset);
    this.offset += 2;
  }

  private writeInt(value: number) {
    this.ensureCapacity(4);
    this.buffer.writeInt32BE(value, this.offset);
    this.offset += 4;
  }

  private writeLong(value: bigint) {
    this.ensureCapacity(8);
    this.buffer.writeBigInt64BE(value, this.offset);
    this.offset += 8;
  }

  private writeFloat(value: number) {
    this.ensureCapacity(4);
    this.buffer.writeFloatBE(value, this.offset);
    this.offset += 4;
  }

  private writeDouble(value: number) {
    this.ensureCapacity(8);
    this.buffer.writeDoubleBE(value, this.offset);
    this.offset += 8;
  }

  private writeByteArray(value: Buffer) {
    this.writeInt(value.length);
    this.ensureCapacity(value.length);
    value.copy(this.buffer, this.offset);
    this.offset += value.length;
  }

  private writeString(value: string) {
    const length = Buffer.byteLength(value, 'utf8');
    this.writeShort(length);
    this.ensureCapacity(length);
    this.buffer.write(value, this.offset, 'utf8');
    this.offset += length;
  }

  private writeList(list: NBTValue[]) {
    if (list.length === 0) {
      this.writeByte(TagType.End); // Empty list type
      this.writeInt(0);
      return;
    }
    const type = this.inferType(list[0]);
    this.writeByte(type);
    this.writeInt(list.length);
    for (const item of list) {
      this.writeTag(item, type);
    }
  }

  private writeCompound(compound: NBTCompound) {
    for (const [name, value] of Object.entries(compound)) {
      const type = this.inferType(value);
      this.writeByte(type);
      this.writeString(name);
      this.writeTag(value, type);
    }
    this.writeByte(TagType.End);
  }

  private writeIntArray(array: Int32Array) {
    this.writeInt(array.length);
    for (const val of array) {
      this.writeInt(val);
    }
  }

  private writeLongArray(array: BigInt64Array) {
    this.writeInt(array.length);
    for (const val of array) {
      this.writeLong(val);
    }
  }
}

export function write(nbt: ParsedNBT): Buffer {
  const writer = new NBTWriter();
  return writer.write(nbt);
}
