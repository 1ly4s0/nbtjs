import { TagType } from './constants';

export class Tag {
  constructor(public type: TagType, public value: NBTValue) {}
}

export type NBTValue =
  | number
  | bigint
  | string
  | boolean
  | Buffer
  | Int32Array
  | BigInt64Array
  | NBTValue[]
  | NBTCompound
  | Tag;

export interface NBTCompound {
  [key: string]: NBTValue;
}

export interface ParsedNBT {
  name: string;
  value: NBTCompound;
}


