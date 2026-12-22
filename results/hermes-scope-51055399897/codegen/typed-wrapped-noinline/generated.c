
#include "hermes/VM/static_h.h"

#include <stdlib.h>


static uint32_t unit_index;
static inline SHSymbolID* get_symbols(SHUnit *);
static inline SHWritePropertyCacheEntry* get_write_prop_cache(SHUnit *);
static inline SHReadPropertyCacheEntry* get_read_prop_cache(SHUnit *);
static inline SHPrivateNameCacheEntry* get_private_name_cache(SHUnit *);
static const SHSrcLoc s_source_locations[];
static SHNativeFuncInfo s_function_info_table[];
static SHLegacyValue _0_global(SHRuntime *shr);
static SHLegacyValue _1_(SHRuntime *shr);
static SHLegacyValue _2_Array(SHRuntime *shr);
static SHLegacyValue _3_Array_1_(SHRuntime *shr);
static SHLegacyValue _4_Array_2_(SHRuntime *shr);
static SHLegacyValue _5_Array_3_(SHRuntime *shr);
static SHLegacyValue _6_length_4_(SHRuntime *shr);
static SHLegacyValue _7_Array_4_(SHRuntime *shr);
static SHLegacyValue _8_Array_5_(SHRuntime *shr);
static SHLegacyValue _9_Symbol(SHRuntime *shr);
static SHLegacyValue _10_Object(SHRuntime *shr);
static SHLegacyValue _11__1_(SHRuntime *shr);
static SHLegacyValue _12__2_(SHRuntime *shr);
static SHLegacyValue _13_mix(SHRuntime *shr);
static SHLegacyValue _14_numeric(SHRuntime *shr);
static SHLegacyValue _15_hermesProbeRun(SHRuntime *shr);
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:1:1
static SHLegacyValue _0_global(SHRuntime *shr) {
  _SH_MODEL();
  struct {
    SHLocals head;
    SHLegacyValue t0;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 9);
  locals.head.count =1;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();

L0:
  ;
  frame[1] = _sh_ljs_double(0);
  np0 = _sh_ljs_undefined();
  frame[2] = _sh_ljs_create_closure(shr, NULL, _1_, &s_function_info_table[1], shUnit);
  frame[3] = _sh_ljs_undefined();
  frame[8] = _sh_ljs_native_pointer(frame);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_pointer((void*)0);
  frame[5] = _sh_ljs_native_pointer((void*)0);
  frame[4] = _sh_ljs_native_uint32(0);
  np1 = _1_(shr);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:1:1
static SHLegacyValue _1_(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
    SHLegacyValue t2;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 10);
  locals.head.count =3;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  locals.t2 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();

L0:
  ;
  locals.t0 = _sh_ljs_create_environment(shr, NULL, 4);
  locals.t1 = _sh_ljs_empty();
  _sh_ljs_store_to_env(shr, locals.t0,locals.t1, 0);
  np0 = _sh_ljs_null();
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _2_Array, &s_function_info_table[2], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 0);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _3_Array_1_, &s_function_info_table[3], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 1);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _4_Array_2_, &s_function_info_table[4], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 2);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  _sh_ljs_store_to_env(shr, locals.t0,locals.t2, 1);
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _5_Array_3_, &s_function_info_table[5], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 3);
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _6_length_4_, &s_function_info_table[6], shUnit);
  _sh_ljs_store_to_env(shr, locals.t0,locals.t1, 0);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  _sh_ljs_store_to_env(shr, locals.t0,locals.t2, 2);
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _7_Array_4_, &s_function_info_table[7], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 4);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  _sh_ljs_store_to_env(shr, locals.t0,locals.t2, 3);
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _8_Array_5_, &s_function_info_table[8], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 5);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _9_Symbol, &s_function_info_table[9], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 6);
  locals.t1 = _sh_ljs_new_object_with_parent(shr, shUnit, &np0, 1);
  locals.t2 = locals.t1;
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _10_Object, &s_function_info_table[10], shUnit);
  _sh_ljs_put_by_id_strict_rjs(shr, shUnit, &locals.t1, get_symbols(shUnit)[5] /*prototype*/, &locals.t2, get_write_prop_cache(shUnit) + 7);
  np0 = _sh_ljs_undefined();
  frame[3] = _sh_ljs_create_closure(shr, &locals.t0, _11__1_, &s_function_info_table[11], shUnit);
  frame[4] = _sh_ljs_undefined();
  frame[2] = _sh_ljs_double(0);
  frame[1] = _sh_ljs_double(0);
  frame[9] = _sh_ljs_native_pointer(frame);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_pointer((void*)0);
  frame[5] = _sh_ljs_native_uint32(1);
  np1 = _11__1_(shr);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _2_Array(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _3_Array_1_(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _4_Array_2_(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _5_Array_3_(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// TypedLib:511:13
static SHLegacyValue _6_length_4_(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =1;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  locals.t0 = frame[-8];
  np0 = _sh_fastarray_length(shr, &locals.t0);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _7_Array_4_(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// none:0,0
static SHLegacyValue _8_Array_5_(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// TypedLib:1035:14
static SHLegacyValue _9_Symbol(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
    SHLegacyValue t2;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 10);
  locals.head.count =3;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  locals.t2 = _sh_ljs_undefined();
  if (_sh_ljs_is_undefined(frame[-6]))
    _sh_throw_type_error_ascii(shr, "Class constructor invoked without new");

L0:
  ;
  locals.t0 = _sh_ljs_get_global_object(shr);
  locals.t2 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t0, get_symbols(shUnit)[6] /*TypeError*/, get_read_prop_cache(shUnit) + 0);
  locals.t1 = _sh_ljs_create_this(shr, &locals.t2, &locals.t2, get_read_prop_cache(shUnit) + 1, &shUnit->object_literal_class_cache[3]);
  frame[1] = _sh_ljs_get_string(shr, get_symbols(shUnit)[7] /*Symbol is not a cons...*/);
  frame[4] = locals.t2;
  frame[3] = locals.t2;
  frame[2] = locals.t1;
  locals.t0 = _sh_ljs_call(shr, frame, 1);
  locals.t0 = _sh_ljs_is_object(locals.t0) ? locals.t0 : locals.t1;
  _sh_throw(shr, locals.t0);
}
// none:0,0
static SHLegacyValue _10_Object(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();

L0:
  ;
  np0 = _sh_ljs_undefined();
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:1:1
static SHLegacyValue _11__1_(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 9);
  locals.head.count =1;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();

L0:
  ;
  frame[1] = _sh_ljs_double(0);
  np0 = _sh_ljs_undefined();
  locals.t0 = _sh_ljs_get_env_from_closure(shr, frame[-7]);  frame[2] = _sh_ljs_create_closure(shr, &locals.t0, _12__2_, &s_function_info_table[12], shUnit);
  frame[3] = _sh_ljs_undefined();
  frame[8] = _sh_ljs_native_pointer(frame);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_pointer((void*)0);
  frame[5] = _sh_ljs_native_pointer((void*)0);
  frame[4] = _sh_ljs_native_uint32(0);
  np1 = _12__2_(shr);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:1:2
static SHLegacyValue _12__2_(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 9);
  locals.head.count =2;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();

L0:
  ;
  locals.t0 = _sh_ljs_get_env_from_closure(shr, frame[-7]);  locals.t0 = _sh_ljs_create_environment(shr, &locals.t0, 2);
  locals.t1 = _sh_ljs_create_closure(shr, NULL, _13_mix, &s_function_info_table[13], shUnit);
  _sh_ljs_store_to_env(shr, locals.t0,locals.t1, 0);
  locals.t1 = _sh_ljs_create_closure(shr, &locals.t0, _14_numeric, &s_function_info_table[14], shUnit);
  _sh_ljs_store_to_env(shr, locals.t0,locals.t1, 1);
  frame[1] = _sh_ljs_double(0);
  np0 = _sh_ljs_undefined();
  frame[2] = _sh_ljs_create_closure(shr, &locals.t0, _15_hermesProbeRun, &s_function_info_table[15], shUnit);
  frame[3] = _sh_ljs_undefined();
  frame[8] = _sh_ljs_native_pointer(frame);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_pointer((void*)0);
  frame[5] = _sh_ljs_native_pointer((void*)0);
  frame[4] = _sh_ljs_native_uint32(0);
  np1 = _15_hermesProbeRun(shr);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:2:1
static SHLegacyValue _13_mix(SHRuntime *shr) {
  struct {
    SHLocals head;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 1);
  locals.head.count =0;
  SHUnit *shUnit = shr->units[unit_index];
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();
  SHLegacyValue np2 = _sh_ljs_undefined();

L0:
  ;
  np1 = _sh_ljs_double(33);
  np0 = _sh_ljs_param(frame, 1);
  np0 = _sh_ljs_double(_sh_ljs_get_double(np0) * _sh_ljs_get_double(np1));
  np1 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np0)));
  np2 = _sh_ljs_double(17);
  np0 = _sh_ljs_param(frame, 2);
  np0 = _sh_ljs_double(_sh_ljs_get_double(np0) * _sh_ljs_get_double(np2));
  np0 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np0)));
  np0 = _sh_ljs_double(_sh_ljs_get_double(np1) + _sh_ljs_get_double(np0));
  np2 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np0)));
  np1 = _sh_ljs_double(1023);
  np0 = _sh_ljs_double(7);
  np0 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np0));
  np0 = _sh_ljs_bit_and_rjs_inline(shr, &np0, &np1);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:6:1
static SHLegacyValue _14_numeric(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 11);
  locals.head.count =2;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();
  SHLegacyValue np2 = _sh_ljs_undefined();
  SHLegacyValue np3 = _sh_ljs_undefined();
  SHLegacyValue np4 = _sh_ljs_undefined();
  SHLegacyValue np5 = _sh_ljs_undefined();
  SHLegacyValue np6 = _sh_ljs_undefined();
  SHLegacyValue np7 = _sh_ljs_undefined();
  SHLegacyValue np8 = _sh_ljs_undefined();
  SHLegacyValue np9 = _sh_ljs_undefined();

L0:
  ;
  locals.t0 = _sh_ljs_get_env_from_closure(shr, frame[-7]);  np8 = _sh_ljs_param(frame, 1);
  np7 = _sh_ljs_param(frame, 2);
  np6 = _sh_ljs_double(0);
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np6) < _sh_ljs_get_double(np8));
  np5 = _sh_ljs_undefined();
  np4 = _sh_ljs_double(((struct HermesValueBase){.raw = 4593671619917905920u}).f64);
  np3 = _sh_ljs_double(1);
  np2 = _sh_ljs_double(0);
  np0 = _sh_ljs_double(0);
  np0 = _sh_ljs_double(0);
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L2;

L1:
  ;
  // PhiInst
  // PhiInst
  // PhiInst
  frame[4] = _sh_ljs_load_from_env(locals.t0, 0);
  frame[5] = _sh_ljs_undefined();
  frame[3] = _sh_ljs_double(0);
  frame[2] = np7;
  frame[1] = np2;
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(2);
  np9 = _13_mix(shr);
  np1 = _sh_ljs_double(_sh_ljs_get_double(np9) * _sh_ljs_get_double(np4));
  np0 = _sh_ljs_double(_sh_ljs_get_double(np0) + _sh_ljs_get_double(np1));
  np2 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np3));
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np2) < _sh_ljs_get_double(np8));
  np7 = np9;
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L2;

L2:
  ;
  // PhiInst
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
// benchmarks/static-hermes/.typed-probe/numeric/typed-wrapped-noinline/entry.ts:15:1
static SHLegacyValue _15_hermesProbeRun(SHRuntime *shr) {
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
    SHLegacyValue t2;
    SHLegacyValue t3;
    SHLegacyValue t4;
    SHLegacyValue t5;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 11);
  locals.head.count =6;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  locals.t2 = _sh_ljs_undefined();
  locals.t3 = _sh_ljs_undefined();
  locals.t4 = _sh_ljs_undefined();
  locals.t5 = _sh_ljs_undefined();
  SHLegacyValue np0 = _sh_ljs_undefined();
  SHLegacyValue np1 = _sh_ljs_undefined();
  SHLegacyValue np2 = _sh_ljs_undefined();
  SHLegacyValue np3 = _sh_ljs_undefined();
  SHLegacyValue np4 = _sh_ljs_undefined();
  SHLegacyValue np5 = _sh_ljs_undefined();
  SHLegacyValue np6 = _sh_ljs_undefined();
  SHLegacyValue np7 = _sh_ljs_undefined();
  SHLegacyValue np8 = _sh_ljs_undefined();
  SHLegacyValue np9 = _sh_ljs_undefined();

L0:
  ;
  locals.t1 = _sh_ljs_get_env_from_closure(shr, frame[-7]);  locals.t2 = _sh_ljs_get_env(shr, locals.t1, 1);
  locals.t0 = _sh_ljs_load_from_env(locals.t2, 2);
  locals.t0 = _sh_new_fastarray_with_proto(shr, &locals.t0, 4);
  locals.t3 = _sh_ljs_load_from_env(locals.t2, 1);
  locals.t4 = _sh_new_fastarray_with_proto(shr, &locals.t3, 2);
  np9 = _sh_ljs_double(1);
  _sh_fastarray_push(shr, &np9, &locals.t4);
  np8 = _sh_ljs_double(0);
  _sh_fastarray_push(shr, &np8, &locals.t4);
  _sh_fastarray_push(shr, &locals.t4, &locals.t0);
  locals.t4 = _sh_new_fastarray_with_proto(shr, &locals.t3, 2);
  np0 = _sh_ljs_double(100);
  _sh_fastarray_push(shr, &np0, &locals.t4);
  np0 = _sh_ljs_double(13);
  _sh_fastarray_push(shr, &np0, &locals.t4);
  _sh_fastarray_push(shr, &locals.t4, &locals.t0);
  locals.t4 = _sh_new_fastarray_with_proto(shr, &locals.t3, 2);
  np0 = _sh_ljs_double(1000);
  _sh_fastarray_push(shr, &np0, &locals.t4);
  np0 = _sh_ljs_double(42);
  _sh_fastarray_push(shr, &np0, &locals.t4);
  _sh_fastarray_push(shr, &locals.t4, &locals.t0);
  locals.t3 = _sh_new_fastarray_with_proto(shr, &locals.t3, 2);
  np0 = _sh_ljs_double(20000);
  _sh_fastarray_push(shr, &np0, &locals.t3);
  np7 = _sh_ljs_double(1023);
  _sh_fastarray_push(shr, &np7, &locals.t3);
  _sh_fastarray_push(shr, &locals.t3, &locals.t0);
  locals.t3 = _sh_ljs_load_from_env(locals.t2, 3);
  locals.t3 = _sh_new_fastarray_with_proto(shr, &locals.t3, 0);
  locals.t4 = _sh_ljs_load_from_env(locals.t2, 0);
  if (!(_sh_ljs_is_object(locals.t4))) _sh_throw_empty(shr);
  frame[4] = locals.t4;
  np0 = _sh_ljs_undefined();
  frame[5] = _sh_ljs_undefined();
  frame[3] = locals.t0;
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(0);
  np1 = _6_length_4_(shr);
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np8) < _sh_ljs_get_double(np1));
  np2 = _sh_ljs_double(0);
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L2;

L1:
  ;
  // PhiInst
  frame[4] = _sh_ljs_load_from_env(locals.t1, 1);
  locals.t5 = _sh_fastarray_load(shr, &locals.t0, _sh_ljs_get_double(np2));
  frame[2] = _sh_fastarray_load(shr, &locals.t5, _sh_ljs_get_double(np8));
  locals.t5 = _sh_fastarray_load(shr, &locals.t0, _sh_ljs_get_double(np2));
  frame[1] = _sh_fastarray_load(shr, &locals.t5, _sh_ljs_get_double(np9));
  frame[5] = _sh_ljs_undefined();
  frame[3] = _sh_ljs_double(0);
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(2);
  np1 = _14_numeric(shr);
  _sh_fastarray_push(shr, &np1, &locals.t3);
  np2 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np9));
  locals.t4 = _sh_ljs_load_from_env(locals.t2, 0);
  frame[4] = locals.t4;
  frame[5] = _sh_ljs_undefined();
  frame[3] = locals.t0;
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(0);
  np1 = _6_length_4_(shr);
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np2) < _sh_ljs_get_double(np1));
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L2;

L2:
  ;
  locals.t0 = _sh_ljs_get_global_object(shr);
  locals.t4 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t0, get_symbols(shUnit)[8] /*Date*/, get_read_prop_cache(shUnit) + 2);
  frame[4] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t4,get_symbols(shUnit)[9] /*now*/, get_read_prop_cache(shUnit) + 3);
  frame[5] = _sh_ljs_undefined();
  frame[3] = locals.t4;
  locals.t2 = _sh_ljs_call(shr, frame, 0);
  np2 = _sh_ljs_bit_and_rjs_inline(shr, &locals.t2, &np7);
  np4 = _sh_ljs_double(3);
  np3 = _sh_ljs_double(0);
  goto L3;
L3:
  ;
  // PhiInst
  frame[4] = _sh_ljs_load_from_env(locals.t1, 1);
  frame[5] = _sh_ljs_undefined();
  frame[3] = _sh_ljs_double(0);
  frame[2] = _sh_ljs_double(1000000);
  frame[1] = np2;
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(2);
  np1 = _14_numeric(shr);
  np3 = _sh_ljs_double(_sh_ljs_get_double(np3) + _sh_ljs_get_double(np9));
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np3) < _sh_ljs_get_double(np4));
  if(_sh_ljs_get_bool(np1)) goto L3;
  goto L4;

L4:
  ;
  locals.t4 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t0, get_symbols(shUnit)[8] /*Date*/, get_read_prop_cache(shUnit) + 4);
  frame[4] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t4,get_symbols(shUnit)[9] /*now*/, get_read_prop_cache(shUnit) + 5);
  frame[5] = _sh_ljs_undefined();
  frame[3] = locals.t4;
  locals.t2 = _sh_ljs_call(shr, frame, 0);
  np5 = _sh_ljs_double(8);
  np4 = _sh_ljs_double(0);
  np1 = _sh_ljs_double(0);
  goto L5;
L5:
  ;
  // PhiInst
  // PhiInst
  frame[4] = _sh_ljs_load_from_env(locals.t1, 1);
  np3 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np4));
  frame[1] = _sh_ljs_bit_and_rjs_inline(shr, &np3, &np7);
  frame[5] = _sh_ljs_undefined();
  frame[3] = _sh_ljs_double(0);
  frame[2] = _sh_ljs_double(1000000);
  frame[10] = _sh_ljs_native_pointer(frame);
  frame[9] = _sh_ljs_native_pointer((void*)0);
  frame[8] = _sh_ljs_native_pointer((void*)0);
  frame[7] = _sh_ljs_native_pointer((void*)0);
  frame[6] = _sh_ljs_native_uint32(2);
  np3 = _14_numeric(shr);
  np1 = _sh_ljs_double(_sh_ljs_get_double(np1) + _sh_ljs_get_double(np3));
  np4 = _sh_ljs_double(_sh_ljs_get_double(np4) + _sh_ljs_get_double(np9));
  np3 = _sh_ljs_bool(_sh_ljs_get_double(np4) < _sh_ljs_get_double(np5));
  if(_sh_ljs_get_bool(np3)) goto L5;
  goto L6;

L6:
  ;
  locals.t1 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t0, get_symbols(shUnit)[10] /*print*/, get_read_prop_cache(shUnit) + 6);
  locals.t4 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t0, get_symbols(shUnit)[8] /*Date*/, get_read_prop_cache(shUnit) + 7);
  frame[4] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t4,get_symbols(shUnit)[9] /*now*/, get_read_prop_cache(shUnit) + 8);
  frame[5] = _sh_ljs_undefined();
  frame[3] = locals.t4;
  locals.t0 = _sh_ljs_call(shr, frame, 0);
  locals.t2 = _sh_ljs_sub_rjs_inline(shr, &locals.t0, &locals.t2);
  locals.t0 = _sh_new_typed_object_with_buffer(shr, shUnit, &np0, 2, 0);
  _sh_prstore_object(shr, &locals.t0, 0, &locals.t3);
  _sh_prstore_number(shr, &locals.t0, 1, &np2);
  _sh_prstore_number(shr, &locals.t0, 2, &np1);
  _sh_prstore(shr, &locals.t0, 3, &locals.t2);
  frame[2] = locals.t0;
  // ImplicitMovInst
  // ImplicitMovInst
  // ImplicitMovInst
  frame[2] = _sh_ljs_call_builtin(shr, frame, 1, 7);
  frame[5] = _sh_ljs_undefined();
  frame[4] = locals.t1;
  frame[3] = _sh_ljs_undefined();
  locals.t0 = _sh_ljs_call(shr, frame, 1);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
static unsigned char s_literal_val_buffer[1] = {4,};
static unsigned char s_obj_key_buffer[9] = {84,0,0,1,0,2,0,3,0,};
static const SHShapeTableEntry s_obj_shape_table[] = {
  { .key_buffer_offset = 0, .num_props = 0 },
  { .key_buffer_offset = 0, .num_props = 0 },
  { .key_buffer_offset = 0, .num_props = 4 },
  { .key_buffer_offset = 0, .num_props = 0 },
};
static unsigned char s_regexp_storage[0] = {};
static const SHRegExpTableEntry s_regexp_table[] = {
};

static const SHSrcLoc s_source_locations[] = {
  { .filename_idx = 4, .line = 0, .column = 0 },
};

static SHNativeFuncInfo s_function_info_table[] = {
  { .name_index = 11, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 4, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 13, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 12, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 14, .arg_count = 0, .prohibit_invoke = 0, .kind = 0 },
  { .name_index = 15, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 4, .arg_count = 1, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 4, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 16, .arg_count = 2, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 17, .arg_count = 2, .prohibit_invoke = 2, .kind = 0 },
  { .name_index = 18, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
};
static const char s_ascii_pool[] = {
  's', 'e', 'e', 'n', '\0',
  's', 'e', 'e', 'd', '\0',
  's', 'u', 'm', '\0',
  'm', 's', '\0',
  '\0',
  'p', 'r', 'o', 't', 'o', 't', 'y', 'p', 'e', '\0',
  'T', 'y', 'p', 'e', 'E', 'r', 'r', 'o', 'r', '\0',
  'S', 'y', 'm', 'b', 'o', 'l', ' ', 'i', 's', ' ', 'n', 'o', 't', ' ', 'a', ' ', 'c', 'o', 'n', 's', 't', 'r', 'u', 'c', 't', 'o', 'r', '\0',
  'D', 'a', 't', 'e', '\0',
  'n', 'o', 'w', '\0',
  'p', 'r', 'i', 'n', 't', '\0',
  'g', 'l', 'o', 'b', 'a', 'l', '\0',
  'A', 'r', 'r', 'a', 'y', '\0',
  'l', 'e', 'n', 'g', 't', 'h', '\0',
  'S', 'y', 'm', 'b', 'o', 'l', '\0',
  'O', 'b', 'j', 'e', 'c', 't', '\0',
  'm', 'i', 'x', '\0',
  'n', 'u', 'm', 'e', 'r', 'i', 'c', '\0',
  'h', 'e', 'r', 'm', 'e', 's', 'P', 'r', 'o', 'b', 'e', 'R', 'u', 'n', '\0',
};
static const char16_t s_u16_pool[] = {
};
static const uint32_t s_strings[] = {0,4,1002569343,5,4,1002543045,10,3,3122771808,14,2,114644627,17,0,0,18,9,2155634493,28,9,2467505850,38,27,892550522,66,4,3442766438,71,3,2643923550,75,5,2794059355,81,6,615793799,88,5,3111565995,94,6,363462486,101,6,4220271922,108,6,2518018554,115,3,1570964411,119,7,3812846035,127,14,2241183443,};
#define CREATE_THIS_UNIT sh_export_this_unit
struct UnitData {
  SHUnit unit;
  SHSymbolID symbol_data[19];
  SHWritePropertyCacheEntry write_prop_cache_data[8];
  SHReadPropertyCacheEntry read_prop_cache_data[9];
  SHPrivateNameCacheEntry private_name_cache_data[0];
  SHCompressedPointer object_literal_class_cache[4];
};
SHUnit *CREATE_THIS_UNIT(void) {
  struct UnitData *unit_data = calloc(sizeof(struct UnitData), 1);
  *unit_data = (struct UnitData){.unit = {.index = &unit_index,.num_symbols =19, .num_write_prop_cache_entries = 8, .num_read_prop_cache_entries = 9, .ascii_pool = s_ascii_pool, .u16_pool = s_u16_pool,.strings = s_strings, .symbols = unit_data->symbol_data,.write_prop_cache = unit_data->write_prop_cache_data,.read_prop_cache = unit_data->read_prop_cache_data, .private_name_cache = unit_data->private_name_cache_data, .obj_key_buffer = s_obj_key_buffer, .obj_key_buffer_size = 9, .literal_val_buffer = s_literal_val_buffer, .literal_val_buffer_size = 1, .obj_shape_table = s_obj_shape_table, .obj_shape_table_count = 4, .object_literal_class_cache = unit_data->object_literal_class_cache, .regexp_storage = s_regexp_storage, .regexp_table = s_regexp_table, .num_regexps = 0, .source_locations = s_source_locations, .source_locations_size = 1, .unit_main = _0_global, .unit_main_info = &s_function_info_table[0], .unit_name = "sh_compiled" }};
  return (SHUnit *)unit_data;
}

SHSymbolID *get_symbols(SHUnit *unit) {
  return ((struct UnitData *)unit)->symbol_data;
}

SHWritePropertyCacheEntry *get_write_prop_cache(SHUnit *unit) {
  return ((struct UnitData *)unit)->write_prop_cache_data;
}
SHReadPropertyCacheEntry *get_read_prop_cache(SHUnit *unit) {
  return ((struct UnitData *)unit)->read_prop_cache_data;
}
SHPrivateNameCacheEntry *get_private_name_cache(SHUnit *unit) {
  return ((struct UnitData *)unit)->private_name_cache_data;
}

typedef struct SHConsoleContext SHConsoleContext;

SHConsoleContext *init_console_bindings(
    SHRuntime *shr, int scriptArgc, const char *const *scriptArgv);

void release_console_bindings(SHConsoleContext *consoleContext);

void free_console_context(SHConsoleContext *consoleContext);

bool run_event_loop(
    SHRuntime *shr,
    SHConsoleContext *consoleContext);

int main(int argc, char **argv) {
  int scriptArgc = 0;
  char **scriptArgv = NULL;
  int clArgc = argc;
  for (int i = 1; i < argc; ++i) {
    if (argv[i][0] == '-' && argv[i][1] == '-' && argv[i][2] == '\0') {
      scriptArgc = argc - i - 1;
      scriptArgv = argv + i + 1;
      clArgc = i;
      break;
    }
  }
  SHRuntime *shr = _sh_init(clArgc, argv);
  SHConsoleContext *consoleContext =
      init_console_bindings(shr, scriptArgc, (const char *const *)scriptArgv);
  bool success =
    _sh_initialize_units(shr, 1, CREATE_THIS_UNIT) &&
    run_event_loop(shr, consoleContext);
  release_console_bindings(consoleContext);
  _sh_done(shr);
  free_console_context(consoleContext);
  return success ? 0 : 1;
}
