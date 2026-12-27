var LakerTranslation = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // stub:connect-node-stub
  var connect_node_stub_exports = {};
  __export(connect_node_stub_exports, {
    createConnectTransport: () => createConnectTransport2
  });
  var createConnectTransport2;
  var init_connect_node_stub = __esm({
    "stub:connect-node-stub"() {
      createConnectTransport2 = () => {
        throw new Error("connect-node transport is unavailable in browser");
      };
    }
  });

  // node_modules/.pnpm/@alaikis+translation-sdk@1.7.1_@bufbuild+protobuf@1.10.1/node_modules/@alaikis/translation-sdk/translation-client.js
  var translation_client_exports = {};
  __export(translation_client_exports, {
    TranslationClient: () => TranslationClient,
    TranslationPool: () => TranslationPool,
    default: () => TranslationClient,
    extractTemplate: () => extractTemplate,
    mergeTemplate: () => mergeTemplate,
    version: () => version
  });

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/assert.js
  function assert(condition, msg) {
    if (!condition) {
      throw new Error(msg);
    }
  }
  var FLOAT32_MAX = 34028234663852886e22;
  var FLOAT32_MIN = -34028234663852886e22;
  var UINT32_MAX = 4294967295;
  var INT32_MAX = 2147483647;
  var INT32_MIN = -2147483648;
  function assertInt32(arg) {
    if (typeof arg !== "number")
      throw new Error("invalid int 32: " + typeof arg);
    if (!Number.isInteger(arg) || arg > INT32_MAX || arg < INT32_MIN)
      throw new Error("invalid int 32: " + arg);
  }
  function assertUInt32(arg) {
    if (typeof arg !== "number")
      throw new Error("invalid uint 32: " + typeof arg);
    if (!Number.isInteger(arg) || arg > UINT32_MAX || arg < 0)
      throw new Error("invalid uint 32: " + arg);
  }
  function assertFloat32(arg) {
    if (typeof arg !== "number")
      throw new Error("invalid float 32: " + typeof arg);
    if (!Number.isFinite(arg))
      return;
    if (arg > FLOAT32_MAX || arg < FLOAT32_MIN)
      throw new Error("invalid float 32: " + arg);
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/enum.js
  var enumTypeSymbol = Symbol("@bufbuild/protobuf/enum-type");
  function getEnumType(enumObject) {
    const t = enumObject[enumTypeSymbol];
    assert(t, "missing enum type on enum object");
    return t;
  }
  function setEnumType(enumObject, typeName, values, opt) {
    enumObject[enumTypeSymbol] = makeEnumType(typeName, values.map((v) => ({
      no: v.no,
      name: v.name,
      localName: enumObject[v.no]
    })), opt);
  }
  function makeEnumType(typeName, values, _opt) {
    const names = /* @__PURE__ */ Object.create(null);
    const numbers = /* @__PURE__ */ Object.create(null);
    const normalValues = [];
    for (const value of values) {
      const n = normalizeEnumValue(value);
      normalValues.push(n);
      names[value.name] = n;
      numbers[value.no] = n;
    }
    return {
      typeName,
      values: normalValues,
      // We do not surface options at this time
      // options: opt?.options ?? Object.create(null),
      findName(name) {
        return names[name];
      },
      findNumber(no) {
        return numbers[no];
      }
    };
  }
  function makeEnum(typeName, values, opt) {
    const enumObject = {};
    for (const value of values) {
      const n = normalizeEnumValue(value);
      enumObject[n.localName] = n.no;
      enumObject[n.no] = n.localName;
    }
    setEnumType(enumObject, typeName, values, opt);
    return enumObject;
  }
  function normalizeEnumValue(value) {
    if ("localName" in value) {
      return value;
    }
    return Object.assign(Object.assign({}, value), { localName: value.name });
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/message.js
  var Message = class {
    /**
     * Compare with a message of the same type.
     * Note that this function disregards extensions and unknown fields.
     */
    equals(other) {
      return this.getType().runtime.util.equals(this.getType(), this, other);
    }
    /**
     * Create a deep copy.
     */
    clone() {
      return this.getType().runtime.util.clone(this);
    }
    /**
     * Parse from binary data, merging fields.
     *
     * Repeated fields are appended. Map entries are added, overwriting
     * existing keys.
     *
     * If a message field is already present, it will be merged with the
     * new data.
     */
    fromBinary(bytes, options) {
      const type = this.getType(), format = type.runtime.bin, opt = format.makeReadOptions(options);
      format.readMessage(this, opt.readerFactory(bytes), bytes.byteLength, opt);
      return this;
    }
    /**
     * Parse a message from a JSON value.
     */
    fromJson(jsonValue, options) {
      const type = this.getType(), format = type.runtime.json, opt = format.makeReadOptions(options);
      format.readMessage(type, jsonValue, opt, this);
      return this;
    }
    /**
     * Parse a message from a JSON string.
     */
    fromJsonString(jsonString, options) {
      let json;
      try {
        json = JSON.parse(jsonString);
      } catch (e) {
        throw new Error(`cannot decode ${this.getType().typeName} from JSON: ${e instanceof Error ? e.message : String(e)}`);
      }
      return this.fromJson(json, options);
    }
    /**
     * Serialize the message to binary data.
     */
    toBinary(options) {
      const type = this.getType(), bin = type.runtime.bin, opt = bin.makeWriteOptions(options), writer = opt.writerFactory();
      bin.writeMessage(this, writer, opt);
      return writer.finish();
    }
    /**
     * Serialize the message to a JSON value, a JavaScript value that can be
     * passed to JSON.stringify().
     */
    toJson(options) {
      const type = this.getType(), json = type.runtime.json, opt = json.makeWriteOptions(options);
      return json.writeMessage(this, opt);
    }
    /**
     * Serialize the message to a JSON string.
     */
    toJsonString(options) {
      var _a;
      const value = this.toJson(options);
      return JSON.stringify(value, null, (_a = options === null || options === void 0 ? void 0 : options.prettySpaces) !== null && _a !== void 0 ? _a : 0);
    }
    /**
     * Override for serialization behavior. This will be invoked when calling
     * JSON.stringify on this message (i.e. JSON.stringify(msg)).
     *
     * Note that this will not serialize google.protobuf.Any with a packed
     * message because the protobuf JSON format specifies that it needs to be
     * unpacked, and this is only possible with a type registry to look up the
     * message type.  As a result, attempting to serialize a message with this
     * type will throw an Error.
     *
     * This method is protected because you should not need to invoke it
     * directly -- instead use JSON.stringify or toJsonString for
     * stringified JSON.  Alternatively, if actual JSON is desired, you should
     * use toJson.
     */
    toJSON() {
      return this.toJson({
        emitDefaultValues: true
      });
    }
    /**
     * Retrieve the MessageType of this message - a singleton that represents
     * the protobuf message declaration and provides metadata for reflection-
     * based operations.
     */
    getType() {
      return Object.getPrototypeOf(this).constructor;
    }
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/message-type.js
  function makeMessageType(runtime, typeName, fields, opt) {
    var _a;
    const localName = (_a = opt === null || opt === void 0 ? void 0 : opt.localName) !== null && _a !== void 0 ? _a : typeName.substring(typeName.lastIndexOf(".") + 1);
    const type = {
      [localName]: function(data) {
        runtime.util.initFields(this);
        runtime.util.initPartial(data, this);
      }
    }[localName];
    Object.setPrototypeOf(type.prototype, new Message());
    Object.assign(type, {
      runtime,
      typeName,
      fields: runtime.util.newFieldList(fields),
      fromBinary(bytes, options) {
        return new type().fromBinary(bytes, options);
      },
      fromJson(jsonValue, options) {
        return new type().fromJson(jsonValue, options);
      },
      fromJsonString(jsonString, options) {
        return new type().fromJsonString(jsonString, options);
      },
      equals(a, b) {
        return runtime.util.equals(type, a, b);
      }
    });
    return type;
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/google/varint.js
  function varint64read() {
    let lowBits = 0;
    let highBits = 0;
    for (let shift = 0; shift < 28; shift += 7) {
      let b = this.buf[this.pos++];
      lowBits |= (b & 127) << shift;
      if ((b & 128) == 0) {
        this.assertBounds();
        return [lowBits, highBits];
      }
    }
    let middleByte = this.buf[this.pos++];
    lowBits |= (middleByte & 15) << 28;
    highBits = (middleByte & 112) >> 4;
    if ((middleByte & 128) == 0) {
      this.assertBounds();
      return [lowBits, highBits];
    }
    for (let shift = 3; shift <= 31; shift += 7) {
      let b = this.buf[this.pos++];
      highBits |= (b & 127) << shift;
      if ((b & 128) == 0) {
        this.assertBounds();
        return [lowBits, highBits];
      }
    }
    throw new Error("invalid varint");
  }
  function varint64write(lo, hi, bytes) {
    for (let i = 0; i < 28; i = i + 7) {
      const shift = lo >>> i;
      const hasNext = !(shift >>> 7 == 0 && hi == 0);
      const byte = (hasNext ? shift | 128 : shift) & 255;
      bytes.push(byte);
      if (!hasNext) {
        return;
      }
    }
    const splitBits = lo >>> 28 & 15 | (hi & 7) << 4;
    const hasMoreBits = !(hi >> 3 == 0);
    bytes.push((hasMoreBits ? splitBits | 128 : splitBits) & 255);
    if (!hasMoreBits) {
      return;
    }
    for (let i = 3; i < 31; i = i + 7) {
      const shift = hi >>> i;
      const hasNext = !(shift >>> 7 == 0);
      const byte = (hasNext ? shift | 128 : shift) & 255;
      bytes.push(byte);
      if (!hasNext) {
        return;
      }
    }
    bytes.push(hi >>> 31 & 1);
  }
  var TWO_PWR_32_DBL = 4294967296;
  function int64FromString(dec) {
    const minus = dec[0] === "-";
    if (minus) {
      dec = dec.slice(1);
    }
    const base = 1e6;
    let lowBits = 0;
    let highBits = 0;
    function add1e6digit(begin, end) {
      const digit1e6 = Number(dec.slice(begin, end));
      highBits *= base;
      lowBits = lowBits * base + digit1e6;
      if (lowBits >= TWO_PWR_32_DBL) {
        highBits = highBits + (lowBits / TWO_PWR_32_DBL | 0);
        lowBits = lowBits % TWO_PWR_32_DBL;
      }
    }
    add1e6digit(-24, -18);
    add1e6digit(-18, -12);
    add1e6digit(-12, -6);
    add1e6digit(-6);
    return minus ? negate(lowBits, highBits) : newBits(lowBits, highBits);
  }
  function int64ToString(lo, hi) {
    let bits = newBits(lo, hi);
    const negative = bits.hi & 2147483648;
    if (negative) {
      bits = negate(bits.lo, bits.hi);
    }
    const result = uInt64ToString(bits.lo, bits.hi);
    return negative ? "-" + result : result;
  }
  function uInt64ToString(lo, hi) {
    ({ lo, hi } = toUnsigned(lo, hi));
    if (hi <= 2097151) {
      return String(TWO_PWR_32_DBL * hi + lo);
    }
    const low = lo & 16777215;
    const mid = (lo >>> 24 | hi << 8) & 16777215;
    const high = hi >> 16 & 65535;
    let digitA = low + mid * 6777216 + high * 6710656;
    let digitB = mid + high * 8147497;
    let digitC = high * 2;
    const base = 1e7;
    if (digitA >= base) {
      digitB += Math.floor(digitA / base);
      digitA %= base;
    }
    if (digitB >= base) {
      digitC += Math.floor(digitB / base);
      digitB %= base;
    }
    return digitC.toString() + decimalFrom1e7WithLeadingZeros(digitB) + decimalFrom1e7WithLeadingZeros(digitA);
  }
  function toUnsigned(lo, hi) {
    return { lo: lo >>> 0, hi: hi >>> 0 };
  }
  function newBits(lo, hi) {
    return { lo: lo | 0, hi: hi | 0 };
  }
  function negate(lowBits, highBits) {
    highBits = ~highBits;
    if (lowBits) {
      lowBits = ~lowBits + 1;
    } else {
      highBits += 1;
    }
    return newBits(lowBits, highBits);
  }
  var decimalFrom1e7WithLeadingZeros = (digit1e7) => {
    const partial = String(digit1e7);
    return "0000000".slice(partial.length) + partial;
  };
  function varint32write(value, bytes) {
    if (value >= 0) {
      while (value > 127) {
        bytes.push(value & 127 | 128);
        value = value >>> 7;
      }
      bytes.push(value);
    } else {
      for (let i = 0; i < 9; i++) {
        bytes.push(value & 127 | 128);
        value = value >> 7;
      }
      bytes.push(1);
    }
  }
  function varint32read() {
    let b = this.buf[this.pos++];
    let result = b & 127;
    if ((b & 128) == 0) {
      this.assertBounds();
      return result;
    }
    b = this.buf[this.pos++];
    result |= (b & 127) << 7;
    if ((b & 128) == 0) {
      this.assertBounds();
      return result;
    }
    b = this.buf[this.pos++];
    result |= (b & 127) << 14;
    if ((b & 128) == 0) {
      this.assertBounds();
      return result;
    }
    b = this.buf[this.pos++];
    result |= (b & 127) << 21;
    if ((b & 128) == 0) {
      this.assertBounds();
      return result;
    }
    b = this.buf[this.pos++];
    result |= (b & 15) << 28;
    for (let readBytes = 5; (b & 128) !== 0 && readBytes < 10; readBytes++)
      b = this.buf[this.pos++];
    if ((b & 128) != 0)
      throw new Error("invalid varint");
    this.assertBounds();
    return result >>> 0;
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/proto-int64.js
  function makeInt64Support() {
    const dv = new DataView(new ArrayBuffer(8));
    const ok = typeof BigInt === "function" && typeof dv.getBigInt64 === "function" && typeof dv.getBigUint64 === "function" && typeof dv.setBigInt64 === "function" && typeof dv.setBigUint64 === "function" && (typeof process != "object" || typeof process.env != "object" || process.env.BUF_BIGINT_DISABLE !== "1");
    if (ok) {
      const MIN = BigInt("-9223372036854775808"), MAX = BigInt("9223372036854775807"), UMIN = BigInt("0"), UMAX = BigInt("18446744073709551615");
      return {
        zero: BigInt(0),
        supported: true,
        parse(value) {
          const bi = typeof value == "bigint" ? value : BigInt(value);
          if (bi > MAX || bi < MIN) {
            throw new Error(`int64 invalid: ${value}`);
          }
          return bi;
        },
        uParse(value) {
          const bi = typeof value == "bigint" ? value : BigInt(value);
          if (bi > UMAX || bi < UMIN) {
            throw new Error(`uint64 invalid: ${value}`);
          }
          return bi;
        },
        enc(value) {
          dv.setBigInt64(0, this.parse(value), true);
          return {
            lo: dv.getInt32(0, true),
            hi: dv.getInt32(4, true)
          };
        },
        uEnc(value) {
          dv.setBigInt64(0, this.uParse(value), true);
          return {
            lo: dv.getInt32(0, true),
            hi: dv.getInt32(4, true)
          };
        },
        dec(lo, hi) {
          dv.setInt32(0, lo, true);
          dv.setInt32(4, hi, true);
          return dv.getBigInt64(0, true);
        },
        uDec(lo, hi) {
          dv.setInt32(0, lo, true);
          dv.setInt32(4, hi, true);
          return dv.getBigUint64(0, true);
        }
      };
    }
    const assertInt64String = (value) => assert(/^-?[0-9]+$/.test(value), `int64 invalid: ${value}`);
    const assertUInt64String = (value) => assert(/^[0-9]+$/.test(value), `uint64 invalid: ${value}`);
    return {
      zero: "0",
      supported: false,
      parse(value) {
        if (typeof value != "string") {
          value = value.toString();
        }
        assertInt64String(value);
        return value;
      },
      uParse(value) {
        if (typeof value != "string") {
          value = value.toString();
        }
        assertUInt64String(value);
        return value;
      },
      enc(value) {
        if (typeof value != "string") {
          value = value.toString();
        }
        assertInt64String(value);
        return int64FromString(value);
      },
      uEnc(value) {
        if (typeof value != "string") {
          value = value.toString();
        }
        assertUInt64String(value);
        return int64FromString(value);
      },
      dec(lo, hi) {
        return int64ToString(lo, hi);
      },
      uDec(lo, hi) {
        return uInt64ToString(lo, hi);
      }
    };
  }
  var protoInt64 = makeInt64Support();

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/scalar.js
  var ScalarType;
  (function(ScalarType2) {
    ScalarType2[ScalarType2["DOUBLE"] = 1] = "DOUBLE";
    ScalarType2[ScalarType2["FLOAT"] = 2] = "FLOAT";
    ScalarType2[ScalarType2["INT64"] = 3] = "INT64";
    ScalarType2[ScalarType2["UINT64"] = 4] = "UINT64";
    ScalarType2[ScalarType2["INT32"] = 5] = "INT32";
    ScalarType2[ScalarType2["FIXED64"] = 6] = "FIXED64";
    ScalarType2[ScalarType2["FIXED32"] = 7] = "FIXED32";
    ScalarType2[ScalarType2["BOOL"] = 8] = "BOOL";
    ScalarType2[ScalarType2["STRING"] = 9] = "STRING";
    ScalarType2[ScalarType2["BYTES"] = 12] = "BYTES";
    ScalarType2[ScalarType2["UINT32"] = 13] = "UINT32";
    ScalarType2[ScalarType2["SFIXED32"] = 15] = "SFIXED32";
    ScalarType2[ScalarType2["SFIXED64"] = 16] = "SFIXED64";
    ScalarType2[ScalarType2["SINT32"] = 17] = "SINT32";
    ScalarType2[ScalarType2["SINT64"] = 18] = "SINT64";
  })(ScalarType || (ScalarType = {}));
  var LongType;
  (function(LongType2) {
    LongType2[LongType2["BIGINT"] = 0] = "BIGINT";
    LongType2[LongType2["STRING"] = 1] = "STRING";
  })(LongType || (LongType = {}));

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/scalars.js
  function scalarEquals(type, a, b) {
    if (a === b) {
      return true;
    }
    if (type == ScalarType.BYTES) {
      if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) {
        return false;
      }
      if (a.length !== b.length) {
        return false;
      }
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
          return false;
        }
      }
      return true;
    }
    switch (type) {
      case ScalarType.UINT64:
      case ScalarType.FIXED64:
      case ScalarType.INT64:
      case ScalarType.SFIXED64:
      case ScalarType.SINT64:
        return a == b;
    }
    return false;
  }
  function scalarZeroValue(type, longType) {
    switch (type) {
      case ScalarType.BOOL:
        return false;
      case ScalarType.UINT64:
      case ScalarType.FIXED64:
      case ScalarType.INT64:
      case ScalarType.SFIXED64:
      case ScalarType.SINT64:
        return longType == 0 ? protoInt64.zero : "0";
      case ScalarType.DOUBLE:
      case ScalarType.FLOAT:
        return 0;
      case ScalarType.BYTES:
        return new Uint8Array(0);
      case ScalarType.STRING:
        return "";
      default:
        return 0;
    }
  }
  function isScalarZeroValue(type, value) {
    switch (type) {
      case ScalarType.BOOL:
        return value === false;
      case ScalarType.STRING:
        return value === "";
      case ScalarType.BYTES:
        return value instanceof Uint8Array && !value.byteLength;
      default:
        return value == 0;
    }
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/binary-encoding.js
  var WireType;
  (function(WireType2) {
    WireType2[WireType2["Varint"] = 0] = "Varint";
    WireType2[WireType2["Bit64"] = 1] = "Bit64";
    WireType2[WireType2["LengthDelimited"] = 2] = "LengthDelimited";
    WireType2[WireType2["StartGroup"] = 3] = "StartGroup";
    WireType2[WireType2["EndGroup"] = 4] = "EndGroup";
    WireType2[WireType2["Bit32"] = 5] = "Bit32";
  })(WireType || (WireType = {}));
  var BinaryWriter = class {
    constructor(textEncoder) {
      this.stack = [];
      this.textEncoder = textEncoder !== null && textEncoder !== void 0 ? textEncoder : new TextEncoder();
      this.chunks = [];
      this.buf = [];
    }
    /**
     * Return all bytes written and reset this writer.
     */
    finish() {
      this.chunks.push(new Uint8Array(this.buf));
      let len = 0;
      for (let i = 0; i < this.chunks.length; i++)
        len += this.chunks[i].length;
      let bytes = new Uint8Array(len);
      let offset = 0;
      for (let i = 0; i < this.chunks.length; i++) {
        bytes.set(this.chunks[i], offset);
        offset += this.chunks[i].length;
      }
      this.chunks = [];
      return bytes;
    }
    /**
     * Start a new fork for length-delimited data like a message
     * or a packed repeated field.
     *
     * Must be joined later with `join()`.
     */
    fork() {
      this.stack.push({ chunks: this.chunks, buf: this.buf });
      this.chunks = [];
      this.buf = [];
      return this;
    }
    /**
     * Join the last fork. Write its length and bytes, then
     * return to the previous state.
     */
    join() {
      let chunk = this.finish();
      let prev = this.stack.pop();
      if (!prev)
        throw new Error("invalid state, fork stack empty");
      this.chunks = prev.chunks;
      this.buf = prev.buf;
      this.uint32(chunk.byteLength);
      return this.raw(chunk);
    }
    /**
     * Writes a tag (field number and wire type).
     *
     * Equivalent to `uint32( (fieldNo << 3 | type) >>> 0 )`.
     *
     * Generated code should compute the tag ahead of time and call `uint32()`.
     */
    tag(fieldNo, type) {
      return this.uint32((fieldNo << 3 | type) >>> 0);
    }
    /**
     * Write a chunk of raw bytes.
     */
    raw(chunk) {
      if (this.buf.length) {
        this.chunks.push(new Uint8Array(this.buf));
        this.buf = [];
      }
      this.chunks.push(chunk);
      return this;
    }
    /**
     * Write a `uint32` value, an unsigned 32 bit varint.
     */
    uint32(value) {
      assertUInt32(value);
      while (value > 127) {
        this.buf.push(value & 127 | 128);
        value = value >>> 7;
      }
      this.buf.push(value);
      return this;
    }
    /**
     * Write a `int32` value, a signed 32 bit varint.
     */
    int32(value) {
      assertInt32(value);
      varint32write(value, this.buf);
      return this;
    }
    /**
     * Write a `bool` value, a variant.
     */
    bool(value) {
      this.buf.push(value ? 1 : 0);
      return this;
    }
    /**
     * Write a `bytes` value, length-delimited arbitrary data.
     */
    bytes(value) {
      this.uint32(value.byteLength);
      return this.raw(value);
    }
    /**
     * Write a `string` value, length-delimited data converted to UTF-8 text.
     */
    string(value) {
      let chunk = this.textEncoder.encode(value);
      this.uint32(chunk.byteLength);
      return this.raw(chunk);
    }
    /**
     * Write a `float` value, 32-bit floating point number.
     */
    float(value) {
      assertFloat32(value);
      let chunk = new Uint8Array(4);
      new DataView(chunk.buffer).setFloat32(0, value, true);
      return this.raw(chunk);
    }
    /**
     * Write a `double` value, a 64-bit floating point number.
     */
    double(value) {
      let chunk = new Uint8Array(8);
      new DataView(chunk.buffer).setFloat64(0, value, true);
      return this.raw(chunk);
    }
    /**
     * Write a `fixed32` value, an unsigned, fixed-length 32-bit integer.
     */
    fixed32(value) {
      assertUInt32(value);
      let chunk = new Uint8Array(4);
      new DataView(chunk.buffer).setUint32(0, value, true);
      return this.raw(chunk);
    }
    /**
     * Write a `sfixed32` value, a signed, fixed-length 32-bit integer.
     */
    sfixed32(value) {
      assertInt32(value);
      let chunk = new Uint8Array(4);
      new DataView(chunk.buffer).setInt32(0, value, true);
      return this.raw(chunk);
    }
    /**
     * Write a `sint32` value, a signed, zigzag-encoded 32-bit varint.
     */
    sint32(value) {
      assertInt32(value);
      value = (value << 1 ^ value >> 31) >>> 0;
      varint32write(value, this.buf);
      return this;
    }
    /**
     * Write a `fixed64` value, a signed, fixed-length 64-bit integer.
     */
    sfixed64(value) {
      let chunk = new Uint8Array(8), view = new DataView(chunk.buffer), tc = protoInt64.enc(value);
      view.setInt32(0, tc.lo, true);
      view.setInt32(4, tc.hi, true);
      return this.raw(chunk);
    }
    /**
     * Write a `fixed64` value, an unsigned, fixed-length 64 bit integer.
     */
    fixed64(value) {
      let chunk = new Uint8Array(8), view = new DataView(chunk.buffer), tc = protoInt64.uEnc(value);
      view.setInt32(0, tc.lo, true);
      view.setInt32(4, tc.hi, true);
      return this.raw(chunk);
    }
    /**
     * Write a `int64` value, a signed 64-bit varint.
     */
    int64(value) {
      let tc = protoInt64.enc(value);
      varint64write(tc.lo, tc.hi, this.buf);
      return this;
    }
    /**
     * Write a `sint64` value, a signed, zig-zag-encoded 64-bit varint.
     */
    sint64(value) {
      let tc = protoInt64.enc(value), sign = tc.hi >> 31, lo = tc.lo << 1 ^ sign, hi = (tc.hi << 1 | tc.lo >>> 31) ^ sign;
      varint64write(lo, hi, this.buf);
      return this;
    }
    /**
     * Write a `uint64` value, an unsigned 64-bit varint.
     */
    uint64(value) {
      let tc = protoInt64.uEnc(value);
      varint64write(tc.lo, tc.hi, this.buf);
      return this;
    }
  };
  var BinaryReader = class {
    constructor(buf, textDecoder) {
      this.varint64 = varint64read;
      this.uint32 = varint32read;
      this.buf = buf;
      this.len = buf.length;
      this.pos = 0;
      this.view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      this.textDecoder = textDecoder !== null && textDecoder !== void 0 ? textDecoder : new TextDecoder();
    }
    /**
     * Reads a tag - field number and wire type.
     */
    tag() {
      let tag = this.uint32(), fieldNo = tag >>> 3, wireType = tag & 7;
      if (fieldNo <= 0 || wireType < 0 || wireType > 5)
        throw new Error("illegal tag: field no " + fieldNo + " wire type " + wireType);
      return [fieldNo, wireType];
    }
    /**
     * Skip one element and return the skipped data.
     *
     * When skipping StartGroup, provide the tags field number to check for
     * matching field number in the EndGroup tag.
     */
    skip(wireType, fieldNo) {
      let start = this.pos;
      switch (wireType) {
        case WireType.Varint:
          while (this.buf[this.pos++] & 128) {
          }
          break;
        // eslint-disable-next-line
        // @ts-ignore TS7029: Fallthrough case in switch
        case WireType.Bit64:
          this.pos += 4;
        // eslint-disable-next-line
        // @ts-ignore TS7029: Fallthrough case in switch
        case WireType.Bit32:
          this.pos += 4;
          break;
        case WireType.LengthDelimited:
          let len = this.uint32();
          this.pos += len;
          break;
        case WireType.StartGroup:
          for (; ; ) {
            const [fn, wt] = this.tag();
            if (wt === WireType.EndGroup) {
              if (fieldNo !== void 0 && fn !== fieldNo) {
                throw new Error("invalid end group tag");
              }
              break;
            }
            this.skip(wt, fn);
          }
          break;
        default:
          throw new Error("cant skip wire type " + wireType);
      }
      this.assertBounds();
      return this.buf.subarray(start, this.pos);
    }
    /**
     * Throws error if position in byte array is out of range.
     */
    assertBounds() {
      if (this.pos > this.len)
        throw new RangeError("premature EOF");
    }
    /**
     * Read a `int32` field, a signed 32 bit varint.
     */
    int32() {
      return this.uint32() | 0;
    }
    /**
     * Read a `sint32` field, a signed, zigzag-encoded 32-bit varint.
     */
    sint32() {
      let zze = this.uint32();
      return zze >>> 1 ^ -(zze & 1);
    }
    /**
     * Read a `int64` field, a signed 64-bit varint.
     */
    int64() {
      return protoInt64.dec(...this.varint64());
    }
    /**
     * Read a `uint64` field, an unsigned 64-bit varint.
     */
    uint64() {
      return protoInt64.uDec(...this.varint64());
    }
    /**
     * Read a `sint64` field, a signed, zig-zag-encoded 64-bit varint.
     */
    sint64() {
      let [lo, hi] = this.varint64();
      let s = -(lo & 1);
      lo = (lo >>> 1 | (hi & 1) << 31) ^ s;
      hi = hi >>> 1 ^ s;
      return protoInt64.dec(lo, hi);
    }
    /**
     * Read a `bool` field, a variant.
     */
    bool() {
      let [lo, hi] = this.varint64();
      return lo !== 0 || hi !== 0;
    }
    /**
     * Read a `fixed32` field, an unsigned, fixed-length 32-bit integer.
     */
    fixed32() {
      return this.view.getUint32((this.pos += 4) - 4, true);
    }
    /**
     * Read a `sfixed32` field, a signed, fixed-length 32-bit integer.
     */
    sfixed32() {
      return this.view.getInt32((this.pos += 4) - 4, true);
    }
    /**
     * Read a `fixed64` field, an unsigned, fixed-length 64 bit integer.
     */
    fixed64() {
      return protoInt64.uDec(this.sfixed32(), this.sfixed32());
    }
    /**
     * Read a `fixed64` field, a signed, fixed-length 64-bit integer.
     */
    sfixed64() {
      return protoInt64.dec(this.sfixed32(), this.sfixed32());
    }
    /**
     * Read a `float` field, 32-bit floating point number.
     */
    float() {
      return this.view.getFloat32((this.pos += 4) - 4, true);
    }
    /**
     * Read a `double` field, a 64-bit floating point number.
     */
    double() {
      return this.view.getFloat64((this.pos += 8) - 8, true);
    }
    /**
     * Read a `bytes` field, length-delimited arbitrary data.
     */
    bytes() {
      let len = this.uint32(), start = this.pos;
      this.pos += len;
      this.assertBounds();
      return this.buf.subarray(start, start + len);
    }
    /**
     * Read a `string` field, length-delimited data converted to UTF-8 text.
     */
    string() {
      return this.textDecoder.decode(this.bytes());
    }
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/extensions.js
  function makeExtension(runtime, typeName, extendee, field) {
    let fi;
    return {
      typeName,
      extendee,
      get field() {
        if (!fi) {
          const i = typeof field == "function" ? field() : field;
          i.name = typeName.split(".").pop();
          i.jsonName = `[${typeName}]`;
          fi = runtime.util.newFieldList([i]).list()[0];
        }
        return fi;
      },
      runtime
    };
  }
  function createExtensionContainer(extension) {
    const localName = extension.field.localName;
    const container = /* @__PURE__ */ Object.create(null);
    container[localName] = initExtensionField(extension);
    return [container, () => container[localName]];
  }
  function initExtensionField(ext) {
    const field = ext.field;
    if (field.repeated) {
      return [];
    }
    if (field.default !== void 0) {
      return field.default;
    }
    switch (field.kind) {
      case "enum":
        return field.T.values[0].no;
      case "scalar":
        return scalarZeroValue(field.T, field.L);
      case "message":
        const T = field.T, value = new T();
        return T.fieldWrapper ? T.fieldWrapper.unwrapField(value) : value;
      case "map":
        throw "map fields are not allowed to be extensions";
    }
  }
  function filterUnknownFields(unknownFields, field) {
    if (!field.repeated && (field.kind == "enum" || field.kind == "scalar")) {
      for (let i = unknownFields.length - 1; i >= 0; --i) {
        if (unknownFields[i].no == field.no) {
          return [unknownFields[i]];
        }
      }
      return [];
    }
    return unknownFields.filter((uf) => uf.no === field.no);
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/proto-base64.js
  var encTable = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");
  var decTable = [];
  for (let i = 0; i < encTable.length; i++)
    decTable[encTable[i].charCodeAt(0)] = i;
  decTable["-".charCodeAt(0)] = encTable.indexOf("+");
  decTable["_".charCodeAt(0)] = encTable.indexOf("/");
  var protoBase64 = {
    /**
     * Decodes a base64 string to a byte array.
     *
     * - ignores white-space, including line breaks and tabs
     * - allows inner padding (can decode concatenated base64 strings)
     * - does not require padding
     * - understands base64url encoding:
     *   "-" instead of "+",
     *   "_" instead of "/",
     *   no padding
     */
    dec(base64Str) {
      let es = base64Str.length * 3 / 4;
      if (base64Str[base64Str.length - 2] == "=")
        es -= 2;
      else if (base64Str[base64Str.length - 1] == "=")
        es -= 1;
      let bytes = new Uint8Array(es), bytePos = 0, groupPos = 0, b, p = 0;
      for (let i = 0; i < base64Str.length; i++) {
        b = decTable[base64Str.charCodeAt(i)];
        if (b === void 0) {
          switch (base64Str[i]) {
            // @ts-ignore TS7029: Fallthrough case in switch
            case "=":
              groupPos = 0;
            // reset state when padding found
            // @ts-ignore TS7029: Fallthrough case in switch
            case "\n":
            case "\r":
            case "	":
            case " ":
              continue;
            // skip white-space, and padding
            default:
              throw Error("invalid base64 string.");
          }
        }
        switch (groupPos) {
          case 0:
            p = b;
            groupPos = 1;
            break;
          case 1:
            bytes[bytePos++] = p << 2 | (b & 48) >> 4;
            p = b;
            groupPos = 2;
            break;
          case 2:
            bytes[bytePos++] = (p & 15) << 4 | (b & 60) >> 2;
            p = b;
            groupPos = 3;
            break;
          case 3:
            bytes[bytePos++] = (p & 3) << 6 | b;
            groupPos = 0;
            break;
        }
      }
      if (groupPos == 1)
        throw Error("invalid base64 string.");
      return bytes.subarray(0, bytePos);
    },
    /**
     * Encode a byte array to a base64 string.
     */
    enc(bytes) {
      let base64 = "", groupPos = 0, b, p = 0;
      for (let i = 0; i < bytes.length; i++) {
        b = bytes[i];
        switch (groupPos) {
          case 0:
            base64 += encTable[b >> 2];
            p = (b & 3) << 4;
            groupPos = 1;
            break;
          case 1:
            base64 += encTable[p | b >> 4];
            p = (b & 15) << 2;
            groupPos = 2;
            break;
          case 2:
            base64 += encTable[p | b >> 6];
            base64 += encTable[b & 63];
            groupPos = 0;
            break;
        }
      }
      if (groupPos) {
        base64 += encTable[p];
        base64 += "=";
        if (groupPos == 1)
          base64 += "=";
      }
      return base64;
    }
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/extension-accessor.js
  function getExtension(message, extension, options) {
    assertExtendee(extension, message);
    const opt = extension.runtime.bin.makeReadOptions(options);
    const ufs = filterUnknownFields(message.getType().runtime.bin.listUnknownFields(message), extension.field);
    const [container, get] = createExtensionContainer(extension);
    for (const uf of ufs) {
      extension.runtime.bin.readField(container, opt.readerFactory(uf.data), extension.field, uf.wireType, opt);
    }
    return get();
  }
  function setExtension(message, extension, value, options) {
    assertExtendee(extension, message);
    const readOpt = extension.runtime.bin.makeReadOptions(options);
    const writeOpt = extension.runtime.bin.makeWriteOptions(options);
    if (hasExtension(message, extension)) {
      const ufs = message.getType().runtime.bin.listUnknownFields(message).filter((uf) => uf.no != extension.field.no);
      message.getType().runtime.bin.discardUnknownFields(message);
      for (const uf of ufs) {
        message.getType().runtime.bin.onUnknownField(message, uf.no, uf.wireType, uf.data);
      }
    }
    const writer = writeOpt.writerFactory();
    let f = extension.field;
    if (!f.opt && !f.repeated && (f.kind == "enum" || f.kind == "scalar")) {
      f = Object.assign(Object.assign({}, extension.field), { opt: true });
    }
    extension.runtime.bin.writeField(f, value, writer, writeOpt);
    const reader = readOpt.readerFactory(writer.finish());
    while (reader.pos < reader.len) {
      const [no, wireType] = reader.tag();
      const data = reader.skip(wireType, no);
      message.getType().runtime.bin.onUnknownField(message, no, wireType, data);
    }
  }
  function hasExtension(message, extension) {
    const messageType = message.getType();
    return extension.extendee.typeName === messageType.typeName && !!messageType.runtime.bin.listUnknownFields(message).find((uf) => uf.no == extension.field.no);
  }
  function assertExtendee(extension, message) {
    assert(extension.extendee.typeName == message.getType().typeName, `extension ${extension.typeName} can only be applied to message ${extension.extendee.typeName}`);
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/reflect.js
  function isFieldSet(field, target) {
    const localName = field.localName;
    if (field.repeated) {
      return target[localName].length > 0;
    }
    if (field.oneof) {
      return target[field.oneof.localName].case === localName;
    }
    switch (field.kind) {
      case "enum":
      case "scalar":
        if (field.opt || field.req) {
          return target[localName] !== void 0;
        }
        if (field.kind == "enum") {
          return target[localName] !== field.T.values[0].no;
        }
        return !isScalarZeroValue(field.T, target[localName]);
      case "message":
        return target[localName] !== void 0;
      case "map":
        return Object.keys(target[localName]).length > 0;
    }
  }
  function clearField(field, target) {
    const localName = field.localName;
    const implicitPresence = !field.opt && !field.req;
    if (field.repeated) {
      target[localName] = [];
    } else if (field.oneof) {
      target[field.oneof.localName] = { case: void 0 };
    } else {
      switch (field.kind) {
        case "map":
          target[localName] = {};
          break;
        case "enum":
          target[localName] = implicitPresence ? field.T.values[0].no : void 0;
          break;
        case "scalar":
          target[localName] = implicitPresence ? scalarZeroValue(field.T, field.L) : void 0;
          break;
        case "message":
          target[localName] = void 0;
          break;
      }
    }
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/is-message.js
  function isMessage(arg, type) {
    if (arg === null || typeof arg != "object") {
      return false;
    }
    if (!Object.getOwnPropertyNames(Message.prototype).every((m) => m in arg && typeof arg[m] == "function")) {
      return false;
    }
    const actualType = arg.getType();
    if (actualType === null || typeof actualType != "function" || !("typeName" in actualType) || typeof actualType.typeName != "string") {
      return false;
    }
    return type === void 0 ? true : actualType.typeName == type.typeName;
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/field-wrapper.js
  function wrapField(type, value) {
    if (isMessage(value) || !type.fieldWrapper) {
      return value;
    }
    return type.fieldWrapper.wrapField(value);
  }
  var wktWrapperToScalarType = {
    "google.protobuf.DoubleValue": ScalarType.DOUBLE,
    "google.protobuf.FloatValue": ScalarType.FLOAT,
    "google.protobuf.Int64Value": ScalarType.INT64,
    "google.protobuf.UInt64Value": ScalarType.UINT64,
    "google.protobuf.Int32Value": ScalarType.INT32,
    "google.protobuf.UInt32Value": ScalarType.UINT32,
    "google.protobuf.BoolValue": ScalarType.BOOL,
    "google.protobuf.StringValue": ScalarType.STRING,
    "google.protobuf.BytesValue": ScalarType.BYTES
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/json-format.js
  var jsonReadDefaults = {
    ignoreUnknownFields: false
  };
  var jsonWriteDefaults = {
    emitDefaultValues: false,
    enumAsInteger: false,
    useProtoFieldName: false,
    prettySpaces: 0
  };
  function makeReadOptions(options) {
    return options ? Object.assign(Object.assign({}, jsonReadDefaults), options) : jsonReadDefaults;
  }
  function makeWriteOptions(options) {
    return options ? Object.assign(Object.assign({}, jsonWriteDefaults), options) : jsonWriteDefaults;
  }
  var tokenNull = Symbol();
  var tokenIgnoredUnknownEnum = Symbol();
  function makeJsonFormat() {
    return {
      makeReadOptions,
      makeWriteOptions,
      readMessage(type, json, options, message) {
        if (json == null || Array.isArray(json) || typeof json != "object") {
          throw new Error(`cannot decode message ${type.typeName} from JSON: ${debugJsonValue(json)}`);
        }
        message = message !== null && message !== void 0 ? message : new type();
        const oneofSeen = /* @__PURE__ */ new Map();
        const registry = options.typeRegistry;
        for (const [jsonKey, jsonValue] of Object.entries(json)) {
          const field = type.fields.findJsonName(jsonKey);
          if (field) {
            if (field.oneof) {
              if (jsonValue === null && field.kind == "scalar") {
                continue;
              }
              const seen = oneofSeen.get(field.oneof);
              if (seen !== void 0) {
                throw new Error(`cannot decode message ${type.typeName} from JSON: multiple keys for oneof "${field.oneof.name}" present: "${seen}", "${jsonKey}"`);
              }
              oneofSeen.set(field.oneof, jsonKey);
            }
            readField(message, jsonValue, field, options, type);
          } else {
            let found = false;
            if ((registry === null || registry === void 0 ? void 0 : registry.findExtension) && jsonKey.startsWith("[") && jsonKey.endsWith("]")) {
              const ext = registry.findExtension(jsonKey.substring(1, jsonKey.length - 1));
              if (ext && ext.extendee.typeName == type.typeName) {
                found = true;
                const [container, get] = createExtensionContainer(ext);
                readField(container, jsonValue, ext.field, options, ext);
                setExtension(message, ext, get(), options);
              }
            }
            if (!found && !options.ignoreUnknownFields) {
              throw new Error(`cannot decode message ${type.typeName} from JSON: key "${jsonKey}" is unknown`);
            }
          }
        }
        return message;
      },
      writeMessage(message, options) {
        const type = message.getType();
        const json = {};
        let field;
        try {
          for (field of type.fields.byNumber()) {
            if (!isFieldSet(field, message)) {
              if (field.req) {
                throw `required field not set`;
              }
              if (!options.emitDefaultValues) {
                continue;
              }
              if (!canEmitFieldDefaultValue(field)) {
                continue;
              }
            }
            const value = field.oneof ? message[field.oneof.localName].value : message[field.localName];
            const jsonValue = writeField(field, value, options);
            if (jsonValue !== void 0) {
              json[options.useProtoFieldName ? field.name : field.jsonName] = jsonValue;
            }
          }
          const registry = options.typeRegistry;
          if (registry === null || registry === void 0 ? void 0 : registry.findExtensionFor) {
            for (const uf of type.runtime.bin.listUnknownFields(message)) {
              const ext = registry.findExtensionFor(type.typeName, uf.no);
              if (ext && hasExtension(message, ext)) {
                const value = getExtension(message, ext, options);
                const jsonValue = writeField(ext.field, value, options);
                if (jsonValue !== void 0) {
                  json[ext.field.jsonName] = jsonValue;
                }
              }
            }
          }
        } catch (e) {
          const m = field ? `cannot encode field ${type.typeName}.${field.name} to JSON` : `cannot encode message ${type.typeName} to JSON`;
          const r = e instanceof Error ? e.message : String(e);
          throw new Error(m + (r.length > 0 ? `: ${r}` : ""));
        }
        return json;
      },
      readScalar(type, json, longType) {
        return readScalar(type, json, longType !== null && longType !== void 0 ? longType : LongType.BIGINT, true);
      },
      writeScalar(type, value, emitDefaultValues) {
        if (value === void 0) {
          return void 0;
        }
        if (emitDefaultValues || isScalarZeroValue(type, value)) {
          return writeScalar(type, value);
        }
        return void 0;
      },
      debug: debugJsonValue
    };
  }
  function debugJsonValue(json) {
    if (json === null) {
      return "null";
    }
    switch (typeof json) {
      case "object":
        return Array.isArray(json) ? "array" : "object";
      case "string":
        return json.length > 100 ? "string" : `"${json.split('"').join('\\"')}"`;
      default:
        return String(json);
    }
  }
  function readField(target, jsonValue, field, options, parentType) {
    let localName = field.localName;
    if (field.repeated) {
      assert(field.kind != "map");
      if (jsonValue === null) {
        return;
      }
      if (!Array.isArray(jsonValue)) {
        throw new Error(`cannot decode field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonValue)}`);
      }
      const targetArray = target[localName];
      for (const jsonItem of jsonValue) {
        if (jsonItem === null) {
          throw new Error(`cannot decode field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonItem)}`);
        }
        switch (field.kind) {
          case "message":
            targetArray.push(field.T.fromJson(jsonItem, options));
            break;
          case "enum":
            const enumValue = readEnum(field.T, jsonItem, options.ignoreUnknownFields, true);
            if (enumValue !== tokenIgnoredUnknownEnum) {
              targetArray.push(enumValue);
            }
            break;
          case "scalar":
            try {
              targetArray.push(readScalar(field.T, jsonItem, field.L, true));
            } catch (e) {
              let m = `cannot decode field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonItem)}`;
              if (e instanceof Error && e.message.length > 0) {
                m += `: ${e.message}`;
              }
              throw new Error(m);
            }
            break;
        }
      }
    } else if (field.kind == "map") {
      if (jsonValue === null) {
        return;
      }
      if (typeof jsonValue != "object" || Array.isArray(jsonValue)) {
        throw new Error(`cannot decode field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonValue)}`);
      }
      const targetMap = target[localName];
      for (const [jsonMapKey, jsonMapValue] of Object.entries(jsonValue)) {
        if (jsonMapValue === null) {
          throw new Error(`cannot decode field ${parentType.typeName}.${field.name} from JSON: map value null`);
        }
        let key;
        try {
          key = readMapKey(field.K, jsonMapKey);
        } catch (e) {
          let m = `cannot decode map key for field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonValue)}`;
          if (e instanceof Error && e.message.length > 0) {
            m += `: ${e.message}`;
          }
          throw new Error(m);
        }
        switch (field.V.kind) {
          case "message":
            targetMap[key] = field.V.T.fromJson(jsonMapValue, options);
            break;
          case "enum":
            const enumValue = readEnum(field.V.T, jsonMapValue, options.ignoreUnknownFields, true);
            if (enumValue !== tokenIgnoredUnknownEnum) {
              targetMap[key] = enumValue;
            }
            break;
          case "scalar":
            try {
              targetMap[key] = readScalar(field.V.T, jsonMapValue, LongType.BIGINT, true);
            } catch (e) {
              let m = `cannot decode map value for field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonValue)}`;
              if (e instanceof Error && e.message.length > 0) {
                m += `: ${e.message}`;
              }
              throw new Error(m);
            }
            break;
        }
      }
    } else {
      if (field.oneof) {
        target = target[field.oneof.localName] = { case: localName };
        localName = "value";
      }
      switch (field.kind) {
        case "message":
          const messageType = field.T;
          if (jsonValue === null && messageType.typeName != "google.protobuf.Value") {
            return;
          }
          let currentValue = target[localName];
          if (isMessage(currentValue)) {
            currentValue.fromJson(jsonValue, options);
          } else {
            target[localName] = currentValue = messageType.fromJson(jsonValue, options);
            if (messageType.fieldWrapper && !field.oneof) {
              target[localName] = messageType.fieldWrapper.unwrapField(currentValue);
            }
          }
          break;
        case "enum":
          const enumValue = readEnum(field.T, jsonValue, options.ignoreUnknownFields, false);
          switch (enumValue) {
            case tokenNull:
              clearField(field, target);
              break;
            case tokenIgnoredUnknownEnum:
              break;
            default:
              target[localName] = enumValue;
              break;
          }
          break;
        case "scalar":
          try {
            const scalarValue = readScalar(field.T, jsonValue, field.L, false);
            switch (scalarValue) {
              case tokenNull:
                clearField(field, target);
                break;
              default:
                target[localName] = scalarValue;
                break;
            }
          } catch (e) {
            let m = `cannot decode field ${parentType.typeName}.${field.name} from JSON: ${debugJsonValue(jsonValue)}`;
            if (e instanceof Error && e.message.length > 0) {
              m += `: ${e.message}`;
            }
            throw new Error(m);
          }
          break;
      }
    }
  }
  function readMapKey(type, json) {
    if (type === ScalarType.BOOL) {
      switch (json) {
        case "true":
          json = true;
          break;
        case "false":
          json = false;
          break;
      }
    }
    return readScalar(type, json, LongType.BIGINT, true).toString();
  }
  function readScalar(type, json, longType, nullAsZeroValue) {
    if (json === null) {
      if (nullAsZeroValue) {
        return scalarZeroValue(type, longType);
      }
      return tokenNull;
    }
    switch (type) {
      // float, double: JSON value will be a number or one of the special string values "NaN", "Infinity", and "-Infinity".
      // Either numbers or strings are accepted. Exponent notation is also accepted.
      case ScalarType.DOUBLE:
      case ScalarType.FLOAT:
        if (json === "NaN")
          return Number.NaN;
        if (json === "Infinity")
          return Number.POSITIVE_INFINITY;
        if (json === "-Infinity")
          return Number.NEGATIVE_INFINITY;
        if (json === "") {
          break;
        }
        if (typeof json == "string" && json.trim().length !== json.length) {
          break;
        }
        if (typeof json != "string" && typeof json != "number") {
          break;
        }
        const float = Number(json);
        if (Number.isNaN(float)) {
          break;
        }
        if (!Number.isFinite(float)) {
          break;
        }
        if (type == ScalarType.FLOAT)
          assertFloat32(float);
        return float;
      // int32, fixed32, uint32: JSON value will be a decimal number. Either numbers or strings are accepted.
      case ScalarType.INT32:
      case ScalarType.FIXED32:
      case ScalarType.SFIXED32:
      case ScalarType.SINT32:
      case ScalarType.UINT32:
        let int32;
        if (typeof json == "number")
          int32 = json;
        else if (typeof json == "string" && json.length > 0) {
          if (json.trim().length === json.length)
            int32 = Number(json);
        }
        if (int32 === void 0)
          break;
        if (type == ScalarType.UINT32 || type == ScalarType.FIXED32)
          assertUInt32(int32);
        else
          assertInt32(int32);
        return int32;
      // int64, fixed64, uint64: JSON value will be a decimal string. Either numbers or strings are accepted.
      case ScalarType.INT64:
      case ScalarType.SFIXED64:
      case ScalarType.SINT64:
        if (typeof json != "number" && typeof json != "string")
          break;
        const long = protoInt64.parse(json);
        return longType ? long.toString() : long;
      case ScalarType.FIXED64:
      case ScalarType.UINT64:
        if (typeof json != "number" && typeof json != "string")
          break;
        const uLong = protoInt64.uParse(json);
        return longType ? uLong.toString() : uLong;
      // bool:
      case ScalarType.BOOL:
        if (typeof json !== "boolean")
          break;
        return json;
      // string:
      case ScalarType.STRING:
        if (typeof json !== "string") {
          break;
        }
        try {
          encodeURIComponent(json);
        } catch (e) {
          throw new Error("invalid UTF8");
        }
        return json;
      // bytes: JSON value will be the data encoded as a string using standard base64 encoding with paddings.
      // Either standard or URL-safe base64 encoding with/without paddings are accepted.
      case ScalarType.BYTES:
        if (json === "")
          return new Uint8Array(0);
        if (typeof json !== "string")
          break;
        return protoBase64.dec(json);
    }
    throw new Error();
  }
  function readEnum(type, json, ignoreUnknownFields, nullAsZeroValue) {
    if (json === null) {
      if (type.typeName == "google.protobuf.NullValue") {
        return 0;
      }
      return nullAsZeroValue ? type.values[0].no : tokenNull;
    }
    switch (typeof json) {
      case "number":
        if (Number.isInteger(json)) {
          return json;
        }
        break;
      case "string":
        const value = type.findName(json);
        if (value !== void 0) {
          return value.no;
        }
        if (ignoreUnknownFields) {
          return tokenIgnoredUnknownEnum;
        }
        break;
    }
    throw new Error(`cannot decode enum ${type.typeName} from JSON: ${debugJsonValue(json)}`);
  }
  function canEmitFieldDefaultValue(field) {
    if (field.repeated || field.kind == "map") {
      return true;
    }
    if (field.oneof) {
      return false;
    }
    if (field.kind == "message") {
      return false;
    }
    if (field.opt || field.req) {
      return false;
    }
    return true;
  }
  function writeField(field, value, options) {
    if (field.kind == "map") {
      assert(typeof value == "object" && value != null);
      const jsonObj = {};
      const entries = Object.entries(value);
      switch (field.V.kind) {
        case "scalar":
          for (const [entryKey, entryValue] of entries) {
            jsonObj[entryKey.toString()] = writeScalar(field.V.T, entryValue);
          }
          break;
        case "message":
          for (const [entryKey, entryValue] of entries) {
            jsonObj[entryKey.toString()] = entryValue.toJson(options);
          }
          break;
        case "enum":
          const enumType = field.V.T;
          for (const [entryKey, entryValue] of entries) {
            jsonObj[entryKey.toString()] = writeEnum(enumType, entryValue, options.enumAsInteger);
          }
          break;
      }
      return options.emitDefaultValues || entries.length > 0 ? jsonObj : void 0;
    }
    if (field.repeated) {
      assert(Array.isArray(value));
      const jsonArr = [];
      switch (field.kind) {
        case "scalar":
          for (let i = 0; i < value.length; i++) {
            jsonArr.push(writeScalar(field.T, value[i]));
          }
          break;
        case "enum":
          for (let i = 0; i < value.length; i++) {
            jsonArr.push(writeEnum(field.T, value[i], options.enumAsInteger));
          }
          break;
        case "message":
          for (let i = 0; i < value.length; i++) {
            jsonArr.push(value[i].toJson(options));
          }
          break;
      }
      return options.emitDefaultValues || jsonArr.length > 0 ? jsonArr : void 0;
    }
    switch (field.kind) {
      case "scalar":
        return writeScalar(field.T, value);
      case "enum":
        return writeEnum(field.T, value, options.enumAsInteger);
      case "message":
        return wrapField(field.T, value).toJson(options);
    }
  }
  function writeEnum(type, value, enumAsInteger) {
    var _a;
    assert(typeof value == "number");
    if (type.typeName == "google.protobuf.NullValue") {
      return null;
    }
    if (enumAsInteger) {
      return value;
    }
    const val = type.findNumber(value);
    return (_a = val === null || val === void 0 ? void 0 : val.name) !== null && _a !== void 0 ? _a : value;
  }
  function writeScalar(type, value) {
    switch (type) {
      // int32, fixed32, uint32: JSON value will be a decimal number. Either numbers or strings are accepted.
      case ScalarType.INT32:
      case ScalarType.SFIXED32:
      case ScalarType.SINT32:
      case ScalarType.FIXED32:
      case ScalarType.UINT32:
        assert(typeof value == "number");
        return value;
      // float, double: JSON value will be a number or one of the special string values "NaN", "Infinity", and "-Infinity".
      // Either numbers or strings are accepted. Exponent notation is also accepted.
      case ScalarType.FLOAT:
      // assertFloat32(value);
      case ScalarType.DOUBLE:
        assert(typeof value == "number");
        if (Number.isNaN(value))
          return "NaN";
        if (value === Number.POSITIVE_INFINITY)
          return "Infinity";
        if (value === Number.NEGATIVE_INFINITY)
          return "-Infinity";
        return value;
      // string:
      case ScalarType.STRING:
        assert(typeof value == "string");
        return value;
      // bool:
      case ScalarType.BOOL:
        assert(typeof value == "boolean");
        return value;
      // JSON value will be a decimal string. Either numbers or strings are accepted.
      case ScalarType.UINT64:
      case ScalarType.FIXED64:
      case ScalarType.INT64:
      case ScalarType.SFIXED64:
      case ScalarType.SINT64:
        assert(typeof value == "bigint" || typeof value == "string" || typeof value == "number");
        return value.toString();
      // bytes: JSON value will be the data encoded as a string using standard base64 encoding with paddings.
      // Either standard or URL-safe base64 encoding with/without paddings are accepted.
      case ScalarType.BYTES:
        assert(value instanceof Uint8Array);
        return protoBase64.enc(value);
    }
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/binary-format.js
  var unknownFieldsSymbol = Symbol("@bufbuild/protobuf/unknown-fields");
  var readDefaults = {
    readUnknownFields: true,
    readerFactory: (bytes) => new BinaryReader(bytes)
  };
  var writeDefaults = {
    writeUnknownFields: true,
    writerFactory: () => new BinaryWriter()
  };
  function makeReadOptions2(options) {
    return options ? Object.assign(Object.assign({}, readDefaults), options) : readDefaults;
  }
  function makeWriteOptions2(options) {
    return options ? Object.assign(Object.assign({}, writeDefaults), options) : writeDefaults;
  }
  function makeBinaryFormat() {
    return {
      makeReadOptions: makeReadOptions2,
      makeWriteOptions: makeWriteOptions2,
      listUnknownFields(message) {
        var _a;
        return (_a = message[unknownFieldsSymbol]) !== null && _a !== void 0 ? _a : [];
      },
      discardUnknownFields(message) {
        delete message[unknownFieldsSymbol];
      },
      writeUnknownFields(message, writer) {
        const m = message;
        const c = m[unknownFieldsSymbol];
        if (c) {
          for (const f of c) {
            writer.tag(f.no, f.wireType).raw(f.data);
          }
        }
      },
      onUnknownField(message, no, wireType, data) {
        const m = message;
        if (!Array.isArray(m[unknownFieldsSymbol])) {
          m[unknownFieldsSymbol] = [];
        }
        m[unknownFieldsSymbol].push({ no, wireType, data });
      },
      readMessage(message, reader, lengthOrEndTagFieldNo, options, delimitedMessageEncoding) {
        const type = message.getType();
        const end = delimitedMessageEncoding ? reader.len : reader.pos + lengthOrEndTagFieldNo;
        let fieldNo, wireType;
        while (reader.pos < end) {
          [fieldNo, wireType] = reader.tag();
          if (delimitedMessageEncoding === true && wireType == WireType.EndGroup) {
            break;
          }
          const field = type.fields.find(fieldNo);
          if (!field) {
            const data = reader.skip(wireType, fieldNo);
            if (options.readUnknownFields) {
              this.onUnknownField(message, fieldNo, wireType, data);
            }
            continue;
          }
          readField2(message, reader, field, wireType, options);
        }
        if (delimitedMessageEncoding && // eslint-disable-line @typescript-eslint/strict-boolean-expressions
        (wireType != WireType.EndGroup || fieldNo !== lengthOrEndTagFieldNo)) {
          throw new Error(`invalid end group tag`);
        }
      },
      readField: readField2,
      writeMessage(message, writer, options) {
        const type = message.getType();
        for (const field of type.fields.byNumber()) {
          if (!isFieldSet(field, message)) {
            if (field.req) {
              throw new Error(`cannot encode field ${type.typeName}.${field.name} to binary: required field not set`);
            }
            continue;
          }
          const value = field.oneof ? message[field.oneof.localName].value : message[field.localName];
          writeField2(field, value, writer, options);
        }
        if (options.writeUnknownFields) {
          this.writeUnknownFields(message, writer);
        }
        return writer;
      },
      writeField(field, value, writer, options) {
        if (value === void 0) {
          return void 0;
        }
        writeField2(field, value, writer, options);
      }
    };
  }
  function readField2(target, reader, field, wireType, options) {
    let { repeated, localName } = field;
    if (field.oneof) {
      target = target[field.oneof.localName];
      if (target.case != localName) {
        delete target.value;
      }
      target.case = localName;
      localName = "value";
    }
    switch (field.kind) {
      case "scalar":
      case "enum":
        const scalarType = field.kind == "enum" ? ScalarType.INT32 : field.T;
        let read = readScalar2;
        if (field.kind == "scalar" && field.L > 0) {
          read = readScalarLTString;
        }
        if (repeated) {
          let arr = target[localName];
          const isPacked = wireType == WireType.LengthDelimited && scalarType != ScalarType.STRING && scalarType != ScalarType.BYTES;
          if (isPacked) {
            let e = reader.uint32() + reader.pos;
            while (reader.pos < e) {
              arr.push(read(reader, scalarType));
            }
          } else {
            arr.push(read(reader, scalarType));
          }
        } else {
          target[localName] = read(reader, scalarType);
        }
        break;
      case "message":
        const messageType = field.T;
        if (repeated) {
          target[localName].push(readMessageField(reader, new messageType(), options, field));
        } else {
          if (isMessage(target[localName])) {
            readMessageField(reader, target[localName], options, field);
          } else {
            target[localName] = readMessageField(reader, new messageType(), options, field);
            if (messageType.fieldWrapper && !field.oneof && !field.repeated) {
              target[localName] = messageType.fieldWrapper.unwrapField(target[localName]);
            }
          }
        }
        break;
      case "map":
        let [mapKey, mapVal] = readMapEntry(field, reader, options);
        target[localName][mapKey] = mapVal;
        break;
    }
  }
  function readMessageField(reader, message, options, field) {
    const format = message.getType().runtime.bin;
    const delimited = field === null || field === void 0 ? void 0 : field.delimited;
    format.readMessage(
      message,
      reader,
      delimited ? field.no : reader.uint32(),
      // eslint-disable-line @typescript-eslint/strict-boolean-expressions
      options,
      delimited
    );
    return message;
  }
  function readMapEntry(field, reader, options) {
    const length = reader.uint32(), end = reader.pos + length;
    let key, val;
    while (reader.pos < end) {
      const [fieldNo] = reader.tag();
      switch (fieldNo) {
        case 1:
          key = readScalar2(reader, field.K);
          break;
        case 2:
          switch (field.V.kind) {
            case "scalar":
              val = readScalar2(reader, field.V.T);
              break;
            case "enum":
              val = reader.int32();
              break;
            case "message":
              val = readMessageField(reader, new field.V.T(), options, void 0);
              break;
          }
          break;
      }
    }
    if (key === void 0) {
      key = scalarZeroValue(field.K, LongType.BIGINT);
    }
    if (typeof key != "string" && typeof key != "number") {
      key = key.toString();
    }
    if (val === void 0) {
      switch (field.V.kind) {
        case "scalar":
          val = scalarZeroValue(field.V.T, LongType.BIGINT);
          break;
        case "enum":
          val = field.V.T.values[0].no;
          break;
        case "message":
          val = new field.V.T();
          break;
      }
    }
    return [key, val];
  }
  function readScalarLTString(reader, type) {
    const v = readScalar2(reader, type);
    return typeof v == "bigint" ? v.toString() : v;
  }
  function readScalar2(reader, type) {
    switch (type) {
      case ScalarType.STRING:
        return reader.string();
      case ScalarType.BOOL:
        return reader.bool();
      case ScalarType.DOUBLE:
        return reader.double();
      case ScalarType.FLOAT:
        return reader.float();
      case ScalarType.INT32:
        return reader.int32();
      case ScalarType.INT64:
        return reader.int64();
      case ScalarType.UINT64:
        return reader.uint64();
      case ScalarType.FIXED64:
        return reader.fixed64();
      case ScalarType.BYTES:
        return reader.bytes();
      case ScalarType.FIXED32:
        return reader.fixed32();
      case ScalarType.SFIXED32:
        return reader.sfixed32();
      case ScalarType.SFIXED64:
        return reader.sfixed64();
      case ScalarType.SINT64:
        return reader.sint64();
      case ScalarType.UINT32:
        return reader.uint32();
      case ScalarType.SINT32:
        return reader.sint32();
    }
  }
  function writeField2(field, value, writer, options) {
    assert(value !== void 0);
    const repeated = field.repeated;
    switch (field.kind) {
      case "scalar":
      case "enum":
        let scalarType = field.kind == "enum" ? ScalarType.INT32 : field.T;
        if (repeated) {
          assert(Array.isArray(value));
          if (field.packed) {
            writePacked(writer, scalarType, field.no, value);
          } else {
            for (const item of value) {
              writeScalar2(writer, scalarType, field.no, item);
            }
          }
        } else {
          writeScalar2(writer, scalarType, field.no, value);
        }
        break;
      case "message":
        if (repeated) {
          assert(Array.isArray(value));
          for (const item of value) {
            writeMessageField(writer, options, field, item);
          }
        } else {
          writeMessageField(writer, options, field, value);
        }
        break;
      case "map":
        assert(typeof value == "object" && value != null);
        for (const [key, val] of Object.entries(value)) {
          writeMapEntry(writer, options, field, key, val);
        }
        break;
    }
  }
  function writeMapEntry(writer, options, field, key, value) {
    writer.tag(field.no, WireType.LengthDelimited);
    writer.fork();
    let keyValue = key;
    switch (field.K) {
      case ScalarType.INT32:
      case ScalarType.FIXED32:
      case ScalarType.UINT32:
      case ScalarType.SFIXED32:
      case ScalarType.SINT32:
        keyValue = Number.parseInt(key);
        break;
      case ScalarType.BOOL:
        assert(key == "true" || key == "false");
        keyValue = key == "true";
        break;
    }
    writeScalar2(writer, field.K, 1, keyValue);
    switch (field.V.kind) {
      case "scalar":
        writeScalar2(writer, field.V.T, 2, value);
        break;
      case "enum":
        writeScalar2(writer, ScalarType.INT32, 2, value);
        break;
      case "message":
        assert(value !== void 0);
        writer.tag(2, WireType.LengthDelimited).bytes(value.toBinary(options));
        break;
    }
    writer.join();
  }
  function writeMessageField(writer, options, field, value) {
    const message = wrapField(field.T, value);
    if (field.delimited)
      writer.tag(field.no, WireType.StartGroup).raw(message.toBinary(options)).tag(field.no, WireType.EndGroup);
    else
      writer.tag(field.no, WireType.LengthDelimited).bytes(message.toBinary(options));
  }
  function writeScalar2(writer, type, fieldNo, value) {
    assert(value !== void 0);
    let [wireType, method] = scalarTypeInfo(type);
    writer.tag(fieldNo, wireType)[method](value);
  }
  function writePacked(writer, type, fieldNo, value) {
    if (!value.length) {
      return;
    }
    writer.tag(fieldNo, WireType.LengthDelimited).fork();
    let [, method] = scalarTypeInfo(type);
    for (let i = 0; i < value.length; i++) {
      writer[method](value[i]);
    }
    writer.join();
  }
  function scalarTypeInfo(type) {
    let wireType = WireType.Varint;
    switch (type) {
      case ScalarType.BYTES:
      case ScalarType.STRING:
        wireType = WireType.LengthDelimited;
        break;
      case ScalarType.DOUBLE:
      case ScalarType.FIXED64:
      case ScalarType.SFIXED64:
        wireType = WireType.Bit64;
        break;
      case ScalarType.FIXED32:
      case ScalarType.SFIXED32:
      case ScalarType.FLOAT:
        wireType = WireType.Bit32;
        break;
    }
    const method = ScalarType[type].toLowerCase();
    return [wireType, method];
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/util-common.js
  function makeUtilCommon() {
    return {
      setEnumType,
      initPartial(source, target) {
        if (source === void 0) {
          return;
        }
        const type = target.getType();
        for (const member of type.fields.byMember()) {
          const localName = member.localName, t = target, s = source;
          if (s[localName] == null) {
            continue;
          }
          switch (member.kind) {
            case "oneof":
              const sk = s[localName].case;
              if (sk === void 0) {
                continue;
              }
              const sourceField = member.findField(sk);
              let val = s[localName].value;
              if (sourceField && sourceField.kind == "message" && !isMessage(val, sourceField.T)) {
                val = new sourceField.T(val);
              } else if (sourceField && sourceField.kind === "scalar" && sourceField.T === ScalarType.BYTES) {
                val = toU8Arr(val);
              }
              t[localName] = { case: sk, value: val };
              break;
            case "scalar":
            case "enum":
              let copy = s[localName];
              if (member.T === ScalarType.BYTES) {
                copy = member.repeated ? copy.map(toU8Arr) : toU8Arr(copy);
              }
              t[localName] = copy;
              break;
            case "map":
              switch (member.V.kind) {
                case "scalar":
                case "enum":
                  if (member.V.T === ScalarType.BYTES) {
                    for (const [k, v] of Object.entries(s[localName])) {
                      t[localName][k] = toU8Arr(v);
                    }
                  } else {
                    Object.assign(t[localName], s[localName]);
                  }
                  break;
                case "message":
                  const messageType = member.V.T;
                  for (const k of Object.keys(s[localName])) {
                    let val2 = s[localName][k];
                    if (!messageType.fieldWrapper) {
                      val2 = new messageType(val2);
                    }
                    t[localName][k] = val2;
                  }
                  break;
              }
              break;
            case "message":
              const mt = member.T;
              if (member.repeated) {
                t[localName] = s[localName].map((val2) => isMessage(val2, mt) ? val2 : new mt(val2));
              } else {
                const val2 = s[localName];
                if (mt.fieldWrapper) {
                  if (
                    // We can't use BytesValue.typeName as that will create a circular import
                    mt.typeName === "google.protobuf.BytesValue"
                  ) {
                    t[localName] = toU8Arr(val2);
                  } else {
                    t[localName] = val2;
                  }
                } else {
                  t[localName] = isMessage(val2, mt) ? val2 : new mt(val2);
                }
              }
              break;
          }
        }
      },
      // TODO use isFieldSet() here to support future field presence
      equals(type, a, b) {
        if (a === b) {
          return true;
        }
        if (!a || !b) {
          return false;
        }
        return type.fields.byMember().every((m) => {
          const va = a[m.localName];
          const vb = b[m.localName];
          if (m.repeated) {
            if (va.length !== vb.length) {
              return false;
            }
            switch (m.kind) {
              case "message":
                return va.every((a2, i) => m.T.equals(a2, vb[i]));
              case "scalar":
                return va.every((a2, i) => scalarEquals(m.T, a2, vb[i]));
              case "enum":
                return va.every((a2, i) => scalarEquals(ScalarType.INT32, a2, vb[i]));
            }
            throw new Error(`repeated cannot contain ${m.kind}`);
          }
          switch (m.kind) {
            case "message":
              let a2 = va;
              let b2 = vb;
              if (m.T.fieldWrapper) {
                if (a2 !== void 0 && !isMessage(a2)) {
                  a2 = m.T.fieldWrapper.wrapField(a2);
                }
                if (b2 !== void 0 && !isMessage(b2)) {
                  b2 = m.T.fieldWrapper.wrapField(b2);
                }
              }
              return m.T.equals(a2, b2);
            case "enum":
              return scalarEquals(ScalarType.INT32, va, vb);
            case "scalar":
              return scalarEquals(m.T, va, vb);
            case "oneof":
              if (va.case !== vb.case) {
                return false;
              }
              const s = m.findField(va.case);
              if (s === void 0) {
                return true;
              }
              switch (s.kind) {
                case "message":
                  return s.T.equals(va.value, vb.value);
                case "enum":
                  return scalarEquals(ScalarType.INT32, va.value, vb.value);
                case "scalar":
                  return scalarEquals(s.T, va.value, vb.value);
              }
              throw new Error(`oneof cannot contain ${s.kind}`);
            case "map":
              const keys = Object.keys(va).concat(Object.keys(vb));
              switch (m.V.kind) {
                case "message":
                  const messageType = m.V.T;
                  return keys.every((k) => messageType.equals(va[k], vb[k]));
                case "enum":
                  return keys.every((k) => scalarEquals(ScalarType.INT32, va[k], vb[k]));
                case "scalar":
                  const scalarType = m.V.T;
                  return keys.every((k) => scalarEquals(scalarType, va[k], vb[k]));
              }
              break;
          }
        });
      },
      // TODO use isFieldSet() here to support future field presence
      clone(message) {
        const type = message.getType(), target = new type(), any = target;
        for (const member of type.fields.byMember()) {
          const source = message[member.localName];
          let copy;
          if (member.repeated) {
            copy = source.map(cloneSingularField);
          } else if (member.kind == "map") {
            copy = any[member.localName];
            for (const [key, v] of Object.entries(source)) {
              copy[key] = cloneSingularField(v);
            }
          } else if (member.kind == "oneof") {
            const f = member.findField(source.case);
            copy = f ? { case: source.case, value: cloneSingularField(source.value) } : { case: void 0 };
          } else {
            copy = cloneSingularField(source);
          }
          any[member.localName] = copy;
        }
        for (const uf of type.runtime.bin.listUnknownFields(message)) {
          type.runtime.bin.onUnknownField(any, uf.no, uf.wireType, uf.data);
        }
        return target;
      }
    };
  }
  function cloneSingularField(value) {
    if (value === void 0) {
      return value;
    }
    if (isMessage(value)) {
      return value.clone();
    }
    if (value instanceof Uint8Array) {
      const c = new Uint8Array(value.byteLength);
      c.set(value);
      return c;
    }
    return value;
  }
  function toU8Arr(input) {
    return input instanceof Uint8Array ? input : new Uint8Array(input);
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/proto-runtime.js
  function makeProtoRuntime(syntax, newFieldList, initFields) {
    return {
      syntax,
      json: makeJsonFormat(),
      bin: makeBinaryFormat(),
      util: Object.assign(Object.assign({}, makeUtilCommon()), {
        newFieldList,
        initFields
      }),
      makeMessageType(typeName, fields, opt) {
        return makeMessageType(this, typeName, fields, opt);
      },
      makeEnum,
      makeEnumType,
      getEnumType,
      makeExtension(typeName, extendee, field) {
        return makeExtension(this, typeName, extendee, field);
      }
    };
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/field-list.js
  var InternalFieldList = class {
    constructor(fields, normalizer) {
      this._fields = fields;
      this._normalizer = normalizer;
    }
    findJsonName(jsonName) {
      if (!this.jsonNames) {
        const t = {};
        for (const f of this.list()) {
          t[f.jsonName] = t[f.name] = f;
        }
        this.jsonNames = t;
      }
      return this.jsonNames[jsonName];
    }
    find(fieldNo) {
      if (!this.numbers) {
        const t = {};
        for (const f of this.list()) {
          t[f.no] = f;
        }
        this.numbers = t;
      }
      return this.numbers[fieldNo];
    }
    list() {
      if (!this.all) {
        this.all = this._normalizer(this._fields);
      }
      return this.all;
    }
    byNumber() {
      if (!this.numbersAsc) {
        this.numbersAsc = this.list().concat().sort((a, b) => a.no - b.no);
      }
      return this.numbersAsc;
    }
    byMember() {
      if (!this.members) {
        this.members = [];
        const a = this.members;
        let o;
        for (const f of this.list()) {
          if (f.oneof) {
            if (f.oneof !== o) {
              o = f.oneof;
              a.push(o);
            }
          } else {
            a.push(f);
          }
        }
      }
      return this.members;
    }
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/names.js
  function localFieldName(protoName, inOneof) {
    const name = protoCamelCase(protoName);
    if (inOneof) {
      return name;
    }
    return safeObjectProperty(safeMessageProperty(name));
  }
  function localOneofName(protoName) {
    return localFieldName(protoName, false);
  }
  var fieldJsonName = protoCamelCase;
  function protoCamelCase(snakeCase) {
    let capNext = false;
    const b = [];
    for (let i = 0; i < snakeCase.length; i++) {
      let c = snakeCase.charAt(i);
      switch (c) {
        case "_":
          capNext = true;
          break;
        case "0":
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9":
          b.push(c);
          capNext = false;
          break;
        default:
          if (capNext) {
            capNext = false;
            c = c.toUpperCase();
          }
          b.push(c);
          break;
      }
    }
    return b.join("");
  }
  var reservedObjectProperties = /* @__PURE__ */ new Set([
    // names reserved by JavaScript
    "constructor",
    "toString",
    "toJSON",
    "valueOf"
  ]);
  var reservedMessageProperties = /* @__PURE__ */ new Set([
    // names reserved by the runtime
    "getType",
    "clone",
    "equals",
    "fromBinary",
    "fromJson",
    "fromJsonString",
    "toBinary",
    "toJson",
    "toJsonString",
    // names reserved by the runtime for the future
    "toObject"
  ]);
  var fallback = (name) => `${name}$`;
  var safeMessageProperty = (name) => {
    if (reservedMessageProperties.has(name)) {
      return fallback(name);
    }
    return name;
  };
  var safeObjectProperty = (name) => {
    if (reservedObjectProperties.has(name)) {
      return fallback(name);
    }
    return name;
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/field.js
  var InternalOneofInfo = class {
    constructor(name) {
      this.kind = "oneof";
      this.repeated = false;
      this.packed = false;
      this.opt = false;
      this.req = false;
      this.default = void 0;
      this.fields = [];
      this.name = name;
      this.localName = localOneofName(name);
    }
    addField(field) {
      assert(field.oneof === this, `field ${field.name} not one of ${this.name}`);
      this.fields.push(field);
    }
    findField(localName) {
      if (!this._lookup) {
        this._lookup = /* @__PURE__ */ Object.create(null);
        for (let i = 0; i < this.fields.length; i++) {
          this._lookup[this.fields[i].localName] = this.fields[i];
        }
      }
      return this._lookup[localName];
    }
  };

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/private/field-normalize.js
  function normalizeFieldInfos(fieldInfos, packedByDefault) {
    var _a, _b, _c, _d, _e, _f;
    const r = [];
    let o;
    for (const field of typeof fieldInfos == "function" ? fieldInfos() : fieldInfos) {
      const f = field;
      f.localName = localFieldName(field.name, field.oneof !== void 0);
      f.jsonName = (_a = field.jsonName) !== null && _a !== void 0 ? _a : fieldJsonName(field.name);
      f.repeated = (_b = field.repeated) !== null && _b !== void 0 ? _b : false;
      if (field.kind == "scalar") {
        f.L = (_c = field.L) !== null && _c !== void 0 ? _c : LongType.BIGINT;
      }
      f.delimited = (_d = field.delimited) !== null && _d !== void 0 ? _d : false;
      f.req = (_e = field.req) !== null && _e !== void 0 ? _e : false;
      f.opt = (_f = field.opt) !== null && _f !== void 0 ? _f : false;
      if (field.packed === void 0) {
        if (packedByDefault) {
          f.packed = field.kind == "enum" || field.kind == "scalar" && field.T != ScalarType.BYTES && field.T != ScalarType.STRING;
        } else {
          f.packed = false;
        }
      }
      if (field.oneof !== void 0) {
        const ooname = typeof field.oneof == "string" ? field.oneof : field.oneof.name;
        if (!o || o.name != ooname) {
          o = new InternalOneofInfo(ooname);
        }
        f.oneof = o;
        o.addField(f);
      }
      r.push(f);
    }
    return r;
  }

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/proto3.js
  var proto3 = makeProtoRuntime(
    "proto3",
    (fields) => {
      return new InternalFieldList(fields, (source) => normalizeFieldInfos(source, true));
    },
    // TODO merge with proto2 and initExtensionField, also see initPartial, equals, clone
    (target) => {
      for (const member of target.getType().fields.byMember()) {
        if (member.opt) {
          continue;
        }
        const name = member.localName, t = target;
        if (member.repeated) {
          t[name] = [];
          continue;
        }
        switch (member.kind) {
          case "oneof":
            t[name] = { case: void 0 };
            break;
          case "enum":
            t[name] = 0;
            break;
          case "map":
            t[name] = {};
            break;
          case "scalar":
            t[name] = scalarZeroValue(member.T, member.L);
            break;
          case "message":
            break;
        }
      }
    }
  );

  // node_modules/.pnpm/@bufbuild+protobuf@1.10.1/node_modules/@bufbuild/protobuf/dist/esm/service-type.js
  var MethodKind;
  (function(MethodKind2) {
    MethodKind2[MethodKind2["Unary"] = 0] = "Unary";
    MethodKind2[MethodKind2["ServerStreaming"] = 1] = "ServerStreaming";
    MethodKind2[MethodKind2["ClientStreaming"] = 2] = "ClientStreaming";
    MethodKind2[MethodKind2["BiDiStreaming"] = 3] = "BiDiStreaming";
  })(MethodKind || (MethodKind = {}));
  var MethodIdempotency;
  (function(MethodIdempotency2) {
    MethodIdempotency2[MethodIdempotency2["NoSideEffects"] = 1] = "NoSideEffects";
    MethodIdempotency2[MethodIdempotency2["Idempotent"] = 2] = "Idempotent";
  })(MethodIdempotency || (MethodIdempotency = {}));

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/code.js
  var Code;
  (function(Code2) {
    Code2[Code2["Canceled"] = 1] = "Canceled";
    Code2[Code2["Unknown"] = 2] = "Unknown";
    Code2[Code2["InvalidArgument"] = 3] = "InvalidArgument";
    Code2[Code2["DeadlineExceeded"] = 4] = "DeadlineExceeded";
    Code2[Code2["NotFound"] = 5] = "NotFound";
    Code2[Code2["AlreadyExists"] = 6] = "AlreadyExists";
    Code2[Code2["PermissionDenied"] = 7] = "PermissionDenied";
    Code2[Code2["ResourceExhausted"] = 8] = "ResourceExhausted";
    Code2[Code2["FailedPrecondition"] = 9] = "FailedPrecondition";
    Code2[Code2["Aborted"] = 10] = "Aborted";
    Code2[Code2["OutOfRange"] = 11] = "OutOfRange";
    Code2[Code2["Unimplemented"] = 12] = "Unimplemented";
    Code2[Code2["Internal"] = 13] = "Internal";
    Code2[Code2["Unavailable"] = 14] = "Unavailable";
    Code2[Code2["DataLoss"] = 15] = "DataLoss";
    Code2[Code2["Unauthenticated"] = 16] = "Unauthenticated";
  })(Code || (Code = {}));

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/code-string.js
  function codeToString(value) {
    const name = Code[value];
    if (typeof name != "string") {
      return value.toString();
    }
    return name[0].toLowerCase() + name.substring(1).replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
  }
  var stringToCode;
  function codeFromString(value) {
    if (!stringToCode) {
      stringToCode = {};
      for (const value2 of Object.values(Code)) {
        if (typeof value2 == "string") {
          continue;
        }
        stringToCode[codeToString(value2)] = value2;
      }
    }
    return stringToCode[value];
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/connect-error.js
  var ConnectError = class _ConnectError extends Error {
    /**
     * Create a new ConnectError.
     * If no code is provided, code "unknown" is used.
     * Outgoing details are only relevant for the server side - a service may
     * raise an error with details, and it is up to the protocol implementation
     * to encode and send the details along with error.
     */
    constructor(message, code = Code.Unknown, metadata, outgoingDetails, cause) {
      super(createMessage(message, code));
      this.name = "ConnectError";
      Object.setPrototypeOf(this, new.target.prototype);
      this.rawMessage = message;
      this.code = code;
      this.metadata = new Headers(metadata !== null && metadata !== void 0 ? metadata : {});
      this.details = outgoingDetails !== null && outgoingDetails !== void 0 ? outgoingDetails : [];
      this.cause = cause;
    }
    /**
     * Convert any value - typically a caught error into a ConnectError,
     * following these rules:
     * - If the value is already a ConnectError, return it as is.
     * - If the value is an AbortError from the fetch API, return the message
     *   of the AbortError with code Canceled.
     * - For other Errors, return the error message with code Unknown by default.
     * - For other values, return the values String representation as a message,
     *   with the code Unknown by default.
     * The original value will be used for the "cause" property for the new
     * ConnectError.
     */
    static from(reason, code = Code.Unknown) {
      if (reason instanceof _ConnectError) {
        return reason;
      }
      if (reason instanceof Error) {
        if (reason.name == "AbortError") {
          return new _ConnectError(reason.message, Code.Canceled);
        }
        return new _ConnectError(reason.message, code, void 0, void 0, reason);
      }
      return new _ConnectError(String(reason), code, void 0, void 0, reason);
    }
    static [Symbol.hasInstance](v) {
      if (!(v instanceof Error)) {
        return false;
      }
      if (Object.getPrototypeOf(v) === _ConnectError.prototype) {
        return true;
      }
      return v.name === "ConnectError" && "code" in v && typeof v.code === "number" && "metadata" in v && "details" in v && Array.isArray(v.details) && "rawMessage" in v && typeof v.rawMessage == "string" && "cause" in v;
    }
    findDetails(typeOrRegistry) {
      const registry = "typeName" in typeOrRegistry ? {
        findMessage: (typeName) => typeName === typeOrRegistry.typeName ? typeOrRegistry : void 0
      } : typeOrRegistry;
      const details = [];
      for (const data of this.details) {
        if ("getType" in data) {
          if (registry.findMessage(data.getType().typeName)) {
            details.push(data);
          }
          continue;
        }
        const type = registry.findMessage(data.type);
        if (type) {
          try {
            details.push(type.fromBinary(data.value));
          } catch (_) {
          }
        }
      }
      return details;
    }
  };
  function createMessage(message, code) {
    return message.length ? `[${codeToString(code)}] ${message}` : `[${codeToString(code)}]`;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/http-headers.js
  function appendHeaders(...headers) {
    const h = new Headers();
    for (const e of headers) {
      e.forEach((value, key) => {
        h.append(key, value);
      });
    }
    return h;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/any-client.js
  function makeAnyClient(service, createMethod) {
    const client = {};
    for (const [localName, methodInfo] of Object.entries(service.methods)) {
      const method = createMethod(Object.assign(Object.assign({}, methodInfo), {
        localName,
        service
      }));
      if (method != null) {
        client[localName] = method;
      }
    }
    return client;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/compression.js
  var compressedFlag = 1;

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/envelope.js
  function createEnvelopeReadableStream(stream) {
    let reader;
    let buffer = new Uint8Array(0);
    function append(chunk) {
      const n = new Uint8Array(buffer.length + chunk.length);
      n.set(buffer);
      n.set(chunk, buffer.length);
      buffer = n;
    }
    return new ReadableStream({
      start() {
        reader = stream.getReader();
      },
      async pull(controller) {
        let header = void 0;
        for (; ; ) {
          if (header === void 0 && buffer.byteLength >= 5) {
            let length = 0;
            for (let i = 1; i < 5; i++) {
              length = (length << 8) + buffer[i];
            }
            header = { flags: buffer[0], length };
          }
          if (header !== void 0 && buffer.byteLength >= header.length + 5) {
            break;
          }
          const result = await reader.read();
          if (result.done) {
            break;
          }
          append(result.value);
        }
        if (header === void 0) {
          if (buffer.byteLength == 0) {
            controller.close();
            return;
          }
          controller.error(new ConnectError("premature end of stream", Code.DataLoss));
          return;
        }
        const data = buffer.subarray(5, 5 + header.length);
        buffer = buffer.subarray(5 + header.length);
        controller.enqueue({
          flags: header.flags,
          data
        });
      }
    });
  }
  function encodeEnvelope(flags, data) {
    const bytes = new Uint8Array(data.length + 5);
    bytes.set(data, 5);
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    v.setUint8(0, flags);
    v.setUint32(1, data.length);
    return bytes;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/async-iterable.js
  var __asyncValues = function(o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function() {
      return this;
    }, i);
    function verb(n) {
      i[n] = o[n] && function(v) {
        return new Promise(function(resolve, reject) {
          v = o[n](v), settle(resolve, reject, v.done, v.value);
        });
      };
    }
    function settle(resolve, reject, d, v) {
      Promise.resolve(v).then(function(v2) {
        resolve({ value: v2, done: d });
      }, reject);
    }
  };
  var __await = function(v) {
    return this instanceof __await ? (this.v = v, this) : new __await(v);
  };
  var __asyncGenerator = function(thisArg, _arguments, generator) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var g = generator.apply(thisArg, _arguments || []), i, q = [];
    return i = {}, verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function() {
      return this;
    }, i;
    function awaitReturn(f) {
      return function(v) {
        return Promise.resolve(v).then(f, reject);
      };
    }
    function verb(n, f) {
      if (g[n]) {
        i[n] = function(v) {
          return new Promise(function(a, b) {
            q.push([n, v, a, b]) > 1 || resume(n, v);
          });
        };
        if (f) i[n] = f(i[n]);
      }
    }
    function resume(n, v) {
      try {
        step(g[n](v));
      } catch (e) {
        settle(q[0][3], e);
      }
    }
    function step(r) {
      r.value instanceof __await ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r);
    }
    function fulfill(value) {
      resume("next", value);
    }
    function reject(value) {
      resume("throw", value);
    }
    function settle(f, v) {
      if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]);
    }
  };
  var __asyncDelegator = function(o) {
    var i, p;
    return i = {}, verb("next"), verb("throw", function(e) {
      throw e;
    }), verb("return"), i[Symbol.iterator] = function() {
      return this;
    }, i;
    function verb(n, f) {
      i[n] = o[n] ? function(v) {
        return (p = !p) ? { value: __await(o[n](v)), done: false } : f ? f(v) : v;
      } : f;
    }
  };
  function createAsyncIterable(items) {
    return __asyncGenerator(this, arguments, function* createAsyncIterable_1() {
      yield __await(yield* __asyncDelegator(__asyncValues(items)));
    });
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/promise-client.js
  var __asyncValues2 = function(o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function() {
      return this;
    }, i);
    function verb(n) {
      i[n] = o[n] && function(v) {
        return new Promise(function(resolve, reject) {
          v = o[n](v), settle(resolve, reject, v.done, v.value);
        });
      };
    }
    function settle(resolve, reject, d, v) {
      Promise.resolve(v).then(function(v2) {
        resolve({ value: v2, done: d });
      }, reject);
    }
  };
  var __await2 = function(v) {
    return this instanceof __await2 ? (this.v = v, this) : new __await2(v);
  };
  var __asyncDelegator2 = function(o) {
    var i, p;
    return i = {}, verb("next"), verb("throw", function(e) {
      throw e;
    }), verb("return"), i[Symbol.iterator] = function() {
      return this;
    }, i;
    function verb(n, f) {
      i[n] = o[n] ? function(v) {
        return (p = !p) ? { value: __await2(o[n](v)), done: false } : f ? f(v) : v;
      } : f;
    }
  };
  var __asyncGenerator2 = function(thisArg, _arguments, generator) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var g = generator.apply(thisArg, _arguments || []), i, q = [];
    return i = {}, verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function() {
      return this;
    }, i;
    function awaitReturn(f) {
      return function(v) {
        return Promise.resolve(v).then(f, reject);
      };
    }
    function verb(n, f) {
      if (g[n]) {
        i[n] = function(v) {
          return new Promise(function(a, b) {
            q.push([n, v, a, b]) > 1 || resume(n, v);
          });
        };
        if (f) i[n] = f(i[n]);
      }
    }
    function resume(n, v) {
      try {
        step(g[n](v));
      } catch (e) {
        settle(q[0][3], e);
      }
    }
    function step(r) {
      r.value instanceof __await2 ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r);
    }
    function fulfill(value) {
      resume("next", value);
    }
    function reject(value) {
      resume("throw", value);
    }
    function settle(f, v) {
      if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]);
    }
  };
  function createClient(service, transport) {
    return makeAnyClient(service, (method) => {
      switch (method.kind) {
        case MethodKind.Unary:
          return createUnaryFn(transport, service, method);
        case MethodKind.ServerStreaming:
          return createServerStreamingFn(transport, service, method);
        case MethodKind.ClientStreaming:
          return createClientStreamingFn(transport, service, method);
        case MethodKind.BiDiStreaming:
          return createBiDiStreamingFn(transport, service, method);
        default:
          return null;
      }
    });
  }
  function createUnaryFn(transport, service, method) {
    return async function(input, options) {
      var _a, _b;
      const response = await transport.unary(service, method, options === null || options === void 0 ? void 0 : options.signal, options === null || options === void 0 ? void 0 : options.timeoutMs, options === null || options === void 0 ? void 0 : options.headers, input, options === null || options === void 0 ? void 0 : options.contextValues);
      (_a = options === null || options === void 0 ? void 0 : options.onHeader) === null || _a === void 0 ? void 0 : _a.call(options, response.header);
      (_b = options === null || options === void 0 ? void 0 : options.onTrailer) === null || _b === void 0 ? void 0 : _b.call(options, response.trailer);
      return response.message;
    };
  }
  function createServerStreamingFn(transport, service, method) {
    return function(input, options) {
      return handleStreamResponse(transport.stream(service, method, options === null || options === void 0 ? void 0 : options.signal, options === null || options === void 0 ? void 0 : options.timeoutMs, options === null || options === void 0 ? void 0 : options.headers, createAsyncIterable([input]), options === null || options === void 0 ? void 0 : options.contextValues), options);
    };
  }
  function createClientStreamingFn(transport, service, method) {
    return async function(request, options) {
      var _a, e_1, _b, _c;
      var _d, _e;
      const response = await transport.stream(service, method, options === null || options === void 0 ? void 0 : options.signal, options === null || options === void 0 ? void 0 : options.timeoutMs, options === null || options === void 0 ? void 0 : options.headers, request, options === null || options === void 0 ? void 0 : options.contextValues);
      (_d = options === null || options === void 0 ? void 0 : options.onHeader) === null || _d === void 0 ? void 0 : _d.call(options, response.header);
      let singleMessage;
      let count = 0;
      try {
        for (var _f = true, _g = __asyncValues2(response.message), _h; _h = await _g.next(), _a = _h.done, !_a; _f = true) {
          _c = _h.value;
          _f = false;
          const message = _c;
          singleMessage = message;
          count++;
        }
      } catch (e_1_1) {
        e_1 = { error: e_1_1 };
      } finally {
        try {
          if (!_f && !_a && (_b = _g.return)) await _b.call(_g);
        } finally {
          if (e_1) throw e_1.error;
        }
      }
      if (!singleMessage) {
        throw new ConnectError("protocol error: missing response message", Code.Unimplemented);
      }
      if (count > 1) {
        throw new ConnectError("protocol error: received extra messages for client streaming method", Code.Unimplemented);
      }
      (_e = options === null || options === void 0 ? void 0 : options.onTrailer) === null || _e === void 0 ? void 0 : _e.call(options, response.trailer);
      return singleMessage;
    };
  }
  function createBiDiStreamingFn(transport, service, method) {
    return function(request, options) {
      return handleStreamResponse(transport.stream(service, method, options === null || options === void 0 ? void 0 : options.signal, options === null || options === void 0 ? void 0 : options.timeoutMs, options === null || options === void 0 ? void 0 : options.headers, request, options === null || options === void 0 ? void 0 : options.contextValues), options);
    };
  }
  function handleStreamResponse(stream, options) {
    const it = (function() {
      return __asyncGenerator2(this, arguments, function* () {
        var _a, _b;
        const response = yield __await2(stream);
        (_a = options === null || options === void 0 ? void 0 : options.onHeader) === null || _a === void 0 ? void 0 : _a.call(options, response.header);
        yield __await2(yield* __asyncDelegator2(__asyncValues2(response.message)));
        (_b = options === null || options === void 0 ? void 0 : options.onTrailer) === null || _b === void 0 ? void 0 : _b.call(options, response.trailer);
      });
    })()[Symbol.asyncIterator]();
    return {
      [Symbol.asyncIterator]: () => ({
        next: () => it.next()
      })
    };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/signals.js
  function createLinkedAbortController(...signals) {
    const controller = new AbortController();
    const sa = signals.filter((s) => s !== void 0).concat(controller.signal);
    for (const signal of sa) {
      if (signal.aborted) {
        onAbort.apply(signal);
        break;
      }
      signal.addEventListener("abort", onAbort);
    }
    function onAbort() {
      if (!controller.signal.aborted) {
        controller.abort(getAbortSignalReason(this));
      }
      for (const signal of sa) {
        signal.removeEventListener("abort", onAbort);
      }
    }
    return controller;
  }
  function createDeadlineSignal(timeoutMs) {
    const controller = new AbortController();
    const listener = () => {
      controller.abort(new ConnectError("the operation timed out", Code.DeadlineExceeded));
    };
    let timeoutId;
    if (timeoutMs !== void 0) {
      if (timeoutMs <= 0)
        listener();
      else
        timeoutId = setTimeout(listener, timeoutMs);
    }
    return {
      signal: controller.signal,
      cleanup: () => clearTimeout(timeoutId)
    };
  }
  function getAbortSignalReason(signal) {
    if (!signal.aborted) {
      return void 0;
    }
    if (signal.reason !== void 0) {
      return signal.reason;
    }
    const e = new Error("This operation was aborted");
    e.name = "AbortError";
    return e;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/context-values.js
  function createContextValues() {
    return {
      get(key) {
        return key.id in this ? this[key.id] : key.defaultValue;
      },
      set(key, value) {
        this[key.id] = value;
        return this;
      },
      delete(key) {
        delete this[key.id];
        return this;
      }
    };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/create-method-url.js
  function createMethodUrl(baseUrl, service, method) {
    const s = typeof service == "string" ? service : service.typeName;
    const m = typeof method == "string" ? method : method.name;
    return baseUrl.toString().replace(/\/?$/, `/${s}/${m}`);
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/normalize.js
  function normalize(type, message) {
    return message instanceof type ? message : new type(message);
  }
  function normalizeIterable(messageType, input) {
    function transform(result) {
      if (result.done === true) {
        return result;
      }
      return {
        done: result.done,
        value: normalize(messageType, result.value)
      };
    }
    return {
      [Symbol.asyncIterator]() {
        const it = input[Symbol.asyncIterator]();
        const res = {
          next: () => it.next().then(transform)
        };
        if (it.throw !== void 0) {
          res.throw = (e) => it.throw(e).then(transform);
        }
        if (it.return !== void 0) {
          res.return = (v) => it.return(v).then(transform);
        }
        return res;
      }
    };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/interceptor.js
  function applyInterceptors(next, interceptors) {
    var _a;
    return (_a = interceptors === null || interceptors === void 0 ? void 0 : interceptors.concat().reverse().reduce(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      (n, i) => i(n),
      next
    )) !== null && _a !== void 0 ? _a : next;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/serialization.js
  function getJsonOptions(options) {
    var _a;
    const o = Object.assign({}, options);
    (_a = o.ignoreUnknownFields) !== null && _a !== void 0 ? _a : o.ignoreUnknownFields = true;
    return o;
  }
  function createClientMethodSerializers(method, useBinaryFormat, jsonOptions, binaryOptions) {
    const input = useBinaryFormat ? createBinarySerialization(method.I, binaryOptions) : createJsonSerialization(method.I, jsonOptions);
    const output = useBinaryFormat ? createBinarySerialization(method.O, binaryOptions) : createJsonSerialization(method.O, jsonOptions);
    return { parse: output.parse, serialize: input.serialize };
  }
  function createBinarySerialization(messageType, options) {
    return {
      parse(data) {
        try {
          return messageType.fromBinary(data, options);
        } catch (e) {
          const m = e instanceof Error ? e.message : String(e);
          throw new ConnectError(`parse binary: ${m}`, Code.Internal);
        }
      },
      serialize(data) {
        try {
          return data.toBinary(options);
        } catch (e) {
          const m = e instanceof Error ? e.message : String(e);
          throw new ConnectError(`serialize binary: ${m}`, Code.Internal);
        }
      }
    };
  }
  function createJsonSerialization(messageType, options) {
    var _a, _b;
    const textEncoder = (_a = options === null || options === void 0 ? void 0 : options.textEncoder) !== null && _a !== void 0 ? _a : new TextEncoder();
    const textDecoder = (_b = options === null || options === void 0 ? void 0 : options.textDecoder) !== null && _b !== void 0 ? _b : new TextDecoder();
    const o = getJsonOptions(options);
    return {
      parse(data) {
        try {
          const json = textDecoder.decode(data);
          return messageType.fromJsonString(json, o);
        } catch (e) {
          throw ConnectError.from(e, Code.InvalidArgument);
        }
      },
      serialize(data) {
        try {
          const json = data.toJsonString(o);
          return textEncoder.encode(json);
        } catch (e) {
          throw ConnectError.from(e, Code.Internal);
        }
      }
    };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/content-type.js
  var contentTypeRegExp = /^application\/(connect\+)?(?:(json)(?:; ?charset=utf-?8)?|(proto))$/i;
  var contentTypeUnaryProto = "application/proto";
  var contentTypeUnaryJson = "application/json";
  var contentTypeStreamProto = "application/connect+proto";
  var contentTypeStreamJson = "application/connect+json";
  function parseContentType(contentType) {
    const match = contentType === null || contentType === void 0 ? void 0 : contentType.match(contentTypeRegExp);
    if (!match) {
      return void 0;
    }
    const stream = !!match[1];
    const binary = !!match[3];
    return { stream, binary };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/error-json.js
  function errorFromJson(jsonValue, metadata, fallback2) {
    var _a;
    if (metadata) {
      new Headers(metadata).forEach((value, key) => fallback2.metadata.append(key, value));
    }
    if (typeof jsonValue !== "object" || jsonValue == null || Array.isArray(jsonValue)) {
      throw fallback2;
    }
    let code = fallback2.code;
    if ("code" in jsonValue && typeof jsonValue.code === "string") {
      code = (_a = codeFromString(jsonValue.code)) !== null && _a !== void 0 ? _a : code;
    }
    const message = jsonValue.message;
    if (message != null && typeof message !== "string") {
      throw fallback2;
    }
    const error = new ConnectError(message !== null && message !== void 0 ? message : "", code, metadata);
    if ("details" in jsonValue && Array.isArray(jsonValue.details)) {
      for (const detail of jsonValue.details) {
        if (detail === null || typeof detail != "object" || Array.isArray(detail) || typeof detail.type != "string" || typeof detail.value != "string") {
          throw fallback2;
        }
        try {
          error.details.push({
            type: detail.type,
            value: protoBase64.dec(detail.value),
            debug: detail.debug
          });
        } catch (e) {
          throw fallback2;
        }
      }
    }
    return error;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/end-stream.js
  var endStreamFlag = 2;
  function endStreamFromJson(data) {
    const parseErr = new ConnectError("invalid end stream", Code.Unknown);
    let jsonValue;
    try {
      jsonValue = JSON.parse(typeof data == "string" ? data : new TextDecoder().decode(data));
    } catch (e) {
      throw parseErr;
    }
    if (typeof jsonValue != "object" || jsonValue == null || Array.isArray(jsonValue)) {
      throw parseErr;
    }
    const metadata = new Headers();
    if ("metadata" in jsonValue) {
      if (typeof jsonValue.metadata != "object" || jsonValue.metadata == null || Array.isArray(jsonValue.metadata)) {
        throw parseErr;
      }
      for (const [key, values] of Object.entries(jsonValue.metadata)) {
        if (!Array.isArray(values) || values.some((value) => typeof value != "string")) {
          throw parseErr;
        }
        for (const value of values) {
          metadata.append(key, value);
        }
      }
    }
    const error = "error" in jsonValue && jsonValue.error != null ? errorFromJson(jsonValue.error, metadata, parseErr) : void 0;
    return { metadata, error };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/headers.js
  var headerContentType = "Content-Type";
  var headerUnaryContentLength = "Content-Length";
  var headerUnaryEncoding = "Content-Encoding";
  var headerUnaryAcceptEncoding = "Accept-Encoding";
  var headerTimeout = "Connect-Timeout-Ms";
  var headerProtocolVersion = "Connect-Protocol-Version";
  var headerUserAgent = "User-Agent";

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/http-status.js
  function codeFromHttpStatus(httpStatus) {
    switch (httpStatus) {
      case 400:
        return Code.Internal;
      case 401:
        return Code.Unauthenticated;
      case 403:
        return Code.PermissionDenied;
      case 404:
        return Code.Unimplemented;
      case 429:
        return Code.Unavailable;
      case 502:
        return Code.Unavailable;
      case 503:
        return Code.Unavailable;
      case 504:
        return Code.Unavailable;
      default:
        return Code.Unknown;
    }
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/trailer-mux.js
  function trailerDemux(header) {
    const h = new Headers(), t = new Headers();
    header.forEach((value, key) => {
      if (key.toLowerCase().startsWith("trailer-")) {
        t.append(key.substring(8), value);
      } else {
        h.append(key, value);
      }
    });
    return [h, t];
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/version.js
  var protocolVersion = "1";

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/request-header.js
  function requestHeader(methodKind, useBinaryFormat, timeoutMs, userProvidedHeaders, setUserAgent) {
    const result = new Headers(userProvidedHeaders !== null && userProvidedHeaders !== void 0 ? userProvidedHeaders : {});
    if (timeoutMs !== void 0) {
      result.set(headerTimeout, `${timeoutMs}`);
    }
    result.set(headerContentType, methodKind == MethodKind.Unary ? useBinaryFormat ? contentTypeUnaryProto : contentTypeUnaryJson : useBinaryFormat ? contentTypeStreamProto : contentTypeStreamJson);
    result.set(headerProtocolVersion, protocolVersion);
    if (setUserAgent && !result.has(headerUserAgent)) {
      result.set(headerUserAgent, "connect-es/1.7.0");
    }
    return result;
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/validate-response.js
  function validateResponse(methodKind, useBinaryFormat, status, headers) {
    const mimeType = headers.get(headerContentType);
    const parsedType = parseContentType(mimeType);
    if (status !== 200) {
      const errorFromStatus = new ConnectError(`HTTP ${status}`, codeFromHttpStatus(status), headers);
      if (methodKind == MethodKind.Unary && parsedType && !parsedType.binary) {
        return { isUnaryError: true, unaryError: errorFromStatus };
      }
      throw errorFromStatus;
    }
    const allowedContentType = {
      binary: useBinaryFormat,
      stream: methodKind !== MethodKind.Unary
    };
    if ((parsedType === null || parsedType === void 0 ? void 0 : parsedType.binary) !== allowedContentType.binary || parsedType.stream !== allowedContentType.stream) {
      throw new ConnectError(`unsupported content type ${mimeType}`, parsedType === void 0 ? Code.Unknown : Code.Internal, headers);
    }
    return { isUnaryError: false };
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol-connect/get-request.js
  var contentTypePrefix = "application/";
  function encodeMessageForUrl(message, useBase64) {
    if (useBase64) {
      return protoBase64.enc(message).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } else {
      return encodeURIComponent(new TextDecoder().decode(message));
    }
  }
  function transformConnectPostToGetRequest(request, message, useBase64) {
    let query = `?connect=v${protocolVersion}`;
    const contentType = request.header.get(headerContentType);
    if ((contentType === null || contentType === void 0 ? void 0 : contentType.indexOf(contentTypePrefix)) === 0) {
      query += "&encoding=" + encodeURIComponent(contentType.slice(contentTypePrefix.length));
    }
    const compression = request.header.get(headerUnaryEncoding);
    if (compression !== null && compression !== "identity") {
      query += "&compression=" + encodeURIComponent(compression);
      useBase64 = true;
    }
    if (useBase64) {
      query += "&base64=1";
    }
    query += "&message=" + encodeMessageForUrl(message, useBase64);
    const url = request.url + query;
    const header = new Headers(request.header);
    [
      headerProtocolVersion,
      headerContentType,
      headerUnaryContentLength,
      headerUnaryEncoding,
      headerUnaryAcceptEncoding
    ].forEach((h) => header.delete(h));
    return Object.assign(Object.assign({}, request), {
      init: Object.assign(Object.assign({}, request.init), { method: "GET" }),
      url,
      header
    });
  }

  // node_modules/.pnpm/@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1/node_modules/@connectrpc/connect/dist/esm/protocol/run-call.js
  function runUnaryCall(opt) {
    const next = applyInterceptors(opt.next, opt.interceptors);
    const [signal, abort, done] = setupSignal(opt);
    const req = Object.assign(Object.assign({}, opt.req), { message: normalize(opt.req.method.I, opt.req.message), signal });
    return next(req).then((res) => {
      done();
      return res;
    }, abort);
  }
  function runStreamingCall(opt) {
    const next = applyInterceptors(opt.next, opt.interceptors);
    const [signal, abort, done] = setupSignal(opt);
    const req = Object.assign(Object.assign({}, opt.req), { message: normalizeIterable(opt.req.method.I, opt.req.message), signal });
    let doneCalled = false;
    signal.addEventListener("abort", function() {
      var _a, _b;
      const it = opt.req.message[Symbol.asyncIterator]();
      if (!doneCalled) {
        (_a = it.throw) === null || _a === void 0 ? void 0 : _a.call(it, this.reason).catch(() => {
        });
      }
      (_b = it.return) === null || _b === void 0 ? void 0 : _b.call(it).catch(() => {
      });
    });
    return next(req).then((res) => {
      return Object.assign(Object.assign({}, res), { message: {
        [Symbol.asyncIterator]() {
          const it = res.message[Symbol.asyncIterator]();
          return {
            next() {
              return it.next().then((r) => {
                if (r.done == true) {
                  doneCalled = true;
                  done();
                }
                return r;
              }, abort);
            }
            // We deliberately omit throw/return.
          };
        }
      } });
    }, abort);
  }
  function setupSignal(opt) {
    const { signal, cleanup } = createDeadlineSignal(opt.timeoutMs);
    const controller = createLinkedAbortController(opt.signal, signal);
    return [
      controller.signal,
      function abort(reason) {
        const e = ConnectError.from(signal.aborted ? getAbortSignalReason(signal) : reason);
        controller.abort(e);
        cleanup();
        return Promise.reject(e);
      },
      function done() {
        cleanup();
        controller.abort();
      }
    ];
  }

  // node_modules/.pnpm/@connectrpc+connect-web@1.7.0_@bufbuild+protobuf@1.10.1_@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1_/node_modules/@connectrpc/connect-web/dist/esm/assert-fetch-api.js
  function assertFetchApi() {
    try {
      new Headers();
    } catch (_) {
      throw new Error("connect-web requires the fetch API. Are you running on an old version of Node.js? Node.js is not supported in Connect for Web - please stay tuned for Connect for Node.");
    }
  }

  // node_modules/.pnpm/@connectrpc+connect-web@1.7.0_@bufbuild+protobuf@1.10.1_@connectrpc+connect@1.7.0_@bufbuild+protobuf@1.10.1_/node_modules/@connectrpc/connect-web/dist/esm/connect-transport.js
  var __await3 = function(v) {
    return this instanceof __await3 ? (this.v = v, this) : new __await3(v);
  };
  var __asyncGenerator3 = function(thisArg, _arguments, generator) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var g = generator.apply(thisArg, _arguments || []), i, q = [];
    return i = {}, verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function() {
      return this;
    }, i;
    function awaitReturn(f) {
      return function(v) {
        return Promise.resolve(v).then(f, reject);
      };
    }
    function verb(n, f) {
      if (g[n]) {
        i[n] = function(v) {
          return new Promise(function(a, b) {
            q.push([n, v, a, b]) > 1 || resume(n, v);
          });
        };
        if (f) i[n] = f(i[n]);
      }
    }
    function resume(n, v) {
      try {
        step(g[n](v));
      } catch (e) {
        settle(q[0][3], e);
      }
    }
    function step(r) {
      r.value instanceof __await3 ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r);
    }
    function fulfill(value) {
      resume("next", value);
    }
    function reject(value) {
      resume("throw", value);
    }
    function settle(f, v) {
      if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]);
    }
  };
  function createConnectTransport(options) {
    var _a;
    assertFetchApi();
    const useBinaryFormat = (_a = options.useBinaryFormat) !== null && _a !== void 0 ? _a : false;
    return {
      async unary(service, method, signal, timeoutMs, header, message, contextValues) {
        var _a2;
        const { serialize, parse } = createClientMethodSerializers(method, useBinaryFormat, options.jsonOptions, options.binaryOptions);
        timeoutMs = timeoutMs === void 0 ? options.defaultTimeoutMs : timeoutMs <= 0 ? void 0 : timeoutMs;
        return await runUnaryCall({
          interceptors: options.interceptors,
          signal,
          timeoutMs,
          req: {
            stream: false,
            service,
            method,
            url: createMethodUrl(options.baseUrl, service, method),
            init: {
              method: "POST",
              credentials: (_a2 = options.credentials) !== null && _a2 !== void 0 ? _a2 : "same-origin",
              redirect: "error",
              mode: "cors"
            },
            header: requestHeader(method.kind, useBinaryFormat, timeoutMs, header, false),
            contextValues: contextValues !== null && contextValues !== void 0 ? contextValues : createContextValues(),
            message
          },
          next: async (req) => {
            var _a3;
            const useGet = options.useHttpGet === true && method.idempotency === MethodIdempotency.NoSideEffects;
            let body = null;
            if (useGet) {
              req = transformConnectPostToGetRequest(req, serialize(req.message), useBinaryFormat);
            } else {
              body = serialize(req.message);
            }
            const fetch2 = (_a3 = options.fetch) !== null && _a3 !== void 0 ? _a3 : globalThis.fetch;
            const response = await fetch2(req.url, Object.assign(Object.assign({}, req.init), { headers: req.header, signal: req.signal, body }));
            const { isUnaryError, unaryError } = validateResponse(method.kind, useBinaryFormat, response.status, response.headers);
            if (isUnaryError) {
              throw errorFromJson(await response.json(), appendHeaders(...trailerDemux(response.headers)), unaryError);
            }
            const [demuxedHeader, demuxedTrailer] = trailerDemux(response.headers);
            return {
              stream: false,
              service,
              method,
              header: demuxedHeader,
              message: useBinaryFormat ? parse(new Uint8Array(await response.arrayBuffer())) : method.O.fromJson(await response.json(), getJsonOptions(options.jsonOptions)),
              trailer: demuxedTrailer
            };
          }
        });
      },
      async stream(service, method, signal, timeoutMs, header, input, contextValues) {
        var _a2;
        const { serialize, parse } = createClientMethodSerializers(method, useBinaryFormat, options.jsonOptions, options.binaryOptions);
        function parseResponseBody(body, trailerTarget, header2, signal2) {
          return __asyncGenerator3(this, arguments, function* parseResponseBody_1() {
            const reader = createEnvelopeReadableStream(body).getReader();
            let endStreamReceived = false;
            for (; ; ) {
              const result = yield __await3(reader.read());
              if (result.done) {
                break;
              }
              const { flags, data } = result.value;
              if ((flags & compressedFlag) === compressedFlag) {
                throw new ConnectError(`protocol error: received unsupported compressed output`, Code.Internal);
              }
              if ((flags & endStreamFlag) === endStreamFlag) {
                endStreamReceived = true;
                const endStream = endStreamFromJson(data);
                if (endStream.error) {
                  const error = endStream.error;
                  header2.forEach((value, key) => {
                    error.metadata.append(key, value);
                  });
                  throw error;
                }
                endStream.metadata.forEach((value, key) => trailerTarget.set(key, value));
                continue;
              }
              yield yield __await3(parse(data));
            }
            if ("throwIfAborted" in signal2) {
              signal2.throwIfAborted();
            }
            if (!endStreamReceived) {
              throw "missing EndStreamResponse";
            }
          });
        }
        async function createRequestBody(input2) {
          if (method.kind != MethodKind.ServerStreaming) {
            throw "The fetch API does not support streaming request bodies";
          }
          const r = await input2[Symbol.asyncIterator]().next();
          if (r.done == true) {
            throw "missing request message";
          }
          return encodeEnvelope(0, serialize(r.value));
        }
        timeoutMs = timeoutMs === void 0 ? options.defaultTimeoutMs : timeoutMs <= 0 ? void 0 : timeoutMs;
        return await runStreamingCall({
          interceptors: options.interceptors,
          timeoutMs,
          signal,
          req: {
            stream: true,
            service,
            method,
            url: createMethodUrl(options.baseUrl, service, method),
            init: {
              method: "POST",
              credentials: (_a2 = options.credentials) !== null && _a2 !== void 0 ? _a2 : "same-origin",
              redirect: "error",
              mode: "cors"
            },
            header: requestHeader(method.kind, useBinaryFormat, timeoutMs, header, false),
            contextValues: contextValues !== null && contextValues !== void 0 ? contextValues : createContextValues(),
            message: input
          },
          next: async (req) => {
            var _a3;
            const fetch2 = (_a3 = options.fetch) !== null && _a3 !== void 0 ? _a3 : globalThis.fetch;
            const fRes = await fetch2(req.url, Object.assign(Object.assign({}, req.init), { headers: req.header, signal: req.signal, body: await createRequestBody(req.message) }));
            validateResponse(method.kind, useBinaryFormat, fRes.status, fRes.headers);
            if (fRes.body === null) {
              throw "missing response body";
            }
            const trailer = new Headers();
            const res = Object.assign(Object.assign({}, req), { header: fRes.headers, trailer, message: parseResponseBody(fRes.body, trailer, fRes.headers, req.signal) });
            return res;
          }
        });
      }
    };
  }

  // node_modules/.pnpm/@alaikis+translation-sdk@1.7.1_@bufbuild+protobuf@1.10.1/node_modules/@alaikis/translation-sdk/translation-client.js
  var extendStatics = function(d, b) {
    extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b2) {
      d2.__proto__ = b2;
    } || function(d2, b2) {
      for (var p in b2) if (Object.prototype.hasOwnProperty.call(b2, p)) d2[p] = b2[p];
    };
    return extendStatics(d, b);
  };
  function __extends(d, b) {
    if (typeof b !== "function" && b !== null)
      throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
    extendStatics(d, b);
    function __() {
      this.constructor = d;
    }
    d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
  }
  var __assign = function() {
    __assign = Object.assign || function __assign2(t) {
      for (var s, i = 1, n = arguments.length; i < n; i++) {
        s = arguments[i];
        for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
      }
      return t;
    };
    return __assign.apply(this, arguments);
  };
  function __awaiter(thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P ? value : new P(function(resolve) {
        resolve(value);
      });
    }
    return new (P || (P = Promise))(function(resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  }
  function __generator(thisArg, body) {
    var _ = { label: 0, sent: function() {
      if (t[0] & 1) throw t[1];
      return t[1];
    }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() {
      return this;
    }), g;
    function verb(n) {
      return function(v) {
        return step([n, v]);
      };
    }
    function step(op) {
      if (f) throw new TypeError("Generator is already executing.");
      while (g && (g = 0, op[0] && (_ = 0)), _) try {
        if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
        if (y = 0, t) op = [op[0] & 2, t.value];
        switch (op[0]) {
          case 0:
          case 1:
            t = op;
            break;
          case 4:
            _.label++;
            return { value: op[1], done: false };
          case 5:
            _.label++;
            y = op[1];
            op = [0];
            continue;
          case 7:
            op = _.ops.pop();
            _.trys.pop();
            continue;
          default:
            if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) {
              _ = 0;
              continue;
            }
            if (op[0] === 3 && (!t || op[1] > t[0] && op[1] < t[3])) {
              _.label = op[1];
              break;
            }
            if (op[0] === 6 && _.label < t[1]) {
              _.label = t[1];
              t = op;
              break;
            }
            if (t && _.label < t[2]) {
              _.label = t[2];
              _.ops.push(op);
              break;
            }
            if (t[2]) _.ops.pop();
            _.trys.pop();
            continue;
        }
        op = body.call(thisArg, _);
      } catch (e) {
        op = [6, e];
        y = 0;
      } finally {
        f = t = 0;
      }
      if (op[0] & 5) throw op[1];
      return { value: op[0] ? op[1] : void 0, done: true };
    }
  }
  function __values2(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
      next: function() {
        if (o && i >= o.length) o = void 0;
        return { value: o && o[i++], done: !o };
      }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
  }
  function __spreadArray(to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
      if (ar || !(i in from)) {
        if (!ar) ar = Array.prototype.slice.call(from, 0, i);
        ar[i] = from[i];
      }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
  }
  function __asyncValues3(o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values2 === "function" ? __values2(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function() {
      return this;
    }, i);
    function verb(n) {
      i[n] = o[n] && function(v) {
        return new Promise(function(resolve, reject) {
          v = o[n](v), settle(resolve, reject, v.done, v.value);
        });
      };
    }
    function settle(resolve, reject, d, v) {
      Promise.resolve(v).then(function(v2) {
        resolve({ value: v2, done: d });
      }, reject);
    }
  }
  var GetSenseTranslateRequest = (
    /** @class */
    (function(_super) {
      __extends(GetSenseTranslateRequest2, _super);
      function GetSenseTranslateRequest2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.senseId = "";
        _this.page = 0;
        _this.pageSize = 0;
        _this.fromLang = "";
        _this.toLang = "";
        proto3.util.initPartial(data, _this);
        return _this;
      }
      GetSenseTranslateRequest2.fromBinary = function(bytes, options) {
        return new GetSenseTranslateRequest2().fromBinary(bytes, options);
      };
      GetSenseTranslateRequest2.fromJson = function(jsonValue, options) {
        return new GetSenseTranslateRequest2().fromJson(jsonValue, options);
      };
      GetSenseTranslateRequest2.fromJsonString = function(jsonString, options) {
        return new GetSenseTranslateRequest2().fromJsonString(jsonString, options);
      };
      GetSenseTranslateRequest2.equals = function(a, b) {
        return proto3.util.equals(GetSenseTranslateRequest2, a, b);
      };
      GetSenseTranslateRequest2.runtime = proto3;
      GetSenseTranslateRequest2.typeName = "translation.GetSenseTranslateRequest";
      GetSenseTranslateRequest2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "sense_id",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          { no: 2, name: "fingerprint", kind: "scalar", T: 9, opt: true },
          {
            no: 3,
            name: "page",
            kind: "scalar",
            T: 5
            /* ScalarType.INT32 */
          },
          {
            no: 4,
            name: "page_size",
            kind: "scalar",
            T: 5
            /* ScalarType.INT32 */
          },
          {
            no: 5,
            name: "from_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 6,
            name: "to_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          }
        ];
      });
      return GetSenseTranslateRequest2;
    })(Message)
  );
  (function(_super) {
    __extends(TranslateRecord, _super);
    function TranslateRecord(data) {
      var _this = Reflect.construct(_super, arguments, this.constructor) || this;
      _this.text = "";
      _this.translate = "";
      proto3.util.initPartial(data, _this);
      return _this;
    }
    TranslateRecord.fromBinary = function(bytes, options) {
      return new TranslateRecord().fromBinary(bytes, options);
    };
    TranslateRecord.fromJson = function(jsonValue, options) {
      return new TranslateRecord().fromJson(jsonValue, options);
    };
    TranslateRecord.fromJsonString = function(jsonString, options) {
      return new TranslateRecord().fromJsonString(jsonString, options);
    };
    TranslateRecord.equals = function(a, b) {
      return proto3.util.equals(TranslateRecord, a, b);
    };
    TranslateRecord.runtime = proto3;
    TranslateRecord.typeName = "translation.TranslateRecord";
    TranslateRecord.fields = proto3.util.newFieldList(function() {
      return [
        {
          no: 1,
          name: "text",
          kind: "scalar",
          T: 9
          /* ScalarType.STRING */
        },
        {
          no: 2,
          name: "translate",
          kind: "scalar",
          T: 9
          /* ScalarType.STRING */
        }
      ];
    });
    return TranslateRecord;
  })(Message);
  var GetSenseTranslateResponse = (
    /** @class */
    (function(_super) {
      __extends(GetSenseTranslateResponse2, _super);
      function GetSenseTranslateResponse2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.common = {};
        _this.special = {};
        _this.page = 0;
        _this.pageSize = 0;
        _this.total = protoInt64.zero;
        _this.totalPages = protoInt64.zero;
        _this.specialTotal = protoInt64.zero;
        proto3.util.initPartial(data, _this);
        return _this;
      }
      GetSenseTranslateResponse2.fromBinary = function(bytes, options) {
        return new GetSenseTranslateResponse2().fromBinary(bytes, options);
      };
      GetSenseTranslateResponse2.fromJson = function(jsonValue, options) {
        return new GetSenseTranslateResponse2().fromJson(jsonValue, options);
      };
      GetSenseTranslateResponse2.fromJsonString = function(jsonString, options) {
        return new GetSenseTranslateResponse2().fromJsonString(jsonString, options);
      };
      GetSenseTranslateResponse2.equals = function(a, b) {
        return proto3.util.equals(GetSenseTranslateResponse2, a, b);
      };
      GetSenseTranslateResponse2.runtime = proto3;
      GetSenseTranslateResponse2.typeName = "translation.GetSenseTranslateResponse";
      GetSenseTranslateResponse2.fields = proto3.util.newFieldList(function() {
        return [
          { no: 1, name: "common", kind: "map", K: 9, V: {
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          } },
          { no: 2, name: "special", kind: "map", K: 9, V: {
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          } },
          {
            no: 3,
            name: "page",
            kind: "scalar",
            T: 5
            /* ScalarType.INT32 */
          },
          {
            no: 4,
            name: "page_size",
            kind: "scalar",
            T: 5
            /* ScalarType.INT32 */
          },
          {
            no: 5,
            name: "total",
            kind: "scalar",
            T: 3
            /* ScalarType.INT64 */
          },
          {
            no: 6,
            name: "total_pages",
            kind: "scalar",
            T: 3
            /* ScalarType.INT64 */
          },
          {
            no: 7,
            name: "special_total",
            kind: "scalar",
            T: 3
            /* ScalarType.INT64 */
          }
        ];
      });
      return GetSenseTranslateResponse2;
    })(Message)
  );
  var TextRequest = (
    /** @class */
    (function(_super) {
      __extends(TextRequest2, _super);
      function TextRequest2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.text = "";
        proto3.util.initPartial(data, _this);
        return _this;
      }
      TextRequest2.fromBinary = function(bytes, options) {
        return new TextRequest2().fromBinary(bytes, options);
      };
      TextRequest2.fromJson = function(jsonValue, options) {
        return new TextRequest2().fromJson(jsonValue, options);
      };
      TextRequest2.fromJsonString = function(jsonString, options) {
        return new TextRequest2().fromJsonString(jsonString, options);
      };
      TextRequest2.equals = function(a, b) {
        return proto3.util.equals(TextRequest2, a, b);
      };
      TextRequest2.runtime = proto3;
      TextRequest2.typeName = "translation.TextRequest";
      TextRequest2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "text",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          { no: 2, name: "from_lang", kind: "scalar", T: 9, opt: true }
        ];
      });
      return TextRequest2;
    })(Message)
  );
  var TranslateStreamRequest = (
    /** @class */
    (function(_super) {
      __extends(TranslateStreamRequest2, _super);
      function TranslateStreamRequest2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.text = "";
        _this.senseId = "";
        _this.fingerprint = "";
        _this.fromLang = "";
        _this.toLang = "";
        _this.srcLang = "";
        _this.dstLang = "";
        _this.texts = [];
        proto3.util.initPartial(data, _this);
        return _this;
      }
      TranslateStreamRequest2.fromBinary = function(bytes, options) {
        return new TranslateStreamRequest2().fromBinary(bytes, options);
      };
      TranslateStreamRequest2.fromJson = function(jsonValue, options) {
        return new TranslateStreamRequest2().fromJson(jsonValue, options);
      };
      TranslateStreamRequest2.fromJsonString = function(jsonString, options) {
        return new TranslateStreamRequest2().fromJsonString(jsonString, options);
      };
      TranslateStreamRequest2.equals = function(a, b) {
        return proto3.util.equals(TranslateStreamRequest2, a, b);
      };
      TranslateStreamRequest2.runtime = proto3;
      TranslateStreamRequest2.typeName = "translation.TranslateStreamRequest";
      TranslateStreamRequest2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "text",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 2,
            name: "sense_id",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 3,
            name: "fingerprint",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 4,
            name: "from_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 5,
            name: "to_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 6,
            name: "src_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 7,
            name: "dst_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          { no: 8, name: "request_id", kind: "scalar", T: 9, opt: true },
          { no: 9, name: "persistent", kind: "scalar", T: 8, opt: true },
          { no: 10, name: "is_correction", kind: "scalar", T: 8, opt: true },
          { no: 11, name: "corrected_translation", kind: "scalar", T: 9, opt: true },
          { no: 12, name: "texts", kind: "message", T: TextRequest, repeated: true }
        ];
      });
      return TranslateStreamRequest2;
    })(Message)
  );
  var TranslateStreamResponse = (
    /** @class */
    (function(_super) {
      __extends(TranslateStreamResponse2, _super);
      function TranslateStreamResponse2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.originalText = "";
        _this.translation = {};
        _this.timestamp = protoInt64.zero;
        _this.finished = false;
        _this.batchIndex = 0;
        proto3.util.initPartial(data, _this);
        return _this;
      }
      TranslateStreamResponse2.fromBinary = function(bytes, options) {
        return new TranslateStreamResponse2().fromBinary(bytes, options);
      };
      TranslateStreamResponse2.fromJson = function(jsonValue, options) {
        return new TranslateStreamResponse2().fromJson(jsonValue, options);
      };
      TranslateStreamResponse2.fromJsonString = function(jsonString, options) {
        return new TranslateStreamResponse2().fromJsonString(jsonString, options);
      };
      TranslateStreamResponse2.equals = function(a, b) {
        return proto3.util.equals(TranslateStreamResponse2, a, b);
      };
      TranslateStreamResponse2.runtime = proto3;
      TranslateStreamResponse2.typeName = "translation.TranslateStreamResponse";
      TranslateStreamResponse2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "original_text",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          { no: 2, name: "translation", kind: "map", K: 9, V: {
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          } },
          {
            no: 3,
            name: "timestamp",
            kind: "scalar",
            T: 3
            /* ScalarType.INT64 */
          },
          {
            no: 4,
            name: "finished",
            kind: "scalar",
            T: 8
            /* ScalarType.BOOL */
          },
          {
            no: 5,
            name: "batch_index",
            kind: "scalar",
            T: 5
            /* ScalarType.INT32 */
          },
          { no: 6, name: "request_id", kind: "scalar", T: 9, opt: true },
          { no: 7, name: "src_lang", kind: "scalar", T: 9, opt: true },
          { no: 8, name: "dst_lang", kind: "scalar", T: 9, opt: true }
        ];
      });
      return TranslateStreamResponse2;
    })(Message)
  );
  var LLMTranslateRequest = (
    /** @class */
    (function(_super) {
      __extends(LLMTranslateRequest2, _super);
      function LLMTranslateRequest2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.text = "";
        _this.fromLang = "";
        _this.toLang = "";
        _this.senseId = "";
        _this.fingerprint = "";
        proto3.util.initPartial(data, _this);
        return _this;
      }
      LLMTranslateRequest2.fromBinary = function(bytes, options) {
        return new LLMTranslateRequest2().fromBinary(bytes, options);
      };
      LLMTranslateRequest2.fromJson = function(jsonValue, options) {
        return new LLMTranslateRequest2().fromJson(jsonValue, options);
      };
      LLMTranslateRequest2.fromJsonString = function(jsonString, options) {
        return new LLMTranslateRequest2().fromJsonString(jsonString, options);
      };
      LLMTranslateRequest2.equals = function(a, b) {
        return proto3.util.equals(LLMTranslateRequest2, a, b);
      };
      LLMTranslateRequest2.runtime = proto3;
      LLMTranslateRequest2.typeName = "translation.LLMTranslateRequest";
      LLMTranslateRequest2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "text",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 2,
            name: "from_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 3,
            name: "to_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 4,
            name: "sense_id",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 5,
            name: "fingerprint",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          }
        ];
      });
      return LLMTranslateRequest2;
    })(Message)
  );
  var LLMTranslateResponse = (
    /** @class */
    (function(_super) {
      __extends(LLMTranslateResponse2, _super);
      function LLMTranslateResponse2(data) {
        var _this = Reflect.construct(_super, arguments, this.constructor) || this;
        _this.translation = "";
        _this.fromLang = "";
        _this.toLang = "";
        proto3.util.initPartial(data, _this);
        return _this;
      }
      LLMTranslateResponse2.fromBinary = function(bytes, options) {
        return new LLMTranslateResponse2().fromBinary(bytes, options);
      };
      LLMTranslateResponse2.fromJson = function(jsonValue, options) {
        return new LLMTranslateResponse2().fromJson(jsonValue, options);
      };
      LLMTranslateResponse2.fromJsonString = function(jsonString, options) {
        return new LLMTranslateResponse2().fromJsonString(jsonString, options);
      };
      LLMTranslateResponse2.equals = function(a, b) {
        return proto3.util.equals(LLMTranslateResponse2, a, b);
      };
      LLMTranslateResponse2.runtime = proto3;
      LLMTranslateResponse2.typeName = "translation.LLMTranslateResponse";
      LLMTranslateResponse2.fields = proto3.util.newFieldList(function() {
        return [
          {
            no: 1,
            name: "translation",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 2,
            name: "from_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          },
          {
            no: 3,
            name: "to_lang",
            kind: "scalar",
            T: 9
            /* ScalarType.STRING */
          }
        ];
      });
      return LLMTranslateResponse2;
    })(Message)
  );
  var TranslationService = {
    typeName: "translation.TranslationService",
    methods: {
      /**
       * GetSenseTranslate 查询指定sense的翻译，一次性返回所有结果
       * 类似现有的REST API端点
       *
       * @generated from rpc translation.TranslationService.GetSenseTranslate
       */
      getSenseTranslate: {
        name: "GetSenseTranslate",
        I: GetSenseTranslateRequest,
        O: GetSenseTranslateResponse,
        kind: MethodKind.Unary
      },
      /**
       * TranslateStream 服务器流式推送翻译结果
       * 客户端发送一个查询请求，服务端逐条推送翻译结果
       * 适合大数据量实时推送场景
       *
       * @generated from rpc translation.TranslationService.TranslateStream
       */
      translateStream: {
        name: "TranslateStream",
        I: TranslateStreamRequest,
        O: TranslateStreamResponse,
        kind: MethodKind.ServerStreaming
      },
      /**
       * TranslateBidirectional 双向流式翻译
       * 客户端可以持续发送多个查询请求，服务端持续推送结果
       * 适合交互式翻译场景
       *
       * @generated from rpc translation.TranslationService.TranslateBidirectional
       */
      translateBidirectional: {
        name: "TranslateBidirectional",
        I: TranslateStreamRequest,
        O: TranslateStreamResponse,
        kind: MethodKind.BiDiStreaming
      },
      /**
       * LLMTranslate 大模型翻译（一元RPC）
       * 使用配置的大模型翻译provider进行实时翻译
       *
       * @generated from rpc translation.TranslationService.LLMTranslate
       */
      lLMTranslate: {
        name: "LLMTranslate",
        I: LLMTranslateRequest,
        O: LLMTranslateResponse,
        kind: MethodKind.Unary
      },
      /**
       * LLMTranslateStream 大模型流式翻译
       * 使用配置的大模型翻译provider进行实时翻译，流式推送结果
       *
       * @generated from rpc translation.TranslationService.LLMTranslateStream
       */
      lLMTranslateStream: {
        name: "LLMTranslateStream",
        I: LLMTranslateRequest,
        O: LLMTranslateResponse,
        kind: MethodKind.ServerStreaming
      }
    }
  };
  var TranslationIndexedDB = (
    /** @class */
    (function() {
      function TranslationIndexedDB2(options) {
        if (options === void 0) {
          options = {};
        }
        this.db = null;
        this.initPromise = null;
        this.dbName = options.databaseName || "laker-translation-cache";
        this.dbVersion = options.databaseVersion || 1;
        this.storeName = options.storeName || "translations";
      }
      TranslationIndexedDB2.prototype.init = function() {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            if (this.db)
              return [
                2
                /*return*/
              ];
            if (this.initPromise)
              return [2, this.initPromise];
            this.initPromise = new Promise(function(resolve, reject) {
              if (typeof indexedDB === "undefined") {
                reject(new Error("IndexedDB is not available in this environment"));
                return;
              }
              var request = indexedDB.open(_this.dbName, _this.dbVersion);
              request.onerror = function() {
                console.error("[TranslationIndexedDB] Failed to open database:", request.error);
                reject(request.error);
              };
              request.onsuccess = function() {
                _this.db = request.result;
                console.log("[TranslationIndexedDB] Database opened successfully");
                resolve();
              };
              request.onupgradeneeded = function(event) {
                var db = event.target.result;
                if (!db.objectStoreNames.contains(_this.storeName)) {
                  var store = db.createObjectStore(_this.storeName, { keyPath: "id" });
                  store.createIndex("poolKey", "poolKey", { unique: false });
                  store.createIndex("text", "text", { unique: false });
                  store.createIndex("dstLang", "dstLang", { unique: false });
                  store.createIndex("expiresAt", "expiresAt", { unique: false });
                  console.log("[TranslationIndexedDB] Object store created with indexes");
                }
              };
            });
            return [2, this.initPromise];
          });
        });
      };
      TranslationIndexedDB2.prototype.get = function(poolKey, text) {
        return __awaiter(this, void 0, void 0, function() {
          var id;
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [2, null];
                id = "".concat(poolKey, ":").concat(text);
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readonly");
                  var store = transaction.objectStore(_this.storeName);
                  var request = store.get(id);
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to get translation:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    var entry = request.result;
                    if (entry && entry.expiresAt && entry.expiresAt < Date.now()) {
                      _this.delete(poolKey, text).catch(console.error);
                      resolve(null);
                    } else {
                      resolve(entry || null);
                    }
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.getAllByPoolKey = function(poolKey) {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [2, []];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readonly");
                  var store = transaction.objectStore(_this.storeName);
                  var index = store.index("poolKey");
                  var request = index.getAll(poolKey);
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to get translations by pool key:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    var entries = request.result;
                    var now = Date.now();
                    var validEntries = [];
                    var expiredIds = [];
                    for (var _i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
                      var entry = entries_1[_i];
                      if (entry.expiresAt && entry.expiresAt < now) {
                        expiredIds.push(entry.id);
                      } else {
                        validEntries.push(entry);
                      }
                    }
                    if (expiredIds.length > 0) {
                      _this.deleteMany(expiredIds).catch(console.error);
                    }
                    resolve(validEntries);
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.set = function(entry) {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [
                    2
                    /*return*/
                  ];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  var request = store.put(entry);
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to set translation:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    resolve();
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.setMany = function(entries) {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db || entries.length === 0)
                  return [
                    2
                    /*return*/
                  ];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  for (var _i = 0, entries_2 = entries; _i < entries_2.length; _i++) {
                    var entry = entries_2[_i];
                    store.put(entry);
                  }
                  transaction.oncomplete = function() {
                    resolve();
                  };
                  transaction.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to set many translations:", transaction.error);
                    reject(transaction.error);
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.delete = function(poolKey, text) {
        return __awaiter(this, void 0, void 0, function() {
          var id;
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [
                    2
                    /*return*/
                  ];
                id = "".concat(poolKey, ":").concat(text);
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  var request = store.delete(id);
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to delete translation:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    resolve();
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.deleteMany = function(ids) {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db || ids.length === 0)
                  return [
                    2
                    /*return*/
                  ];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  for (var _i = 0, ids_1 = ids; _i < ids_1.length; _i++) {
                    var id = ids_1[_i];
                    store.delete(id);
                  }
                  transaction.oncomplete = function() {
                    resolve();
                  };
                  transaction.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to delete many translations:", transaction.error);
                    reject(transaction.error);
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.deleteAllByPoolKey = function(poolKey) {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [
                    2
                    /*return*/
                  ];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  var index = store.index("poolKey");
                  var request = index.openCursor(IDBKeyRange.only(poolKey));
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to delete translations by pool key:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function(event) {
                    var cursor = event.target.result;
                    if (cursor) {
                      cursor.delete();
                      cursor.continue();
                    } else {
                      resolve();
                    }
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.clear = function() {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [
                    2
                    /*return*/
                  ];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  var request = store.clear();
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to clear translations:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    resolve();
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.count = function() {
        return __awaiter(this, void 0, void 0, function() {
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [2, 0];
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readonly");
                  var store = transaction.objectStore(_this.storeName);
                  var request = store.count();
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to count translations:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function() {
                    resolve(request.result);
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.cleanupExpired = function() {
        return __awaiter(this, void 0, void 0, function() {
          var now;
          var _this = this;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                return [4, this.init()];
              case 1:
                _a.sent();
                if (!this.db)
                  return [2, 0];
                now = Date.now();
                return [2, new Promise(function(resolve, reject) {
                  var transaction = _this.db.transaction([_this.storeName], "readwrite");
                  var store = transaction.objectStore(_this.storeName);
                  var index = store.index("expiresAt");
                  var range = IDBKeyRange.upperBound(now);
                  var request = index.openCursor(range);
                  var deletedCount = 0;
                  request.onerror = function() {
                    console.error("[TranslationIndexedDB] Failed to cleanup expired translations:", request.error);
                    reject(request.error);
                  };
                  request.onsuccess = function(event) {
                    var cursor = event.target.result;
                    if (cursor) {
                      cursor.delete();
                      deletedCount++;
                      cursor.continue();
                    } else {
                      resolve(deletedCount);
                    }
                  };
                })];
            }
          });
        });
      };
      TranslationIndexedDB2.prototype.close = function() {
        if (this.db) {
          this.db.close();
          this.db = null;
          this.initPromise = null;
        }
      };
      return TranslationIndexedDB2;
    })()
  );
  new TranslationIndexedDB();
  var cachedEnv = null;
  function detectEnvironment(overrides) {
    var _a;
    if (cachedEnv && !overrides)
      return cachedEnv;
    var g = typeof globalThis !== "undefined" ? globalThis : {};
    var isNode = typeof process !== "undefined" && ((_a = process.versions) === null || _a === void 0 ? void 0 : _a.node) !== void 0;
    var isReactNative2 = typeof navigator !== "undefined" && navigator.product === "ReactNative" || g.__native !== void 0;
    var isExpo = isReactNative2 && g.__expo !== void 0;
    var isBrowser2 = typeof window !== "undefined" && !isReactNative2;
    var env = {
      isBrowser: isBrowser2,
      isReactNative: isReactNative2,
      isExpo,
      isNode,
      hasFetch: typeof fetch === "function",
      hasLocalStorage: typeof localStorage !== "undefined",
      hasIndexedDB: typeof indexedDB !== "undefined",
      hasBroadcastChannel: typeof BroadcastChannel !== "undefined"
    };
    var result = __assign(__assign({}, env), overrides);
    cachedEnv = result;
    return result;
  }
  var MemoryStorage = (
    /** @class */
    (function() {
      function MemoryStorage2() {
        this.store = /* @__PURE__ */ new Map();
      }
      MemoryStorage2.prototype.load = function(poolKey) {
        return __awaiter(this, void 0, void 0, function() {
          var _a;
          return __generator(this, function(_b) {
            return [2, (_a = this.store.get(poolKey)) !== null && _a !== void 0 ? _a : []];
          });
        });
      };
      MemoryStorage2.prototype.save = function(poolKey, entries) {
        return __awaiter(this, void 0, void 0, function() {
          return __generator(this, function(_a) {
            this.store.set(poolKey, entries);
            return [
              2
              /*return*/
            ];
          });
        });
      };
      MemoryStorage2.prototype.clear = function(prefix) {
        return __awaiter(this, void 0, void 0, function() {
          var _i, _a, key;
          return __generator(this, function(_b) {
            for (_i = 0, _a = this.store.keys(); _i < _a.length; _i++) {
              key = _a[_i];
              if (key.startsWith(prefix)) {
                this.store.delete(key);
              }
            }
            return [
              2
              /*return*/
            ];
          });
        });
      };
      return MemoryStorage2;
    })()
  );
  var LocalStorageAdapter = (
    /** @class */
    (function() {
      function LocalStorageAdapter2(prefix) {
        if (prefix === void 0) {
          prefix = "laker_translation_";
        }
        this.prefix = prefix;
      }
      LocalStorageAdapter2.prototype.key = function(poolKey) {
        return "".concat(this.prefix).concat(poolKey);
      };
      LocalStorageAdapter2.prototype.load = function(poolKey) {
        return __awaiter(this, void 0, void 0, function() {
          var raw, data;
          return __generator(this, function(_a) {
            try {
              raw = localStorage === null || localStorage === void 0 ? void 0 : localStorage.getItem(this.key(poolKey));
              if (!raw)
                return [2, []];
              data = JSON.parse(raw);
              return [2, data.map(function(d) {
                var _a2;
                return __assign({ text: d.text, translation: d.translation, timestamp: (_a2 = d.timestamp) !== null && _a2 !== void 0 ? _a2 : 0 }, d.expiresAt !== void 0 ? { expiresAt: d.expiresAt } : {});
              })];
            } catch (e) {
              console.warn("[LocalStorageAdapter] load failed:", e);
              return [2, []];
            }
            return [
              2
              /*return*/
            ];
          });
        });
      };
      LocalStorageAdapter2.prototype.save = function(poolKey, entries) {
        return __awaiter(this, void 0, void 0, function() {
          return __generator(this, function(_a) {
            try {
              localStorage === null || localStorage === void 0 ? void 0 : localStorage.setItem(this.key(poolKey), JSON.stringify(entries.map(function(_a2) {
                var text = _a2.text, translation = _a2.translation, timestamp = _a2.timestamp, expiresAt = _a2.expiresAt;
                return __assign({ text, translation, timestamp }, expiresAt !== void 0 ? { expiresAt } : {});
              })));
            } catch (e) {
              console.warn("[LocalStorageAdapter] save failed:", e);
            }
            return [
              2
              /*return*/
            ];
          });
        });
      };
      LocalStorageAdapter2.prototype.clear = function(prefix) {
        return __awaiter(this, void 0, void 0, function() {
          var keysToRemove, i, k;
          var _a;
          return __generator(this, function(_b) {
            try {
              keysToRemove = [];
              for (i = 0; i < ((_a = localStorage === null || localStorage === void 0 ? void 0 : localStorage.length) !== null && _a !== void 0 ? _a : 0); i++) {
                k = localStorage === null || localStorage === void 0 ? void 0 : localStorage.key(i);
                if (k && k.startsWith("".concat(this.prefix).concat(prefix))) {
                  keysToRemove.push(k);
                }
              }
              keysToRemove.forEach(function(k2) {
                return localStorage === null || localStorage === void 0 ? void 0 : localStorage.removeItem(k2);
              });
            } catch (e) {
              console.warn("[LocalStorageAdapter] clear failed:", e);
            }
            return [
              2
              /*return*/
            ];
          });
        });
      };
      return LocalStorageAdapter2;
    })()
  );
  var AsyncStorageAdapter = (
    /** @class */
    (function() {
      function AsyncStorageAdapter2(storage, prefix) {
        if (prefix === void 0) {
          prefix = "laker_translation_";
        }
        this.storage = storage;
        this.prefix = prefix;
      }
      AsyncStorageAdapter2.prototype.key = function(poolKey) {
        return "".concat(this.prefix).concat(poolKey);
      };
      AsyncStorageAdapter2.prototype.load = function(poolKey) {
        return __awaiter(this, void 0, void 0, function() {
          var raw, data, e_1;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                _a.trys.push([0, 2, , 3]);
                return [4, this.storage.getItem(this.key(poolKey))];
              case 1:
                raw = _a.sent();
                if (!raw)
                  return [2, []];
                data = JSON.parse(raw);
                return [2, data.map(function(d) {
                  var _a2;
                  return __assign({ text: d.text, translation: d.translation, timestamp: (_a2 = d.timestamp) !== null && _a2 !== void 0 ? _a2 : 0 }, d.expiresAt !== void 0 ? { expiresAt: d.expiresAt } : {});
                })];
              case 2:
                e_1 = _a.sent();
                console.warn("[AsyncStorageAdapter] load failed:", e_1);
                return [2, []];
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      AsyncStorageAdapter2.prototype.save = function(poolKey, entries) {
        return __awaiter(this, void 0, void 0, function() {
          var e_2;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                _a.trys.push([0, 2, , 3]);
                return [4, this.storage.setItem(this.key(poolKey), JSON.stringify(entries.map(function(_a2) {
                  var text = _a2.text, translation = _a2.translation, timestamp = _a2.timestamp, expiresAt = _a2.expiresAt;
                  return __assign({ text, translation, timestamp }, expiresAt !== void 0 ? { expiresAt } : {});
                })))];
              case 1:
                _a.sent();
                return [3, 3];
              case 2:
                e_2 = _a.sent();
                console.warn("[AsyncStorageAdapter] save failed:", e_2);
                return [3, 3];
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      AsyncStorageAdapter2.prototype.clear = function(prefix) {
        return __awaiter(this, void 0, void 0, function() {
          return __generator(this, function(_a) {
            console.warn("[AsyncStorageAdapter] clear('".concat(prefix, "') is a no-op; ") + "use explicit poolKey removal via TranslationPool API");
            return [
              2
              /*return*/
            ];
          });
        });
      };
      return AsyncStorageAdapter2;
    })()
  );
  var ExpoSecureStoreToken = (
    /** @class */
    (function() {
      function ExpoSecureStoreToken2(store, key) {
        if (key === void 0) {
          key = "laker_translation_token";
        }
        this.store = store;
        this.key = key;
      }
      ExpoSecureStoreToken2.prototype.load = function() {
        return __awaiter(this, void 0, void 0, function() {
          var e_1;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                _a.trys.push([0, 2, , 3]);
                return [4, this.store.getItemAsync(this.key)];
              case 1:
                return [2, _a.sent()];
              case 2:
                e_1 = _a.sent();
                console.warn("[ExpoSecureStoreToken] load failed:", e_1);
                return [2, null];
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      ExpoSecureStoreToken2.prototype.save = function(token) {
        return __awaiter(this, void 0, void 0, function() {
          var e_2;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                _a.trys.push([0, 2, , 3]);
                return [4, this.store.setItemAsync(this.key, token)];
              case 1:
                _a.sent();
                return [3, 3];
              case 2:
                e_2 = _a.sent();
                console.warn("[ExpoSecureStoreToken] save failed:", e_2);
                return [3, 3];
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      ExpoSecureStoreToken2.prototype.clear = function() {
        return __awaiter(this, void 0, void 0, function() {
          var e_3;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                _a.trys.push([0, 2, , 3]);
                return [4, this.store.deleteItemAsync(this.key)];
              case 1:
                _a.sent();
                return [3, 3];
              case 2:
                e_3 = _a.sent();
                console.warn("[ExpoSecureStoreToken] clear failed:", e_3);
                return [3, 3];
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      return ExpoSecureStoreToken2;
    })()
  );
  var warnedModules = /* @__PURE__ */ new Set();
  function tryLazyRequire(moduleName, label) {
    var tag = label !== null && label !== void 0 ? label : moduleName;
    try {
      if (typeof __require === "function") {
        return __require(moduleName);
      }
      throw new Error("require is not available in ESM context for '".concat(moduleName, "'"));
    } catch (e) {
      if (!warnedModules.has(tag)) {
        warnedModules.add(tag);
        console.warn("[SDK] \u53EF\u9009\u6A21\u5757 '".concat(tag, "' \u4E0D\u53EF\u7528\uFF0C\u964D\u7EA7\u4E3A\u5185\u5B58\u5B58\u50A8\u3002") + " \u5B89\u88C5\u65B9\u5F0F\uFF1Anpx expo install ".concat(moduleName));
      }
      return null;
    }
  }
  var createConnectTransport3;
  var isReactNative = typeof navigator !== "undefined" && navigator.product === "ReactNative" || typeof global !== "undefined" && global.__DEV__ !== void 0;
  var isBrowser = typeof window !== "undefined" || isReactNative;
  var hasFetch = typeof fetch === "function";
  if (isBrowser && typeof window !== "undefined" && window.__LAKER_BROWSER_TRANSPORT) {
    createConnectTransport3 = window.__LAKER_BROWSER_TRANSPORT;
  } else if (hasFetch && isBrowser) {
    createConnectTransport3 = createConnectTransport;
  } else {
    if (typeof __require !== "undefined") {
      createConnectTransport3 = (init_connect_node_stub(), __toCommonJS(connect_node_stub_exports)).createConnectTransport;
    } else {
      Promise.resolve().then(() => (init_connect_node_stub(), connect_node_stub_exports)).then(function(mod) {
        createConnectTransport3 = mod.createConnectTransport;
      });
    }
  }
  var cachedTransports = /* @__PURE__ */ new Map();
  function getTransportCacheKey(key) {
    return "".concat(key.baseUrl, "|").concat(!!key.token, "|").concat(key.interceptors.length);
  }
  var defaultCrossTabOptions = {
    enabled: false,
    channelName: "laker-translation-cache",
    storageKeyPrefix: "laker_translation_"
  };
  function extractTemplate(text) {
    var result = text;
    var variables = [];
    var braceRegex = /\{([^}]+)\}/g;
    var braceMatch;
    while ((braceMatch = braceRegex.exec(result)) !== null) {
      var varName = braceMatch[1];
      if (varName) {
        variables.push(varName);
      }
    }
    if (variables.length === 0) {
      var numberRegex = /\d+(?:\.\d+)?/g;
      var matches = text.match(numberRegex);
      if (matches && matches.length > 0) {
        var template_1 = text;
        matches.forEach(function(match, index) {
          var value = match;
          var varName2 = "var".concat(index + 1);
          template_1 = template_1.replace(match, "{".concat(varName2, "}"));
          variables.push(value);
          result = template_1;
        });
      }
    }
    return {
      isTemplated: variables.length > 0,
      srcTemplate: result,
      dstTemplate: "",
      variables
    };
  }
  function mergeTemplate(template, vars) {
    var result = template;
    for (var _i = 0, _a = Object.entries(vars); _i < _a.length; _i++) {
      var _b = _a[_i], key = _b[0], value = _b[1];
      result = result.replace(new RegExp("\\{".concat(key, "\\}"), "g"), String(value));
    }
    return result;
  }
  var version = "1.7.1";
  var TranslationPool = (
    /** @class */
    (function() {
      function TranslationPool2(client, senseId, options) {
        var _this = this;
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        this.pools = /* @__PURE__ */ new Map();
        this.currentFingerprint = null;
        this.currentToLang = null;
        this.broadcastChannel = null;
        this.loading = false;
        this.loadedCombinations = /* @__PURE__ */ new Set();
        this.currentLanguageVersion = 0;
        this.queuedRequests = [];
        this.pendingResolutions = {};
        this.onTranslationLoaded = null;
        this.onPoolInitialized = null;
        this.onQueueProcessed = null;
        this.onTranslationUpdated = null;
        this.onCompensationTranslate = null;
        this.backgroundUpdateTimer = null;
        this.entryMetadata = /* @__PURE__ */ new Map();
        this.updateCallback = null;
        this.indexedDB = null;
        this.useIndexedDB = false;
        this.client = client;
        this.senseId = senseId;
        this.defaultFromLang = options === null || options === void 0 ? void 0 : options.defaultFromLang;
        this.crossTabOptions = __assign(__assign({}, defaultCrossTabOptions), options === null || options === void 0 ? void 0 : options.crossTab);
        var backgroundUpdateEnabled = (_c = (_a = options === null || options === void 0 ? void 0 : options.backgroundUpdateEnabled) !== null && _a !== void 0 ? _a : (_b = options === null || options === void 0 ? void 0 : options.backgroundUpdate) === null || _b === void 0 ? void 0 : _b.enabled) !== null && _c !== void 0 ? _c : false;
        this.backgroundUpdateOptions = {
          enabled: backgroundUpdateEnabled,
          intervalMs: (_e = (_d = options === null || options === void 0 ? void 0 : options.backgroundUpdate) === null || _d === void 0 ? void 0 : _d.intervalMs) !== null && _e !== void 0 ? _e : 5 * 60 * 1e3,
          batchSize: (_g = (_f = options === null || options === void 0 ? void 0 : options.backgroundUpdate) === null || _f === void 0 ? void 0 : _f.batchSize) !== null && _g !== void 0 ? _g : 50,
          staleThresholdMs: (_j = (_h = options === null || options === void 0 ? void 0 : options.backgroundUpdate) === null || _h === void 0 ? void 0 : _h.staleThresholdMs) !== null && _j !== void 0 ? _j : 24 * 60 * 60 * 1e3
        };
        this.options = __assign(__assign({}, options), { senseId, crossTab: this.crossTabOptions, backgroundUpdate: this.backgroundUpdateOptions });
        this.persistentStorage = options === null || options === void 0 ? void 0 : options.persistentStorage;
        if (this.crossTabOptions.enabled && typeof BroadcastChannel !== "undefined") {
          this.initCrossTabSync();
        }
        var useIndexedDBOption = (_k = options === null || options === void 0 ? void 0 : options.useIndexedDB) !== null && _k !== void 0 ? _k : false;
        var isBrowserWithIDB = typeof indexedDB !== "undefined";
        if (useIndexedDBOption && isBrowserWithIDB) {
          this.useIndexedDB = true;
          this.indexedDB = new TranslationIndexedDB({
            databaseName: "laker-translation-".concat(senseId),
            storeName: "translations"
          });
          this.indexedDB.init().then(function() {
            return _this.loadFromStorage();
          }).catch(function(err) {
            console.warn("[TranslationPool] Failed to initialize IndexedDB, falling back to localStorage:", err);
            _this.useIndexedDB = false;
            _this.indexedDB = null;
            _this.loadFromStorage();
          });
        } else {
          this.loadFromStorage();
        }
        this.startBackgroundUpdateChecker();
      }
      TranslationPool2.prototype.addPendingResolver = function(requestId, resolve, reject) {
        this.pendingResolutions[requestId] = {
          resolve,
          reject,
          resolveList: [resolve],
          rejectList: [reject]
        };
      };
      TranslationPool2.prototype.getPoolKey = function(fingerprint, toLang) {
        return "".concat(fingerprint, ":").concat(toLang);
      };
      TranslationPool2.prototype.setTranslationLoadedCallback = function(callback) {
        this.onTranslationLoaded = callback;
      };
      TranslationPool2.prototype.setPoolInitializedCallback = function(callback) {
        this.onPoolInitialized = callback;
      };
      TranslationPool2.prototype.setQueueProcessedCallback = function(callback) {
        this.onQueueProcessed = callback;
      };
      TranslationPool2.prototype.setTranslationUpdatedCallback = function(callback) {
        this.onTranslationUpdated = callback;
      };
      TranslationPool2.prototype.setCompensationTranslateCallback = function(callback) {
        this.onCompensationTranslate = callback;
      };
      TranslationPool2.prototype.initCrossTabSync = function() {
        var _this = this;
        this.broadcastChannel = new BroadcastChannel(this.crossTabOptions.channelName);
        this.broadcastChannel.onmessage = function(event) {
          var message = event.data;
          if (message.senseId !== _this.senseId) {
            return;
          }
          switch (message.type) {
            case "cache_update":
              _this.handleCacheUpdate(message);
              break;
            case "cache_clear":
              _this.handleCacheClear(message);
              break;
            case "request_initial_sync":
              _this.handleInitialSyncRequest();
              break;
          }
        };
        this.broadcastChannel.postMessage({
          type: "request_initial_sync",
          senseId: this.senseId
        });
      };
      TranslationPool2.prototype.loadFromStorage = function() {
        return __awaiter(this, void 0, void 0, function() {
          var prefix, loadPromises, i, key, afterPrefix, colonIndex, fingerprint, toLang;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                if (!(this.useIndexedDB && this.indexedDB)) return [3, 2];
                return [4, this.loadFromIndexedDB()];
              case 1:
                _a.sent();
                return [
                  2
                  /*return*/
                ];
              case 2:
                if (typeof localStorage === "undefined" || !this.crossTabOptions.enabled) {
                  return [
                    2
                    /*return*/
                  ];
                }
                prefix = "".concat(this.crossTabOptions.storageKeyPrefix).concat(this.senseId, "_");
                loadPromises = [];
                for (i = 0; i < localStorage.length; i++) {
                  key = localStorage.key(i);
                  if (key && key.startsWith(prefix) && key.includes(":")) {
                    afterPrefix = key.substring(prefix.length);
                    colonIndex = afterPrefix.lastIndexOf(":");
                    if (colonIndex > 0) {
                      fingerprint = afterPrefix.substring(0, colonIndex);
                      toLang = afterPrefix.substring(colonIndex + 1);
                      loadPromises.push(this.loadLanguageFromStorage(fingerprint, toLang));
                    }
                  }
                }
                return [4, Promise.all(loadPromises)];
              case 3:
                _a.sent();
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.loadFromIndexedDB = function() {
        return __awaiter(this, void 0, void 0, function() {
          var allEntries, poolKeyMap, _i, allEntries_1, entry, poolKey, colonIndex, poolData, _loop_1, this_1, _a, poolKeyMap_1, _b, poolKey, data, e_1;
          return __generator(this, function(_c) {
            switch (_c.label) {
              case 0:
                if (!this.indexedDB)
                  return [
                    2
                    /*return*/
                  ];
                _c.label = 1;
              case 1:
                _c.trys.push([1, 3, , 4]);
                return [4, this.indexedDB.getAllByPoolKey("".concat(this.senseId, "_"))];
              case 2:
                allEntries = _c.sent();
                poolKeyMap = /* @__PURE__ */ new Map();
                for (_i = 0, allEntries_1 = allEntries; _i < allEntries_1.length; _i++) {
                  entry = allEntries_1[_i];
                  poolKey = entry.poolKey;
                  colonIndex = poolKey.indexOf(":");
                  if (colonIndex > 0) {
                    poolData = poolKeyMap.get(poolKey);
                    if (!poolData) {
                      poolData = [];
                      poolKeyMap.set(poolKey, poolData);
                    }
                    poolData.push({ text: entry.text, translation: entry.translation });
                  }
                }
                _loop_1 = function(poolKey2, data2) {
                  var pool = this_1.pools.get(poolKey2);
                  if (!pool) {
                    pool = /* @__PURE__ */ new Map();
                    this_1.pools.set(poolKey2, pool);
                  }
                  data2.forEach(function(_a2) {
                    var text = _a2.text, translation = _a2.translation;
                    pool === null || pool === void 0 ? void 0 : pool.set(text, translation);
                  });
                  this_1.loadedCombinations.add(poolKey2);
                };
                this_1 = this;
                for (_a = 0, poolKeyMap_1 = poolKeyMap; _a < poolKeyMap_1.length; _a++) {
                  _b = poolKeyMap_1[_a], poolKey = _b[0], data = _b[1];
                  _loop_1(poolKey, data);
                }
                console.log("[TranslationPool] Loaded ".concat(allEntries.length, " translations from IndexedDB"));
                return [3, 4];
              case 3:
                e_1 = _c.sent();
                console.warn("Failed to load translation cache from IndexedDB:", e_1);
                return [3, 4];
              case 4:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.loadLanguageFromStorage = function(fingerprint, toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var poolKey, storageKey, stored, data, pool_1;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                poolKey = this.getPoolKey(fingerprint, toLang);
                if (!(this.useIndexedDB && this.indexedDB)) return [3, 2];
                return [4, this.loadLanguageFromIndexedDB(fingerprint, toLang)];
              case 1:
                _a.sent();
                return [
                  2
                  /*return*/
                ];
              case 2:
                storageKey = this.getStorageKey(fingerprint, toLang);
                try {
                  stored = localStorage.getItem(storageKey);
                  if (stored) {
                    data = JSON.parse(stored);
                    pool_1 = this.pools.get(poolKey);
                    if (!pool_1) {
                      pool_1 = /* @__PURE__ */ new Map();
                      this.pools.set(poolKey, pool_1);
                    }
                    data.forEach(function(_a2) {
                      var text = _a2.text, translation = _a2.translation;
                      pool_1 === null || pool_1 === void 0 ? void 0 : pool_1.set(text, translation);
                    });
                    this.loadedCombinations.add(poolKey);
                  }
                } catch (e) {
                  console.warn("Failed to load translation cache from localStorage:", e);
                }
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.loadLanguageFromIndexedDB = function(fingerprint, toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var poolKey, dbPoolKey, entries, pool_2, e_2;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                if (!this.indexedDB)
                  return [
                    2
                    /*return*/
                  ];
                poolKey = this.getPoolKey(fingerprint, toLang);
                dbPoolKey = "".concat(this.senseId, "_").concat(poolKey);
                _a.label = 1;
              case 1:
                _a.trys.push([1, 3, , 4]);
                return [4, this.indexedDB.getAllByPoolKey(dbPoolKey)];
              case 2:
                entries = _a.sent();
                if (entries.length > 0) {
                  pool_2 = this.pools.get(poolKey);
                  if (!pool_2) {
                    pool_2 = /* @__PURE__ */ new Map();
                    this.pools.set(poolKey, pool_2);
                  }
                  entries.forEach(function(entry) {
                    pool_2 === null || pool_2 === void 0 ? void 0 : pool_2.set(entry.text, entry.translation);
                  });
                  this.loadedCombinations.add(poolKey);
                }
                return [3, 4];
              case 3:
                e_2 = _a.sent();
                console.warn("Failed to load translation cache from IndexedDB:", e_2);
                return [3, 4];
              case 4:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.getStorageKey = function(fingerprint, toLang) {
        return "".concat(this.crossTabOptions.storageKeyPrefix).concat(this.senseId, "_").concat(fingerprint, ":").concat(toLang);
      };
      TranslationPool2.prototype.saveToStorage = function(fingerprint, toLang) {
        if (this.useIndexedDB && this.indexedDB) {
          this.saveToIndexedDB(fingerprint, toLang);
          return;
        }
        if (typeof localStorage === "undefined" || !this.crossTabOptions.enabled) {
          return;
        }
        var poolKey = this.getPoolKey(fingerprint, toLang);
        var storageKey = this.getStorageKey(fingerprint, toLang);
        try {
          var pool = this.pools.get(poolKey);
          var data_1 = [];
          if (pool) {
            pool.forEach(function(translation, text) {
              data_1.push({ text, translation });
            });
          }
          localStorage.setItem(storageKey, JSON.stringify(data_1));
        } catch (e) {
          console.warn("Failed to save translation cache to localStorage:", e);
        }
      };
      TranslationPool2.prototype.saveToIndexedDB = function(fingerprint, toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var poolKey, dbPoolKey, pool, entries, e_3;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                if (!this.indexedDB)
                  return [
                    2
                    /*return*/
                  ];
                poolKey = this.getPoolKey(fingerprint, toLang);
                dbPoolKey = "".concat(this.senseId, "_").concat(poolKey);
                pool = this.pools.get(poolKey);
                if (!pool || pool.size === 0)
                  return [
                    2
                    /*return*/
                  ];
                _a.label = 1;
              case 1:
                _a.trys.push([1, 4, , 5]);
                return [4, this.indexedDB.deleteAllByPoolKey(dbPoolKey)];
              case 2:
                _a.sent();
                entries = Array.from(pool.entries()).map(function(_a2) {
                  var text = _a2[0], translation = _a2[1];
                  return {
                    id: "".concat(dbPoolKey, ":").concat(text),
                    poolKey: dbPoolKey,
                    text,
                    translation,
                    dstLang: toLang,
                    timestamp: Date.now(),
                    // Default expiration: 32 hours (matching backend Redis cache)
                    expiresAt: Date.now() + 32 * 60 * 60 * 1e3
                  };
                });
                return [4, this.indexedDB.setMany(entries)];
              case 3:
                _a.sent();
                console.log("[TranslationPool] Saved ".concat(entries.length, " translations to IndexedDB for ").concat(poolKey));
                return [3, 5];
              case 4:
                e_3 = _a.sent();
                console.warn("Failed to save translation cache to IndexedDB:", e_3);
                return [3, 5];
              case 5:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.broadcastUpdate = function(text, translation) {
        if (!this.broadcastChannel || !this.crossTabOptions.enabled) {
          return;
        }
        var fp = this.currentFingerprint || "common";
        var toLang = this.currentToLang || "en";
        var data = __assign({ result: this.getAllForFingerprint(fp, toLang) }, text && translation && { text, translation });
        var message = {
          type: "cache_update",
          senseId: this.senseId,
          fingerprint: this.currentFingerprint || void 0,
          data
        };
        this.broadcastChannel.postMessage(message);
        this.saveToStorage(fp, toLang);
      };
      TranslationPool2.prototype.handleCacheUpdate = function(message) {
        var _a, _b, _c;
        var fp = message.fingerprint || "common";
        var toLang = this.currentToLang || "en";
        var poolKey = this.getPoolKey(fp, toLang);
        if ((_a = message.data) === null || _a === void 0 ? void 0 : _a.result) {
          var pool_3 = this.pools.get(poolKey);
          if (!pool_3) {
            pool_3 = /* @__PURE__ */ new Map();
            this.pools.set(poolKey, pool_3);
          }
          pool_3.clear();
          message.data.result.forEach(function(_a2) {
            var text = _a2.text, translation = _a2.translation;
            if (!text || text === "error") {
              return;
            }
            pool_3.set(text, translation);
          });
          this.loadedCombinations.add(poolKey);
        }
        if (((_b = message.data) === null || _b === void 0 ? void 0 : _b.text) && ((_c = message.data) === null || _c === void 0 ? void 0 : _c.translation)) {
          if (!message.data.text || message.data.text === "error") {
            return;
          }
          var pool = this.pools.get(poolKey) || /* @__PURE__ */ new Map();
          pool.set(message.data.text, message.data.translation);
          this.pools.set(poolKey, pool);
          this.saveToStorage(fp, toLang);
        }
      };
      TranslationPool2.prototype.handleCacheClear = function(message) {
        var fp = message.fingerprint || "common";
        {
          this.clearFingerprint(fp);
        }
      };
      TranslationPool2.prototype.handleInitialSyncRequest = function() {
        this.broadcastUpdate();
      };
      TranslationPool2.prototype.queueTranslationRequest = function(request) {
        var _this = this;
        var key = "".concat(request.text, "-").concat(request.fingerprint || "common");
        var existingPending = this.pendingResolutions[key];
        if (existingPending) {
          return new Promise(function(resolve, reject) {
            existingPending.resolveList.push(resolve);
            existingPending.rejectList.push(reject);
          });
        }
        return new Promise(function(resolve, reject) {
          var queuedReq = __assign(__assign({}, request), { resolveFunction: resolve, rejectFunction: reject });
          _this.queuedRequests.push(queuedReq);
          _this.pendingResolutions[key] = {
            resolve,
            reject,
            resolveList: [resolve],
            rejectList: [reject]
          };
        });
      };
      TranslationPool2.prototype.processQueuedRequests = function() {
        return __awaiter(this, arguments, void 0, function(maxRetries, retryDelayMs) {
          var requestsToProcess, uncachedRequests, cachedCount, _i, requestsToProcess_1, req, lookup, response, key, successCount, failCount, requestsByLang, _a, uncachedRequests_1, req, lang, _loop_2, this_2, _b, requestsByLang_1, _c, toLang, langRequests;
          var _d;
          var _e, e_4, _f, _g;
          if (maxRetries === void 0) {
            maxRetries = 3;
          }
          return __generator(this, function(_h) {
            switch (_h.label) {
              case 0:
                if (this.queuedRequests.length === 0) {
                  this.loading = false;
                  return [
                    2
                    /*return*/
                  ];
                }
                console.log("[TranslationPool] Processing ".concat(this.queuedRequests.length, " queued translation requests..."));
                this.loading = false;
                requestsToProcess = __spreadArray([], this.queuedRequests, true);
                this.queuedRequests = [];
                uncachedRequests = [];
                cachedCount = 0;
                for (_i = 0, requestsToProcess_1 = requestsToProcess; _i < requestsToProcess_1.length; _i++) {
                  req = requestsToProcess_1[_i];
                  lookup = this.lookup(req.text, req.fingerprint, req.toLang);
                  if (lookup.found && lookup.translation) {
                    cachedCount++;
                    this.addTranslation(req.text, lookup.translation);
                    response = TranslateStreamResponse.fromJson({
                      originalText: req.text,
                      translation: (_d = {}, _d[req.text] = lookup.translation, _d),
                      timestamp: Date.now(),
                      finished: true,
                      batchIndex: 0
                    });
                    req.resolveFunction(response);
                    key = "".concat(req.text, "-").concat(req.fingerprint || "common");
                    delete this.pendingResolutions[key];
                    if (this.onTranslationUpdated) {
                      this.onTranslationUpdated(req.text, lookup.translation);
                    }
                  } else {
                    uncachedRequests.push(req);
                  }
                }
                if (uncachedRequests.length === 0) {
                  this.broadcastUpdate();
                  console.log("[TranslationPool] All ".concat(cachedCount, " requests found in cache"));
                  if (this.onQueueProcessed) {
                    this.onQueueProcessed(requestsToProcess.length);
                  }
                  return [
                    2
                    /*return*/
                  ];
                }
                console.log("[TranslationPool] ".concat(cachedCount, " cached, ").concat(uncachedRequests.length, " uncached requesting from server in a single batch"));
                successCount = cachedCount;
                failCount = 0;
                requestsByLang = /* @__PURE__ */ new Map();
                for (_a = 0, uncachedRequests_1 = uncachedRequests; _a < uncachedRequests_1.length; _a++) {
                  req = uncachedRequests_1[_a];
                  lang = req.toLang || "en";
                  if (!requestsByLang.has(lang)) {
                    requestsByLang.set(lang, []);
                  }
                  requestsByLang.get(lang).push(req);
                }
                _loop_2 = function(toLang2, langRequests2) {
                  var commonFingerprint, versionAtStart, stream, _loop_3, _j, stream_1, stream_1_1, state_1, e_4_1, _k, langRequests_1, pendingReq, key2, error, error_1, _l, langRequests_2, pendingReq, key2, error_2;
                  return __generator(this, function(_m) {
                    switch (_m.label) {
                      case 0:
                        commonFingerprint = langRequests2[0].fingerprint || this_2.currentFingerprint || "common";
                        versionAtStart = this_2.currentLanguageVersion;
                        _m.label = 1;
                      case 1:
                        _m.trys.push([1, 14, , 15]);
                        stream = this_2.client.translateBatchUncached(langRequests2.map(function(r) {
                          return { text: r.text, fromLang: r.fromLang };
                        }), toLang2, commonFingerprint);
                        _m.label = 2;
                      case 2:
                        _m.trys.push([2, 7, 8, 13]);
                        _loop_3 = function() {
                          _g = stream_1_1.value;
                          _j = false;
                          var response2 = _g;
                          if (this_2.currentLanguageVersion !== versionAtStart) {
                            console.log("[TranslationPool] Language version changed from ".concat(versionAtStart, " to ").concat(this_2.currentLanguageVersion, " during batch processing - stopping old batch"));
                            return "break";
                          }
                          var responseDstLang = response2.dstLang;
                          var targetLang = responseDstLang || toLang2;
                          if (response2.translation) {
                            var _loop_4 = function(text2, translation2) {
                              var _r;
                              var pendingReq2 = void 0;
                              if (responseDstLang) {
                                pendingReq2 = langRequests2.find(function(r) {
                                  return r.text === text2 && r.toLang === responseDstLang;
                                });
                              } else {
                                pendingReq2 = langRequests2.find(function(r) {
                                  return r.text === text2 && r.toLang === toLang2;
                                });
                              }
                              this_2.addTranslation(text2, translation2, targetLang);
                              if (pendingReq2) {
                                var fullResponse = TranslateStreamResponse.fromJson({
                                  originalText: text2,
                                  translation: (_r = {}, _r[text2] = translation2, _r),
                                  timestamp: Date.now(),
                                  finished: response2.finished && Object.keys(response2.translation).length === 0,
                                  batchIndex: response2.batchIndex || 0,
                                  srcLang: response2.srcLang,
                                  dstLang: response2.dstLang
                                });
                                pendingReq2.resolveFunction(fullResponse);
                                var key3 = "".concat(text2, "-").concat(pendingReq2.fingerprint || "common");
                                delete this_2.pendingResolutions[key3];
                                if (this_2.onTranslationUpdated) {
                                  this_2.onTranslationUpdated(text2, translation2);
                                }
                                successCount++;
                              }
                            };
                            for (var _o = 0, _p = Object.entries(response2.translation); _o < _p.length; _o++) {
                              var _q = _p[_o], text = _q[0], translation = _q[1];
                              _loop_4(text, translation);
                            }
                          }
                          if (response2.finished) {
                            return "break";
                          }
                        };
                        _j = true, stream_1 = (e_4 = void 0, __asyncValues3(stream));
                        _m.label = 3;
                      case 3:
                        return [4, stream_1.next()];
                      case 4:
                        if (!(stream_1_1 = _m.sent(), _e = stream_1_1.done, !_e)) return [3, 6];
                        state_1 = _loop_3();
                        if (state_1 === "break")
                          return [3, 6];
                        _m.label = 5;
                      case 5:
                        _j = true;
                        return [3, 3];
                      case 6:
                        return [3, 13];
                      case 7:
                        e_4_1 = _m.sent();
                        e_4 = { error: e_4_1 };
                        return [3, 13];
                      case 8:
                        _m.trys.push([8, , 11, 12]);
                        if (!(!_j && !_e && (_f = stream_1.return))) return [3, 10];
                        return [4, _f.call(stream_1)];
                      case 9:
                        _m.sent();
                        _m.label = 10;
                      case 10:
                        return [3, 12];
                      case 11:
                        if (e_4) throw e_4.error;
                        return [
                          7
                          /*endfinally*/
                        ];
                      case 12:
                        return [
                          7
                          /*endfinally*/
                        ];
                      case 13:
                        for (_k = 0, langRequests_1 = langRequests2; _k < langRequests_1.length; _k++) {
                          pendingReq = langRequests_1[_k];
                          key2 = "".concat(pendingReq.text, "-").concat(pendingReq.fingerprint || "common");
                          if (this_2.pendingResolutions[key2]) {
                            if (pendingReq.rejectFunction) {
                              error = new Error('No translation response received for: "'.concat(pendingReq.text, '" (').concat(toLang2, ")"));
                              pendingReq.rejectFunction(error);
                            }
                            delete this_2.pendingResolutions[key2];
                            failCount++;
                          }
                        }
                        return [3, 15];
                      case 14:
                        error_1 = _m.sent();
                        console.error("[TranslationPool] Batch request failed for language ".concat(toLang2, ":"), error_1.message);
                        for (_l = 0, langRequests_2 = langRequests2; _l < langRequests_2.length; _l++) {
                          pendingReq = langRequests_2[_l];
                          key2 = "".concat(pendingReq.text, "-").concat(pendingReq.fingerprint || "common");
                          if (this_2.pendingResolutions[key2] && pendingReq.rejectFunction) {
                            error_2 = new Error('Batch translation failed for: "'.concat(pendingReq.text, '" (').concat(toLang2, ")"));
                            pendingReq.rejectFunction(error_2);
                            delete this_2.pendingResolutions[key2];
                            failCount++;
                          }
                        }
                        return [3, 15];
                      case 15:
                        return [
                          2
                          /*return*/
                        ];
                    }
                  });
                };
                this_2 = this;
                _b = 0, requestsByLang_1 = requestsByLang;
                _h.label = 1;
              case 1:
                if (!(_b < requestsByLang_1.length)) return [3, 4];
                _c = requestsByLang_1[_b], toLang = _c[0], langRequests = _c[1];
                return [5, _loop_2(toLang, langRequests)];
              case 2:
                _h.sent();
                _h.label = 3;
              case 3:
                _b++;
                return [3, 1];
              case 4:
                this.broadcastUpdate();
                console.log("[TranslationPool] Completed processing ".concat(requestsToProcess.length, " queued requests: ").concat(successCount, " success, ").concat(failCount, " failed (batch processing)"));
                if (this.onQueueProcessed) {
                  this.onQueueProcessed(requestsToProcess.length);
                }
                if (failCount > 0) {
                  console.warn("[TranslationPool] ".concat(failCount, " requests failed after ").concat(maxRetries, " retries"));
                }
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.hasQueuedRequests = function() {
        return this.queuedRequests.length > 0;
      };
      TranslationPool2.prototype.clearQueuedRequests = function() {
        console.log("Clearing ".concat(this.queuedRequests.length, " queued requests"));
        this.queuedRequests = [];
        this.pendingResolutions = {};
      };
      TranslationPool2.prototype.isLoading = function() {
        return this.loading;
      };
      TranslationPool2.prototype.isLanguageLoaded = function(fingerprint, toLang) {
        if (toLang === void 0) {
          var checkedToLang = fingerprint;
          for (var _i = 0, _a = this.loadedCombinations; _i < _a.length; _i++) {
            var key = _a[_i];
            if (key.endsWith(":".concat(checkedToLang))) {
              return true;
            }
          }
          return false;
        }
        var poolKey = this.getPoolKey(fingerprint, toLang);
        return this.loadedCombinations.has(poolKey);
      };
      TranslationPool2.prototype.initialize = function(toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var commonPoolKey, commonPool, hasLocalCache, fpPoolKey, fpPool, fpPoolKey, newLangTotal, fpPoolKey, fpPool, maxOtherLangSize, _i, _a, _b, poolKey, pool, shouldForceServerSync, allExistingTexts, existingInNewLang, _c, _d, _e, poolKey, pool, _f, _g, text, _h, _j, text, missingTexts, _k, allExistingTexts_1, text, error_3;
          var _l;
          return __generator(this, function(_m) {
            switch (_m.label) {
              case 0:
                if (this.loading) {
                  console.log("[TranslationPool] Already loading, skipping duplicate initialize");
                  return [
                    2
                    /*return*/
                  ];
                }
                this.clearQueuedRequests();
                this.loading = true;
                this.currentToLang = toLang;
                _m.label = 1;
              case 1:
                _m.trys.push([1, 10, 11, 12]);
                console.log("[TranslationPool] Starting pool initialization... (toLang: ".concat(toLang, ")"));
                return [4, this.loadLanguageFromStorage("common", toLang)];
              case 2:
                _m.sent();
                commonPoolKey = this.getPoolKey("common", toLang);
                commonPool = this.pools.get(commonPoolKey);
                hasLocalCache = commonPool && commonPool.size > 0;
                if (!this.currentFingerprint) return [3, 4];
                return [4, this.loadLanguageFromStorage(this.currentFingerprint, toLang)];
              case 3:
                _m.sent();
                fpPoolKey = this.getPoolKey(this.currentFingerprint, toLang);
                fpPool = this.pools.get(fpPoolKey);
                if (fpPool && fpPool.size > 0) {
                  hasLocalCache = true;
                }
                _m.label = 4;
              case 4:
                this.loadedCombinations.add(commonPoolKey);
                if (this.currentFingerprint) {
                  fpPoolKey = this.getPoolKey(this.currentFingerprint, toLang);
                  this.loadedCombinations.add(fpPoolKey);
                }
                newLangTotal = (commonPool === null || commonPool === void 0 ? void 0 : commonPool.size) || 0;
                if (this.currentFingerprint) {
                  fpPoolKey = this.getPoolKey(this.currentFingerprint, toLang);
                  fpPool = this.pools.get(fpPoolKey);
                  if (fpPool) {
                    newLangTotal += fpPool.size;
                  }
                }
                maxOtherLangSize = 0;
                for (_i = 0, _a = this.pools.entries(); _i < _a.length; _i++) {
                  _b = _a[_i], poolKey = _b[0], pool = _b[1];
                  if (!poolKey.endsWith(":".concat(toLang))) {
                    if (pool.size > maxOtherLangSize) {
                      maxOtherLangSize = pool.size;
                    }
                  }
                }
                shouldForceServerSync = hasLocalCache && maxOtherLangSize > 0 && newLangTotal < maxOtherLangSize * 0.5;
                if (!(hasLocalCache && !shouldForceServerSync)) return [3, 5];
                console.log("[TranslationPool] Using existing translations from local cache (no server fetch needed), loaded ".concat((commonPool === null || commonPool === void 0 ? void 0 : commonPool.size) || 0, " common + ").concat(this.currentFingerprint && ((_l = this.pools.get(this.getPoolKey(this.currentFingerprint, toLang))) === null || _l === void 0 ? void 0 : _l.size) || 0, " fingerprint entries"));
                return [3, 8];
              case 5:
                if (shouldForceServerSync) {
                  console.log("[TranslationPool] Local cache has only ".concat(newLangTotal, " entries but largest other language has ").concat(maxOtherLangSize, " - forcing server sync to get auto-translated results"));
                } else {
                  console.log("Loading all translations from server for ".concat(toLang, " for cache synchronization (no local cache found)"));
                }
                return [4, this.loadFingerprintTranslations("common", void 0, toLang)];
              case 6:
                _m.sent();
                console.log("[TranslationPool] Common translations loaded for ".concat(toLang));
                if (!this.currentFingerprint) return [3, 8];
                return [4, this.loadFingerprintTranslations(this.currentFingerprint, this.currentFingerprint, toLang)];
              case 7:
                _m.sent();
                console.log("[TranslationPool] ".concat(this.currentFingerprint, " translations loaded for ").concat(toLang));
                _m.label = 8;
              case 8:
                this.broadcastUpdate();
                console.log("[TranslationPool] Pool initialization completed for ".concat(toLang, " (local cache: ").concat(hasLocalCache ? "used" : "not found, fetched from server", ")"));
                if (this.onPoolInitialized) {
                  this.onPoolInitialized();
                }
                return [4, this.processQueuedRequests()];
              case 9:
                _m.sent();
                if (this.onCompensationTranslate && this.pools.size > 0) {
                  allExistingTexts = /* @__PURE__ */ new Set();
                  existingInNewLang = /* @__PURE__ */ new Set();
                  for (_c = 0, _d = this.pools.entries(); _c < _d.length; _c++) {
                    _e = _d[_c], poolKey = _e[0], pool = _e[1];
                    if (poolKey.endsWith(":".concat(toLang))) {
                      for (_f = 0, _g = pool.keys(); _f < _g.length; _f++) {
                        text = _g[_f];
                        existingInNewLang.add(text);
                      }
                    } else {
                      for (_h = 0, _j = pool.keys(); _h < _j.length; _h++) {
                        text = _j[_h];
                        allExistingTexts.add(text);
                      }
                    }
                  }
                  missingTexts = [];
                  for (_k = 0, allExistingTexts_1 = allExistingTexts; _k < allExistingTexts_1.length; _k++) {
                    text = allExistingTexts_1[_k];
                    if (!existingInNewLang.has(text)) {
                      missingTexts.push(text);
                    }
                  }
                  if (missingTexts.length > 0) {
                    console.log("[TranslationPool] Found ".concat(missingTexts.length, " texts missing in new language ").concat(toLang, ", triggering compensation translation"));
                    this.onCompensationTranslate(missingTexts, toLang);
                  } else {
                    console.log("[TranslationPool] No missing texts found in new language ".concat(toLang, ", no compensation needed"));
                  }
                }
                return [3, 12];
              case 10:
                error_3 = _m.sent();
                console.error("[TranslationPool] Pool initialization failed for ".concat(toLang, ":"), error_3);
                throw error_3;
              case 11:
                this.loading = false;
                return [
                  7
                  /*endfinally*/
                ];
              case 12:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.loadFingerprintTranslations = function(fp, fingerprint, toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var poolKey, pool, updatedCount, addedCount, jsonRequest, req, stream, batchCount, _a, stream_2, stream_2_1, response, e_5_1, error_4;
          var _this = this;
          var _b, e_5, _c, _d;
          return __generator(this, function(_e) {
            switch (_e.label) {
              case 0:
                console.log("[TranslationPool] Loading translations for fingerprint=".concat(fp, ", toLang=").concat(toLang, "..."));
                poolKey = this.getPoolKey(fp, toLang);
                this.loadLanguageFromStorage(fp, toLang);
                pool = this.pools.get(poolKey);
                if (!pool) {
                  pool = /* @__PURE__ */ new Map();
                  this.pools.set(poolKey, pool);
                }
                updatedCount = 0;
                addedCount = 0;
                jsonRequest = {
                  dstLang: toLang
                };
                if (this.senseId && this.senseId.length > 0) {
                  jsonRequest.senseId = this.senseId;
                }
                if (fingerprint) {
                  jsonRequest.fingerprint = fingerprint;
                }
                if (this.defaultFromLang) {
                  jsonRequest.srcLang = this.defaultFromLang;
                }
                req = TranslateStreamRequest.fromJson(jsonRequest);
                console.log("[TranslationPool] Sending batch initialization request:", jsonRequest);
                _e.label = 1;
              case 1:
                _e.trys.push([1, 14, , 15]);
                stream = this.client.client.translateStream(req);
                batchCount = 0;
                _e.label = 2;
              case 2:
                _e.trys.push([2, 7, 8, 13]);
                _a = true, stream_2 = __asyncValues3(stream);
                _e.label = 3;
              case 3:
                return [4, stream_2.next()];
              case 4:
                if (!(stream_2_1 = _e.sent(), _b = stream_2_1.done, !_b)) return [3, 6];
                _d = stream_2_1.value;
                _a = false;
                response = _d;
                batchCount++;
                console.log("[TranslationPool] Received batch #".concat(batchCount, ", ").concat(Object.keys(response.translation || {}).length, " entries"));
                if (!response.translation)
                  return [3, 5];
                Object.entries(response.translation).forEach(function(_a2) {
                  var _b2, _c2;
                  var text = _a2[0], translate = _a2[1];
                  if (!text || text === "error") {
                    return;
                  }
                  var translateStr = translate;
                  var existing = pool === null || pool === void 0 ? void 0 : pool.get(text);
                  if (existing === void 0) {
                    addedCount++;
                  } else if (existing !== translateStr) {
                    updatedCount++;
                  }
                  pool === null || pool === void 0 ? void 0 : pool.set(text, translateStr);
                  var key = "".concat(text, "-").concat(fp);
                  if (_this.pendingResolutions[key]) {
                    var responseObj_1 = TranslateStreamResponse.fromJson({
                      originalText: text,
                      translation: (_b2 = {}, _b2[text] = translateStr, _b2),
                      timestamp: Date.now(),
                      finished: true,
                      batchIndex: 0
                    });
                    _this.pendingResolutions[key].resolveList.forEach(function(resolve) {
                      return resolve(responseObj_1);
                    });
                    delete _this.pendingResolutions[key];
                  }
                  if (fp !== "common") {
                    var commonKey = "".concat(text, "-common");
                    if (_this.pendingResolutions[commonKey]) {
                      var responseObj_2 = TranslateStreamResponse.fromJson({
                        originalText: text,
                        translation: (_c2 = {}, _c2[text] = translateStr, _c2),
                        timestamp: Date.now(),
                        finished: true,
                        batchIndex: 0
                      });
                      _this.pendingResolutions[commonKey].resolveList.forEach(function(resolve) {
                        return resolve(responseObj_2);
                      });
                      delete _this.pendingResolutions[commonKey];
                    }
                  }
                  if (_this.onTranslationLoaded) {
                    _this.onTranslationLoaded(text, translateStr);
                  }
                });
                _e.label = 5;
              case 5:
                _a = true;
                return [3, 3];
              case 6:
                return [3, 13];
              case 7:
                e_5_1 = _e.sent();
                e_5 = { error: e_5_1 };
                return [3, 13];
              case 8:
                _e.trys.push([8, , 11, 12]);
                if (!(!_a && !_b && (_c = stream_2.return))) return [3, 10];
                return [4, _c.call(stream_2)];
              case 9:
                _e.sent();
                _e.label = 10;
              case 10:
                return [3, 12];
              case 11:
                if (e_5) throw e_5.error;
                return [
                  7
                  /*endfinally*/
                ];
              case 12:
                return [
                  7
                  /*endfinally*/
                ];
              case 13:
                this.saveToStorage(fp, toLang);
                if (updatedCount > 0 || addedCount > 0) {
                  console.log("[TranslationPool] Loaded ".concat(fp, ":").concat(toLang, " - added ").concat(addedCount, ", updated ").concat(updatedCount, " from remote"));
                } else {
                  console.log("[TranslationPool] Finished loading ".concat(fp, ":").concat(toLang, " - no new entries added"));
                }
                this.loadedCombinations.add(poolKey);
                return [3, 15];
              case 14:
                error_4 = _e.sent();
                console.error("[TranslationPool] Failed to load ".concat(fp, ":").concat(toLang, " from server:"), error_4);
                throw error_4;
              case 15:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.addPreloadedTranslations = function(preloaded) {
        var _this = this;
        Object.entries(preloaded).forEach(function(_a) {
          var fingerprint = _a[0], langMap = _a[1];
          Object.entries(langMap).forEach(function(_a2) {
            var toLang = _a2[0], translations = _a2[1];
            var poolKey = _this.getPoolKey(fingerprint, toLang);
            var pool = _this.pools.get(poolKey);
            if (!pool) {
              pool = /* @__PURE__ */ new Map();
              _this.pools.set(poolKey, pool);
            }
            Object.entries(translations).forEach(function(_a3) {
              var text = _a3[0], translation = _a3[1];
              pool.set(text, translation);
              if (_this.onTranslationLoaded) {
                _this.onTranslationLoaded(text, translation);
              }
            });
            _this.loadedCombinations.add(poolKey);
            _this.saveToStorage(fingerprint, toLang);
          });
        });
        this.broadcastUpdate();
      };
      TranslationPool2.prototype.addTranslation = function(text, translation, toLang) {
        var fp = this.currentFingerprint || "common";
        var lang = toLang || this.currentToLang || "en";
        var poolKey = this.getPoolKey(fp, lang);
        var pool = this.pools.get(poolKey);
        if (!pool) {
          pool = /* @__PURE__ */ new Map();
          this.pools.set(poolKey, pool);
        }
        pool.set(text, translation);
        this.saveToStorage(fp, lang);
        this.broadcastUpdate(text, translation);
      };
      TranslationPool2.prototype.addTranslationToFingerprint = function(text, translation, fingerprint, toLang) {
        var poolKey = this.getPoolKey(fingerprint, toLang);
        var pool = this.pools.get(poolKey);
        if (!pool) {
          pool = /* @__PURE__ */ new Map();
          this.pools.set(poolKey, pool);
        }
        pool.set(text, translation);
        this.saveToStorage(fingerprint, toLang);
        this.broadcastUpdate(text, translation);
      };
      TranslationPool2.prototype.correctTranslation = function(text, correctedTranslation, fingerprint, toLang, fromLang) {
        return __awaiter(this, void 0, void 0, function() {
          var fp, lang, requestId, jsonRequest, req, stream, _a, stream_3, stream_3_1, response, e_6_1, error_5;
          var _b, e_6, _c, _d;
          return __generator(this, function(_e) {
            switch (_e.label) {
              case 0:
                fp = fingerprint || this.currentFingerprint || "common";
                lang = toLang || this.currentToLang;
                if (!lang) {
                  console.error("[TranslationPool] Cannot correct translation: target language not set");
                  return [2, { success: false, error: "Target language not set" }];
                }
                this.addTranslationToFingerprint(text, correctedTranslation, fp, lang);
                if (this.onTranslationUpdated) {
                  this.onTranslationUpdated(text, correctedTranslation);
                }
                _e.label = 1;
              case 1:
                _e.trys.push([1, 14, , 15]);
                requestId = "correct-".concat(Date.now(), "-").concat(Math.random().toString(36).substr(2, 9));
                jsonRequest = {
                  requestId,
                  text,
                  fromLang: fromLang || "",
                  toLang: lang,
                  fingerprint: fp,
                  isCorrection: true,
                  correctedTranslation
                };
                if (this.senseId && this.senseId.length > 0) {
                  jsonRequest.senseId = this.senseId;
                }
                req = TranslateStreamRequest.fromJson(jsonRequest);
                stream = this.client.client.translateStream(req);
                _e.label = 2;
              case 2:
                _e.trys.push([2, 7, 8, 13]);
                _a = true, stream_3 = __asyncValues3(stream);
                _e.label = 3;
              case 3:
                return [4, stream_3.next()];
              case 4:
                if (!(stream_3_1 = _e.sent(), _b = stream_3_1.done, !_b)) return [3, 6];
                _d = stream_3_1.value;
                _a = false;
                response = _d;
                if (response.finished) {
                  console.log('[TranslationPool] Correction saved for "'.concat(text, '" \u2192 "').concat(correctedTranslation, '"'));
                  return [2, { success: true }];
                }
                _e.label = 5;
              case 5:
                _a = true;
                return [3, 3];
              case 6:
                return [3, 13];
              case 7:
                e_6_1 = _e.sent();
                e_6 = { error: e_6_1 };
                return [3, 13];
              case 8:
                _e.trys.push([8, , 11, 12]);
                if (!(!_a && !_b && (_c = stream_3.return))) return [3, 10];
                return [4, _c.call(stream_3)];
              case 9:
                _e.sent();
                _e.label = 10;
              case 10:
                return [3, 12];
              case 11:
                if (e_6) throw e_6.error;
                return [
                  7
                  /*endfinally*/
                ];
              case 12:
                return [
                  7
                  /*endfinally*/
                ];
              case 13:
                return [2, { success: true }];
              case 14:
                error_5 = _e.sent();
                console.error('[TranslationPool] Failed to save correction for "'.concat(text, '":'), error_5);
                return [2, { success: false, error: error_5 instanceof Error ? error_5.message : String(error_5) }];
              case 15:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.put = function(text, fingerprint, translation, toLang) {
        if (!this.currentToLang) {
          this.currentToLang = toLang;
        }
        this.addTranslationToFingerprint(text, translation, fingerprint, toLang);
      };
      TranslationPool2.prototype.lookup = function(text, fingerprint, toLang) {
        var _this = this;
        var fp = fingerprint || this.currentFingerprint || "common";
        var lang = toLang || this.currentToLang || "en";
        var poolKey = this.getPoolKey(fp, lang);
        var pool = this.pools.get(poolKey);
        if (pool && pool.has(text)) {
          var translation = pool.get(text);
          var metadataKey = "".concat(text, "|").concat(lang);
          var metadata = this.entryMetadata.get(metadataKey);
          var now = Date.now();
          var staleThreshold = this.backgroundUpdateOptions.staleThresholdMs;
          if (this.backgroundUpdateOptions.enabled && (!metadata || now - metadata.lastUpdated > staleThreshold)) {
            setTimeout(function() {
              if (_this.updateCallback) {
                _this.updateCallback(text, lang);
                _this.updateEntryMetadata(text, lang);
              }
            }, 0);
          }
          return { found: true, fromCache: true, translation };
        }
        if (fp !== "common") {
          var commonPoolKey = this.getPoolKey("common", lang);
          var commonPool = this.pools.get(commonPoolKey);
          if (commonPool && commonPool.has(text)) {
            var translation = commonPool.get(text);
            var metadataKey = "".concat(text, "|").concat(lang);
            var metadata = this.entryMetadata.get(metadataKey);
            var now = Date.now();
            var staleThreshold = this.backgroundUpdateOptions.staleThresholdMs;
            if (this.backgroundUpdateOptions.enabled && (!metadata || now - metadata.lastUpdated > staleThreshold)) {
              setTimeout(function() {
                if (_this.updateCallback) {
                  _this.updateCallback(text, lang);
                  _this.updateEntryMetadata(text, lang);
                }
              }, 0);
            }
            return { found: true, fromCache: true, translation };
          }
        }
        return { found: false, fromCache: false };
      };
      TranslationPool2.prototype.hasAnyTranslations = function() {
        var toLang = this.currentToLang;
        if (!toLang)
          return false;
        for (var _i = 0, _a = this.pools.entries(); _i < _a.length; _i++) {
          var _b = _a[_i], poolKey = _b[0], pool = _b[1];
          if (poolKey.endsWith(":".concat(toLang)) && pool.size > 0) {
            return true;
          }
        }
        return false;
      };
      TranslationPool2.prototype.getCacheSize = function(fingerprint, toLang) {
        var targetLang = toLang || this.currentToLang || "en";
        if (fingerprint) {
          var poolKey = this.getPoolKey(fingerprint, targetLang);
          var pool = this.pools.get(poolKey);
          return (pool === null || pool === void 0 ? void 0 : pool.size) || 0;
        }
        var totalSize = 0;
        for (var _i = 0, _a = this.pools.entries(); _i < _a.length; _i++) {
          var _b = _a[_i], poolKey = _b[0], pool = _b[1];
          if (poolKey.endsWith(":".concat(targetLang))) {
            totalSize += pool.size;
          }
        }
        return totalSize;
      };
      TranslationPool2.prototype.getAllForFingerprint = function(fingerprint, toLang) {
        var poolKey = this.getPoolKey(fingerprint, toLang);
        var pool = this.pools.get(poolKey);
        var result = [];
        if (pool) {
          pool.forEach(function(translation, text) {
            result.push({ text, translation });
          });
        }
        return result;
      };
      TranslationPool2.prototype.getAllForCurrentLanguage = function() {
        var toLang = this.currentToLang;
        if (!toLang)
          return /* @__PURE__ */ new Map();
        var result = /* @__PURE__ */ new Map();
        for (var _i = 0, _a = this.pools.entries(); _i < _a.length; _i++) {
          var _b = _a[_i], poolKey = _b[0], pool = _b[1];
          if (poolKey.endsWith(":".concat(toLang))) {
            result.set(poolKey, new Map(pool));
          }
        }
        return result;
      };
      TranslationPool2.prototype.clearFingerprint = function(fingerprint) {
        var toLang = this.currentToLang;
        if (!toLang) {
          for (var _i = 0, _a = this.pools.keys(); _i < _a.length; _i++) {
            var key = _a[_i];
            if (key.startsWith("".concat(fingerprint, ":"))) {
              this.pools.delete(key);
              this.loadedCombinations.delete(key);
            }
          }
          return;
        }
        var poolKey = this.getPoolKey(fingerprint, toLang);
        this.pools.delete(poolKey);
        this.loadedCombinations.delete(poolKey);
        if (this.crossTabOptions.enabled) {
          var storageKey = this.getStorageKey(fingerprint, toLang);
          try {
            localStorage.removeItem(storageKey);
          } catch (e) {
            console.warn("Failed to remove from localStorage:", e);
          }
        }
        this.clearQueuedRequests();
      };
      TranslationPool2.prototype.clearAll = function() {
        this.pools.clear();
        this.loadedCombinations.clear();
        this.clearQueuedRequests();
        if (typeof localStorage !== "undefined" && this.crossTabOptions.enabled) {
          var prefix = "".concat(this.crossTabOptions.storageKeyPrefix).concat(this.senseId, "_");
          var keysToRemove = [];
          for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.startsWith(prefix)) {
              keysToRemove.push(key);
            }
          }
          keysToRemove.forEach(function(key2) {
            return localStorage.removeItem(key2);
          });
        }
        console.log("[TranslationPool] Cleared all cached translations");
      };
      TranslationPool2.prototype.clearCache = function() {
        this.clearAll();
      };
      TranslationPool2.prototype.clear = function() {
        this.clearAll();
      };
      TranslationPool2.prototype.setCurrentFingerprint = function(fingerprint, toLang) {
        return __awaiter(this, void 0, void 0, function() {
          var targetLang, oldFingerprint, poolKey, pool;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                targetLang = toLang || this.currentToLang;
                oldFingerprint = this.currentFingerprint;
                this.currentFingerprint = fingerprint;
                this.currentLanguageVersion++;
                console.log("[TranslationPool] Changed current fingerprint from ".concat(oldFingerprint, " to: ").concat(fingerprint));
                if (!(targetLang && fingerprint && fingerprint !== oldFingerprint)) return [3, 3];
                poolKey = this.getPoolKey(fingerprint, targetLang);
                this.loadLanguageFromStorage(fingerprint, targetLang);
                pool = this.pools.get(poolKey);
                if (!(pool && pool.size > 0)) return [3, 1];
                this.loadedCombinations.add(poolKey);
                console.log("[TranslationPool] Using cached translations for fingerprint: ".concat(fingerprint, " (").concat(targetLang, ") from localStorage (").concat(pool.size, " entries)"));
                return [3, 3];
              case 1:
                console.log("[TranslationPool] No local cache found, loading translations for fingerprint: ".concat(fingerprint, " (").concat(targetLang, ") from server"));
                return [4, this.loadFingerprintTranslations(fingerprint, fingerprint, targetLang)];
              case 2:
                _a.sent();
                console.log("[TranslationPool] Loaded translations for fingerprint: ".concat(fingerprint, " (").concat(targetLang, ")"));
                _a.label = 3;
              case 3:
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.setCurrentLanguage = function(toLang, fingerprint) {
        return __awaiter(this, void 0, void 0, function() {
          var newLang, oldLang, _i, _a, req, _b, _c, key, pending, _d, _e, reject;
          return __generator(this, function(_f) {
            switch (_f.label) {
              case 0:
                newLang = toLang;
                oldLang = this.currentToLang;
                if (fingerprint !== void 0 && fingerprint !== this.currentFingerprint) {
                  this.currentFingerprint = fingerprint;
                }
                if (this.queuedRequests.length > 0) {
                  console.log("[TranslationPool] Clearing ".concat(this.queuedRequests.length, " queued requests when switching language from ").concat(oldLang, " to ").concat(newLang));
                  for (_i = 0, _a = this.queuedRequests; _i < _a.length; _i++) {
                    req = _a[_i];
                    if (req.rejectFunction) {
                      req.rejectFunction(new Error("Language switched from ".concat(oldLang, " to ").concat(newLang, ", request cancelled")));
                    }
                  }
                  this.queuedRequests = [];
                }
                for (_b = 0, _c = Object.keys(this.pendingResolutions); _b < _c.length; _b++) {
                  key = _c[_b];
                  pending = this.pendingResolutions[key];
                  if (pending.rejectList) {
                    for (_d = 0, _e = pending.rejectList; _d < _e.length; _d++) {
                      reject = _e[_d];
                      reject(new Error("Language switched from ".concat(oldLang, " to ").concat(newLang, ", request cancelled")));
                    }
                  }
                  delete this.pendingResolutions[key];
                }
                this.currentToLang = newLang;
                this.currentLanguageVersion++;
                console.log("[TranslationPool] Changed current target language from ".concat(oldLang, " to: ").concat(newLang));
                if (this.client.isPersistentStreamConnected()) {
                  console.log("[TranslationPool] Language changed, stopping persistent stream to prevent cache corruption");
                  this.client.stopPersistentStream();
                }
                return [4, this.initialize(newLang)];
              case 1:
                _f.sent();
                return [
                  2
                  /*return*/
                ];
            }
          });
        });
      };
      TranslationPool2.prototype.getCurrentFingerprint = function() {
        return this.currentFingerprint;
      };
      TranslationPool2.prototype.getCurrentLanguage = function() {
        return this.currentToLang;
      };
      TranslationPool2.prototype.startBackgroundUpdateChecker = function() {
        var _this = this;
        if (!this.backgroundUpdateOptions.enabled || typeof window === "undefined") {
          return;
        }
        if (this.backgroundUpdateTimer) {
          clearInterval(this.backgroundUpdateTimer);
        }
        this.backgroundUpdateTimer = setInterval(function() {
          _this.checkForStaleTranslations();
        }, this.backgroundUpdateOptions.intervalMs);
        console.log("[TranslationPool] Started background update checker every ".concat(this.backgroundUpdateOptions.intervalMs, "ms"));
      };
      TranslationPool2.prototype.stopBackgroundUpdateChecker = function() {
        if (this.backgroundUpdateTimer) {
          clearInterval(this.backgroundUpdateTimer);
          this.backgroundUpdateTimer = null;
          console.log("[TranslationPool] Stopped background update checker");
        }
      };
      TranslationPool2.prototype.checkForStaleTranslations = function() {
        var _this = this;
        if (!this.updateCallback || !this.currentToLang) {
          return;
        }
        var now = Date.now();
        var staleThreshold = this.backgroundUpdateOptions.staleThresholdMs;
        var staleEntries = [];
        this.entryMetadata.forEach(function(metadata, key) {
          if (now - metadata.lastUpdated > staleThreshold) {
            var _a = key.split("|"), text = _a[0], toLang = _a[1];
            staleEntries.push({ text, toLang });
          }
        });
        if (staleEntries.length === 0) {
          return;
        }
        var batchSize = this.backgroundUpdateOptions.batchSize;
        var staleToProcess = staleEntries.slice(0, batchSize);
        staleToProcess.forEach(function(_a) {
          var text = _a.text, toLang = _a.toLang;
          if (_this.updateCallback) {
            _this.updateCallback(text, toLang);
          }
        });
        console.log("[TranslationPool] Triggered update for ".concat(staleToProcess.length, " stale translations"));
      };
      TranslationPool2.prototype.updateEntryMetadata = function(text, toLang) {
        var key = "".concat(text, "|").concat(toLang);
        var existing = this.entryMetadata.get(key);
        this.entryMetadata.set(key, {
          lastUpdated: Date.now(),
          version: ((existing === null || existing === void 0 ? void 0 : existing.version) || 0) + 1
        });
      };
      return TranslationPool2;
    })()
  );
  var TranslationClient = (
    /** @class */
    (function() {
      function TranslationClient2(options) {
        var _this = this;
        var _a;
        this.persistentStream = null;
        this.persistentStreamWriter = null;
        this.persistentStreamReader = null;
        this.persistentStreamConnected = false;
        this.secureStoreToken = null;
        this.options = options;
        this.runtimeEnv = detectEnvironment();
        this.persistentStorage = this.selectPersistentStorage(options);
        if (options.platform === "expo" && ((_a = options.native) === null || _a === void 0 ? void 0 : _a.useSecureStore) !== false) {
          var secureStoreModule = tryLazyRequire("expo-secure-store", "SecureStore");
          if (secureStoreModule) {
            this.secureStoreToken = new ExpoSecureStoreToken(secureStoreModule);
          }
        }
        this.persistentStreamDisabled = options.disablePersistentStream === true || this.runtimeEnv.isReactNative || options.platform === "expo";
        var defaultBaseUrl = "https://api.hottol.com/laker";
        this.baseUrl = options.baseUrl ? options.baseUrl.replace(/\/$/, "") + "/api/v1/rpc/cr/translate" : defaultBaseUrl.replace(/\/$/, "") + "/api/v1/rpc/cr/translate";
        this.token = options.token;
        var urlRewriteInterceptor = function(next) {
          return function(req) {
            return __awaiter(_this, void 0, void 0, function() {
              var url, parts, filtered;
              return __generator(this, function(_a2) {
                switch (_a2.label) {
                  case 0:
                    url = new URL(req.url);
                    parts = url.pathname.split("/").filter(function(p) {
                      return p !== "";
                    });
                    filtered = parts.filter(function(segment) {
                      return !segment.includes(".");
                    });
                    if (filtered.length !== parts.length) {
                      url.pathname = "/" + filtered.join("/");
                      Object.defineProperty(req, "url", { value: url.toString(), writable: true, configurable: true });
                      console.debug("[TranslationClient] Rewrote URL:", req.url);
                    }
                    return [4, next(req)];
                  case 1:
                    return [2, _a2.sent()];
                }
              });
            });
          };
        };
        var urlObj = new URL(this.baseUrl);
        var pathParts = urlObj.pathname.split("/").filter(function(p) {
          return p !== "";
        });
        var filteredParts = pathParts.filter(function(segment) {
          return !segment.includes(".");
        });
        urlObj.pathname = "/" + filteredParts.join("/");
        var baseUrl = urlObj.toString();
        this.baseUrl = baseUrl;
        var baseInterceptors = [urlRewriteInterceptor];
        if (this.token) {
          baseInterceptors.push(function(next) {
            return function(req) {
              return __awaiter(_this, void 0, void 0, function() {
                return __generator(this, function(_a2) {
                  switch (_a2.label) {
                    case 0:
                      req.header.set("api-key-token", this.token);
                      return [4, next(req)];
                    case 1:
                      return [2, _a2.sent()];
                  }
                });
              });
            };
          });
        }
        var createConnectTransportFn = options.createConnectTransport || createConnectTransport3;
        var combinedInterceptors = __spreadArray([], baseInterceptors, true);
        if (options.transport) {
          if (options.transport._interceptors) {
            combinedInterceptors = __spreadArray(__spreadArray([], baseInterceptors, true), options.transport._interceptors, true);
          }
          var existingBaseUrl = options.transport._baseUrl || baseUrl;
          if (!createConnectTransportFn) {
            this.transport = options.transport;
            console.debug("[TranslationClient] Using user-provided transport as-is (createConnectTransport unavailable)");
          } else {
            var cacheKey = getTransportCacheKey({
              baseUrl: existingBaseUrl,
              interceptors: combinedInterceptors,
              token: this.token
            });
            if (cachedTransports.has(cacheKey)) {
              this.transport = cachedTransports.get(cacheKey);
              console.debug("[TranslationClient] Reusing cached transport for", existingBaseUrl);
            } else {
              var newTransport = createConnectTransportFn({
                baseUrl: existingBaseUrl,
                useHttpGet: false,
                useBinary: false,
                interceptors: combinedInterceptors
              });
              newTransport._baseUrl = existingBaseUrl;
              newTransport._interceptors = combinedInterceptors;
              this.transport = newTransport;
              cachedTransports.set(cacheKey, this.transport);
              console.debug("[TranslationClient] Recreated user-provided transport with base interceptors added");
            }
          }
        } else {
          if (!createConnectTransport3) {
            throw new Error("createConnectTransport is not initialized. If you are using pure ESM in Node.js, you need to manually create and provide the transport. See documentation for details.");
          }
          var cacheKey = getTransportCacheKey({
            baseUrl,
            interceptors: combinedInterceptors,
            token: this.token
          });
          if (cachedTransports.has(cacheKey)) {
            this.transport = cachedTransports.get(cacheKey);
            console.debug("[TranslationClient] Reusing cached transport for", baseUrl);
          } else {
            var originalTransport = createConnectTransportFn({
              baseUrl,
              useHttpGet: false,
              useBinary: false,
              interceptors: combinedInterceptors
            });
            originalTransport._baseUrl = baseUrl;
            originalTransport._interceptors = combinedInterceptors;
            this.transport = originalTransport;
            cachedTransports.set(cacheKey, this.transport);
            console.debug("[TranslationClient] Created new transport and cached for reuse");
          }
        }
        this.client = createClient(TranslationService, this.transport);
        this.senseId = options.senseId;
        this.defaultFromLang = options.defaultFromLang || "en";
        this.pool = new TranslationPool(this, this.senseId, {
          crossTab: options.crossTab,
          backgroundUpdate: options.backgroundUpdate,
          persistentStorage: options.persistentStorage,
          defaultFromLang: this.defaultFromLang,
          // 移动端默认禁用 backgroundUpdate（后台挂起后定时器冻结）
          backgroundUpdateEnabled: this.shouldEnableBackgroundUpdate(options)
        });
      }
      TranslationClient2.prototype.selectPersistentStorage = function(options) {
        var _a, _b;
        var nativeOpts = options.native;
        if (options.platform === "expo" || this.runtimeEnv.isReactNative && !this.runtimeEnv.hasLocalStorage) {
          if ((nativeOpts === null || nativeOpts === void 0 ? void 0 : nativeOpts.useAsyncStorage) !== false) {
            var asyncStorage = tryLazyRequire("@react-native-async-storage/async-storage", "AsyncStorage");
            if (asyncStorage) {
              return new AsyncStorageAdapter(asyncStorage);
            }
          }
          return new MemoryStorage();
        }
        if (this.runtimeEnv.hasLocalStorage) {
          return new LocalStorageAdapter((_b = (_a = options.crossTab) === null || _a === void 0 ? void 0 : _a.storageKeyPrefix) !== null && _b !== void 0 ? _b : "laker_translation_");
        }
        return new MemoryStorage();
      };
      TranslationClient2.prototype.shouldEnableBackgroundUpdate = function(options) {
        var _a, _b, _c;
        if (this.runtimeEnv.isReactNative || options.platform === "expo") {
          return ((_a = options.backgroundUpdate) === null || _a === void 0 ? void 0 : _a.enabled) === true;
        }
        return (_c = (_b = options.backgroundUpdate) === null || _b === void 0 ? void 0 : _b.enabled) !== null && _c !== void 0 ? _c : false;
      };
      TranslationClient2.prototype.translate = function(text, toLang, fromLang, fingerprint) {
        return __awaiter(this, void 0, void 0, function() {
          var actualFromLang, actualFingerprint, currentLang, currentFingerprint, lookup, response;
          var _this = this;
          var _a;
          return __generator(this, function(_b) {
            switch (_b.label) {
              case 0:
                actualFromLang = fromLang || this.defaultFromLang;
                actualFingerprint = (_a = fingerprint !== null && fingerprint !== void 0 ? fingerprint : this.pool.getCurrentFingerprint()) !== null && _a !== void 0 ? _a : "common";
                currentLang = this.pool.getCurrentLanguage();
                if (!(currentLang === null || currentLang !== toLang)) return [3, 2];
                console.log("[TranslationClient] Language changed from ".concat(currentLang, " to ").concat(toLang, ", auto-loading translation pool"));
                return [4, this.pool.setCurrentLanguage(toLang, actualFingerprint)];
              case 1:
                _b.sent();
                _b.label = 2;
              case 2:
                currentFingerprint = this.pool.getCurrentFingerprint();
                if (!(fingerprint !== void 0 && fingerprint !== currentFingerprint)) return [3, 4];
                console.log("[TranslationClient] Fingerprint changed from ".concat(currentFingerprint, " to ").concat(fingerprint, ", auto-loading translations"));
                return [4, this.pool.setCurrentFingerprint(fingerprint, toLang)];
              case 3:
                _b.sent();
                _b.label = 4;
              case 4:
                lookup = this.pool.lookup(text, actualFingerprint, toLang);
                if (lookup.found && lookup.translation) {
                  return [2, lookup.translation];
                }
                if (!!this.pool.isLanguageLoaded(actualFingerprint, toLang)) return [3, 6];
                return [4, this.pool.initialize(toLang)];
              case 5:
                _b.sent();
                _b.label = 6;
              case 6:
                if (this.persistentStreamConnected && this.persistentStreamWriter) {
                  return [2, new Promise(function(resolve, reject) {
                    var requestId = "".concat(text, "-").concat(Date.now(), "-").concat(Math.random());
                    var req = TranslateStreamRequest.fromJson({
                      text,
                      senseId: _this.senseId,
                      toLang,
                      fromLang: actualFromLang,
                      fingerprint: actualFingerprint,
                      requestId,
                      persistent: true
                    });
                    _this.pool.addPendingResolver(requestId, function(response2) {
                      resolve(response2.translation[text] || text);
                    }, reject);
                    _this.persistentStreamWriter(req).catch(function(err) {
                      console.error("[TranslationClient] Failed to send request on persistent stream:", err);
                      reject(err);
                    });
                  })];
                }
                return [4, this.pool.queueTranslationRequest({
                  text,
                  toLang,
                  fromLang: actualFromLang,
                  fingerprint: actualFingerprint
                })];
              case 7:
                response = _b.sent();
                return [2, response.translation[text] || text];
            }
          });
        });
      };
      TranslationClient2.prototype.translateWithDetails = function(text_1, toLang_1, fromLang_1, fingerprint_1) {
        return __awaiter(this, arguments, void 0, function(text, toLang, fromLang, fingerprint, timeoutMs) {
          var actualFromLang, actualFingerprint, req, lastResponse, received, stream_4, timeoutPromise, streamPromise, error_6;
          var _this = this;
          var _a;
          if (timeoutMs === void 0) {
            timeoutMs = 3e4;
          }
          return __generator(this, function(_b) {
            switch (_b.label) {
              case 0:
                actualFromLang = fromLang || this.defaultFromLang;
                actualFingerprint = (_a = fingerprint !== null && fingerprint !== void 0 ? fingerprint : this.pool.getCurrentFingerprint()) !== null && _a !== void 0 ? _a : "common";
                req = TranslateStreamRequest.fromJson({
                  text,
                  toLang,
                  fromLang: actualFromLang,
                  fingerprint: actualFingerprint
                });
                console.log('[TranslationClient] Requesting translation for "'.concat(text, '", fingerprint=').concat(actualFingerprint, ", toLang=").concat(toLang));
                console.log("[TranslationClient] Request:", req);
                lastResponse = null;
                received = 0;
                _b.label = 1;
              case 1:
                _b.trys.push([1, 3, , 4]);
                stream_4 = this.client.translateStream(req);
                timeoutPromise = new Promise(function(_, reject) {
                  setTimeout(function() {
                    reject(new Error("Translation timeout after ".concat(timeoutMs, 'ms for "').concat(text, '"')));
                  }, timeoutMs);
                });
                streamPromise = (function() {
                  return __awaiter(_this, void 0, void 0, function() {
                    var _a2, stream_5, stream_5_1, response, e_7_1;
                    var _b2, e_7, _c, _d;
                    return __generator(this, function(_e) {
                      switch (_e.label) {
                        case 0:
                          _e.trys.push([0, 5, 6, 11]);
                          _a2 = true, stream_5 = __asyncValues3(stream_4);
                          _e.label = 1;
                        case 1:
                          return [4, stream_5.next()];
                        case 2:
                          if (!(stream_5_1 = _e.sent(), _b2 = stream_5_1.done, !_b2)) return [3, 4];
                          _d = stream_5_1.value;
                          _a2 = false;
                          response = _d;
                          received++;
                          console.log("[TranslationClient] Received chunk ".concat(received, ":"), response);
                          lastResponse = response;
                          if (response.finished) {
                            return [3, 4];
                          }
                          _e.label = 3;
                        case 3:
                          _a2 = true;
                          return [3, 1];
                        case 4:
                          return [3, 11];
                        case 5:
                          e_7_1 = _e.sent();
                          e_7 = { error: e_7_1 };
                          return [3, 11];
                        case 6:
                          _e.trys.push([6, , 9, 10]);
                          if (!(!_a2 && !_b2 && (_c = stream_5.return))) return [3, 8];
                          return [4, _c.call(stream_5)];
                        case 7:
                          _e.sent();
                          _e.label = 8;
                        case 8:
                          return [3, 10];
                        case 9:
                          if (e_7) throw e_7.error;
                          return [
                            7
                            /*endfinally*/
                          ];
                        case 10:
                          return [
                            7
                            /*endfinally*/
                          ];
                        case 11:
                          return [2, lastResponse];
                      }
                    });
                  });
                })();
                return [4, Promise.race([streamPromise, timeoutPromise])];
              case 2:
                lastResponse = _b.sent();
                return [3, 4];
              case 3:
                error_6 = _b.sent();
                console.error('[TranslationClient] Translation failed for "'.concat(text, '":'), error_6);
                throw error_6;
              case 4:
                if (lastResponse) {
                  console.log("[TranslationClient] Translation complete, final response:", lastResponse);
                  return [2, lastResponse];
                }
                console.error('[TranslationClient] No translation response received for "'.concat(text, '"'));
                throw new Error("No translation response received");
            }
          });
        });
      };
      TranslationClient2.prototype.translateBatchUncached = function(texts, toLang, fingerprint) {
        var req = TranslateStreamRequest.fromJson({
          senseId: this.senseId,
          dstLang: toLang,
          fingerprint,
          persistent: false,
          texts: texts.map(function(t) {
            return {
              text: t.text,
              fromLang: t.fromLang
            };
          })
        });
        var stream = this.client.translateStream(req);
        return stream;
      };
      TranslationClient2.prototype.translateStream = function(senseId, dstLang, fingerprint) {
        var req = TranslateStreamRequest.fromJson({
          senseId,
          dstLang
        });
        if (fingerprint) {
          req.fingerprint = fingerprint;
        }
        return this.client.translateStream(req);
      };
      TranslationClient2.prototype.getSenseTranslations = function(options) {
        return __awaiter(this, void 0, void 0, function() {
          var req;
          return __generator(this, function(_a) {
            switch (_a.label) {
              case 0:
                req = GetSenseTranslateRequest.fromJson({
                  senseId: options.senseId
                });
                if (options.fingerprint !== void 0) {
                  req.fingerprint = options.fingerprint;
                }
                if (options.page !== void 0) {
                  req.page = options.page;
                }
                if (options.pageSize !== void 0) {
                  req.pageSize = options.pageSize;
                }
                if (options.srcLang !== void 0) {
                  req.fromLang = options.srcLang;
                }
                if (options.dstLang !== void 0) {
                  req.toLang = options.dstLang;
                }
                return [4, this.client.getSenseTranslate(req)];
              case 1:
                return [2, _a.sent()];
            }
          });
        });
      };
      TranslationClient2.prototype.getSenseTranslate = function(options) {
        return __awaiter(this, void 0, void 0, function() {
          return __generator(this, function(_a) {
            return [2, this.getSenseTranslations(options)];
          });
        });
      };
      TranslationClient2.prototype.connect = function() {
        console.debug("[TranslationClient] connect() called - Connect RPC manages connections automatically");
      };
      TranslationClient2.prototype.createPool = function(senseId, options) {
        return new TranslationPool(this, senseId, options);
      };
      TranslationClient2.prototype.getClient = function() {
        return this.client;
      };
      TranslationClient2.prototype.startPersistentStream = function() {
        return __awaiter(this, void 0, void 0, function() {
          var req;
          var _this = this;
          return __generator(this, function(_a) {
            if (this.persistentStreamDisabled) {
              console.log("[TranslationClient] \u6301\u4E45\u6D41\u5DF2\u7981\u7528\uFF08\u79FB\u52A8\u7AEF\u73AF\u5883\uFF09\uFF0C\u4F7F\u7528\u6309\u9700\u6D41\u5F0F\u8BF7\u6C42");
              return [
                2
                /*return*/
              ];
            }
            if (this.persistentStreamConnected) {
              console.log("[TranslationClient] Persistent stream already connected");
              return [
                2
                /*return*/
              ];
            }
            if (this.persistentStream) {
              console.log("[TranslationClient] Persistent stream already started, reconnecting...");
            }
            console.log("[TranslationClient] Starting persistent streaming connection...");
            req = TranslateStreamRequest.fromJson({
              persistent: true
              // Mark as persistent connection on server side
            });
            this.persistentStream = this.client.translateStream(req);
            this.persistentStreamReader = function() {
              return __awaiter(_this, void 0, void 0, function() {
                var versionAtStart, _loop_5, this_3, _a2, _b, _c, state_2, e_8_1, error_7;
                var _this2 = this;
                var _d, e_8, _e, _f;
                return __generator(this, function(_g) {
                  switch (_g.label) {
                    case 0:
                      _g.trys.push([0, 13, , 14]);
                      versionAtStart = this.pool.currentLanguageVersion;
                      _g.label = 1;
                    case 1:
                      _g.trys.push([1, 6, 7, 12]);
                      _loop_5 = function() {
                        _f = _c.value;
                        _a2 = false;
                        var response = _f;
                        if (this_3.pool.currentLanguageVersion !== versionAtStart) {
                          console.log("[TranslationClient] Language version changed from ".concat(versionAtStart, " to ").concat(this_3.pool.currentLanguageVersion, " during persistent streaming - stopping old stream"));
                          this_3.stopPersistentStream();
                          return "break";
                        }
                        var resp = response;
                        if (resp.requestId) {
                          var pending = this_3.pool.pendingResolutions[resp.requestId];
                          if (pending) {
                            pending.resolveList.forEach(function(resolve) {
                              return resolve(response);
                            });
                            delete this_3.pool.pendingResolutions[resp.requestId];
                            if (resp.translation && Object.keys(resp.translation).length > 0) {
                              Object.entries(resp.translation).forEach(function(_a3) {
                                var _b2, _c2;
                                var text = _a3[0], translation = _a3[1];
                                var fp = (_b2 = _this2.pool.getCurrentFingerprint()) !== null && _b2 !== void 0 ? _b2 : "common";
                                var toLang = (_c2 = _this2.pool.getCurrentLanguage()) !== null && _c2 !== void 0 ? _c2 : "en";
                                _this2.pool.addTranslationToFingerprint(text, translation, fp, toLang);
                              });
                            }
                          }
                        }
                        if (resp.finished && !resp.requestId) {
                          console.log("[TranslationClient] Persistent stream finished by server, will reconnect on next request");
                          this_3.stopPersistentStream();
                          return "break";
                        }
                      };
                      this_3 = this;
                      _a2 = true, _b = __asyncValues3(this.persistentStream);
                      _g.label = 2;
                    case 2:
                      return [4, _b.next()];
                    case 3:
                      if (!(_c = _g.sent(), _d = _c.done, !_d)) return [3, 5];
                      state_2 = _loop_5();
                      if (state_2 === "break")
                        return [3, 5];
                      _g.label = 4;
                    case 4:
                      _a2 = true;
                      return [3, 2];
                    case 5:
                      return [3, 12];
                    case 6:
                      e_8_1 = _g.sent();
                      e_8 = { error: e_8_1 };
                      return [3, 12];
                    case 7:
                      _g.trys.push([7, , 10, 11]);
                      if (!(!_a2 && !_d && (_e = _b.return))) return [3, 9];
                      return [4, _e.call(_b)];
                    case 8:
                      _g.sent();
                      _g.label = 9;
                    case 9:
                      return [3, 11];
                    case 10:
                      if (e_8) throw e_8.error;
                      return [
                        7
                        /*endfinally*/
                      ];
                    case 11:
                      return [
                        7
                        /*endfinally*/
                      ];
                    case 12:
                      return [3, 14];
                    case 13:
                      error_7 = _g.sent();
                      console.error("[TranslationClient] Persistent stream reader error:", error_7);
                      Object.values(this.pool.pendingResolutions).forEach(function(pending) {
                        pending.rejectList.forEach(function(reject) {
                          return reject(error_7);
                        });
                      });
                      this.pool.pendingResolutions = {};
                      this.stopPersistentStream();
                      return [3, 14];
                    case 14:
                      return [
                        2
                        /*return*/
                      ];
                  }
                });
              });
            };
            this.persistentStreamConnected = true;
            this.persistentStreamReader().catch(function(err) {
              console.error("[TranslationClient] Unhandled error in persistent stream reader:", err);
            });
            this.persistentStreamWriter = function(req2) {
              return __awaiter(_this, void 0, void 0, function() {
                return __generator(this, function(_a2) {
                  if (!this.persistentStreamConnected || !this.persistentStream) {
                    console.log("[TranslationClient] Persistent stream not connected, restarting...");
                    this.startPersistentStream().catch(function(err) {
                      console.error("[TranslationClient] Failed to restart persistent stream:", err);
                    });
                  }
                  return [
                    2
                    /*return*/
                  ];
                });
              });
            };
            console.log("[TranslationClient] Persistent streaming connection started");
            return [
              2
              /*return*/
            ];
          });
        });
      };
      TranslationClient2.prototype.stopPersistentStream = function() {
        this.persistentStreamConnected = false;
        this.persistentStream = null;
        this.persistentStreamWriter = null;
        this.persistentStreamReader = null;
        Object.values(this.pool.pendingResolutions).forEach(function(pending) {
          pending.rejectList.forEach(function(reject) {
            return reject(new Error("Persistent stream stopped"));
          });
        });
        this.pool.pendingResolutions = {};
        console.log("[TranslationClient] Persistent streaming connection stopped");
      };
      TranslationClient2.prototype.isPersistentStreamConnected = function() {
        return this.persistentStreamConnected;
      };
      TranslationClient2.prototype.getSenseInfo = function() {
        return {
          senseId: this.senseId,
          defaultFromLang: this.defaultFromLang
        };
      };
      TranslationClient2.prototype.lookupSync = function(text, toLang, fromLang, fingerprint) {
        var _a;
        fromLang || this.defaultFromLang;
        var actualFingerprint = (_a = fingerprint !== null && fingerprint !== void 0 ? fingerprint : this.pool.getCurrentFingerprint()) !== null && _a !== void 0 ? _a : "common";
        return this.pool.lookup(text, actualFingerprint, toLang);
      };
      TranslationClient2.prototype.onTranslationUpdated = function(callback) {
        this.pool.setTranslationUpdatedCallback(callback);
      };
      TranslationClient2.prototype.onCompensationTranslate = function(callback) {
        this.pool.setCompensationTranslateCallback(callback);
      };
      TranslationClient2.prototype.clear = function() {
        this.pool.clear();
      };
      return TranslationClient2;
    })()
  );
  return __toCommonJS(translation_client_exports);
})();
