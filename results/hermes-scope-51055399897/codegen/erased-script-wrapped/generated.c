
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
// benchmarks/static-hermes/.typed-probe/numeric/erased-script-wrapped/entry.js:1:1
static SHLegacyValue _0_global(SHRuntime *shr) {
  _SH_MODEL();
  struct {
    SHLocals head;
    SHLegacyValue t0;
    SHLegacyValue t1;
    SHLegacyValue t2;
    SHLegacyValue t3;
    SHLegacyValue t4;
  } locals;
  _sh_check_native_stack_overflow_inline(shr, &locals);
  SHLegacyValue *frame = _sh_enter(shr, &locals.head, 10);
  locals.head.count =5;
  SHUnit *shUnit = shr->units[unit_index];
  locals.t0 = _sh_ljs_undefined();
  locals.t1 = _sh_ljs_undefined();
  locals.t2 = _sh_ljs_undefined();
  locals.t3 = _sh_ljs_undefined();
  locals.t4 = _sh_ljs_undefined();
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
  SHLegacyValue np10 = _sh_ljs_undefined();
  SHLegacyValue np11 = _sh_ljs_undefined();
  SHLegacyValue np12 = _sh_ljs_undefined();
  SHLegacyValue np13 = _sh_ljs_undefined();
  SHLegacyValue np14 = _sh_ljs_undefined();
  SHLegacyValue np15 = _sh_ljs_undefined();
  SHLegacyValue np16 = _sh_ljs_undefined();
  SHLegacyValue np17 = _sh_ljs_undefined();

L0:
  ;
  locals.t0 = _sh_ljs_new_array(shr, 4);
  locals.t1 = _sh_ljs_new_array_with_buffer(shr, shUnit, 2, 2, 0);
  _sh_ljs_define_own_in_dense_array(shr, &locals.t0, &locals.t1, 0);
  locals.t1 = _sh_ljs_new_array_with_buffer(shr, shUnit, 2, 2, 9);
  _sh_ljs_define_own_in_dense_array(shr, &locals.t0, &locals.t1, 1);
  locals.t1 = _sh_ljs_new_array_with_buffer(shr, shUnit, 2, 2, 18);
  _sh_ljs_define_own_in_dense_array(shr, &locals.t0, &locals.t1, 2);
  locals.t1 = _sh_ljs_new_array_with_buffer(shr, shUnit, 2, 2, 27);
  _sh_ljs_define_own_in_dense_array(shr, &locals.t0, &locals.t1, 3);
  locals.t4 = _sh_ljs_new_array(shr, 0);
  locals.t1 = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t0,get_symbols(shUnit)[5] /*length*/, get_read_prop_cache(shUnit) + 0);
  np13 = _sh_ljs_double(0);
  np1 = _sh_ljs_bool(_sh_ljs_less_rjs_inline(shr, &np13, &locals.t1));
  np0 = _sh_ljs_undefined();
  np12 = _sh_ljs_double(1);
  np11 = _sh_ljs_double(33);
  np10 = _sh_ljs_double(17);
  np9 = _sh_ljs_double(1023);
  np8 = _sh_ljs_double(7);
  np7 = _sh_ljs_double(((struct HermesValueBase){.raw = 4593671619917905920u}).f64);
  np2 = _sh_ljs_double(0);
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L4;

L1:
  ;
  // PhiInst
  locals.t1 = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t4,get_symbols(shUnit)[6] /*push*/, get_read_prop_cache(shUnit) + 1);
  locals.t2 = _sh_ljs_get_by_val_rjs(shr,&locals.t0, &np2);
  locals.t3 = _sh_ljs_get_by_index_rjs(shr,&locals.t2, 0);
  locals.t2 = _sh_ljs_get_by_val_rjs(shr,&locals.t0, &np2);
  locals.t2 = _sh_ljs_get_by_index_rjs(shr,&locals.t2, 1);
  np3 = _sh_ljs_bool(_sh_ljs_less_rjs_inline(shr, &np13, &locals.t3));
  np4 = _sh_ljs_double(0);
  np1 = _sh_ljs_double(0);
  np1 = _sh_ljs_double(0);
  if(_sh_ljs_get_bool(np3)) goto L2;
  goto L3;

L2:
  ;
  // PhiInst
  // PhiInst
  // PhiInst
  np3 = _sh_ljs_mul_rjs_inline(shr, &locals.t2, &np11);
  np5 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np3)));
  np3 = _sh_ljs_double(_sh_ljs_get_double(np4) * _sh_ljs_get_double(np10));
  np3 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np3)));
  np3 = _sh_ljs_double(_sh_ljs_get_double(np5) + _sh_ljs_get_double(np3));
  np3 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np3)));
  np3 = _sh_ljs_double(_sh_ljs_get_double(np3) + _sh_ljs_get_double(np8));
  locals.t2 = _sh_ljs_bit_and_rjs_inline(shr, &np3, &np9);
  np3 = _sh_ljs_double(_sh_ljs_get_double(locals.t2) * _sh_ljs_get_double(np7));
  np1 = _sh_ljs_double(_sh_ljs_get_double(np1) + _sh_ljs_get_double(np3));
  np4 = _sh_ljs_double(_sh_ljs_get_double(np4) + _sh_ljs_get_double(np12));
  np3 = _sh_ljs_bool(_sh_ljs_less_rjs_inline(shr, &np4, &locals.t3));
  if(_sh_ljs_get_bool(np3)) goto L2;
  goto L3;

L3:
  ;
  // PhiInst
  frame[4] = _sh_ljs_undefined();
  frame[3] = locals.t1;
  frame[2] = locals.t4;
  frame[1] = np1;
  locals.t1 = _sh_ljs_call(shr, frame, 1);
  np2 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np12));
  locals.t1 = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t0,get_symbols(shUnit)[5] /*length*/, get_read_prop_cache(shUnit) + 2);
  np1 = _sh_ljs_bool(_sh_ljs_less_rjs_inline(shr, &np2, &locals.t1));
  if(_sh_ljs_get_bool(np1)) goto L1;
  goto L4;

L4:
  ;
  locals.t2 = _sh_ljs_get_global_object(shr);
  locals.t1 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t2, get_symbols(shUnit)[7] /*Date*/, get_read_prop_cache(shUnit) + 3);
  frame[3] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t1,get_symbols(shUnit)[8] /*now*/, get_read_prop_cache(shUnit) + 4);
  frame[4] = _sh_ljs_undefined();
  frame[2] = locals.t1;
  locals.t0 = _sh_ljs_call(shr, frame, 0);
  np2 = _sh_ljs_bit_and_rjs_inline(shr, &locals.t0, &np9);
  np4 = _sh_ljs_double(3);
  np6 = _sh_ljs_double(1000000);
  np3 = _sh_ljs_double(0);
  goto L5;
L5:
  ;
  // PhiInst
  np15 = _sh_ljs_double(0);
  np14 = _sh_ljs_double(0);
  np5 = np2;
  goto L6;
L6:
  ;
  // PhiInst
  // PhiInst
  // PhiInst
  np1 = _sh_ljs_double(_sh_ljs_get_double(np5) * _sh_ljs_get_double(np11));
  np16 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np1)));
  np1 = _sh_ljs_double(_sh_ljs_get_double(np15) * _sh_ljs_get_double(np10));
  np1 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np1)));
  np1 = _sh_ljs_double(_sh_ljs_get_double(np16) + _sh_ljs_get_double(np1));
  np1 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np1)));
  np1 = _sh_ljs_double(_sh_ljs_get_double(np1) + _sh_ljs_get_double(np8));
  np5 = _sh_ljs_bit_and_rjs_inline(shr, &np1, &np9);
  np1 = _sh_ljs_double(_sh_ljs_get_double(np5) * _sh_ljs_get_double(np7));
  np14 = _sh_ljs_double(_sh_ljs_get_double(np14) + _sh_ljs_get_double(np1));
  np15 = _sh_ljs_double(_sh_ljs_get_double(np15) + _sh_ljs_get_double(np12));
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np15) < _sh_ljs_get_double(np6));
  if(_sh_ljs_get_bool(np1)) goto L6;
  goto L7;

L7:
  ;
  np3 = _sh_ljs_double(_sh_ljs_get_double(np3) + _sh_ljs_get_double(np12));
  np1 = _sh_ljs_bool(_sh_ljs_get_double(np3) < _sh_ljs_get_double(np4));
  if(_sh_ljs_get_bool(np1)) goto L5;
  goto L8;

L8:
  ;
  locals.t1 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t2, get_symbols(shUnit)[7] /*Date*/, get_read_prop_cache(shUnit) + 5);
  frame[3] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t1,get_symbols(shUnit)[8] /*now*/, get_read_prop_cache(shUnit) + 6);
  frame[4] = _sh_ljs_undefined();
  frame[2] = locals.t1;
  locals.t3 = _sh_ljs_call(shr, frame, 0);
  np5 = _sh_ljs_double(8);
  np4 = _sh_ljs_double(0);
  np1 = _sh_ljs_double(0);
  goto L9;
L9:
  ;
  // PhiInst
  // PhiInst
  np3 = _sh_ljs_double(_sh_ljs_get_double(np2) + _sh_ljs_get_double(np4));
  np16 = _sh_ljs_bit_and_rjs_inline(shr, &np3, &np9);
  np15 = _sh_ljs_double(0);
  np3 = _sh_ljs_double(0);
  goto L10;
L10:
  ;
  // PhiInst
  // PhiInst
  // PhiInst
  np14 = _sh_ljs_double(_sh_ljs_get_double(np16) * _sh_ljs_get_double(np11));
  np17 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np14)));
  np14 = _sh_ljs_double(_sh_ljs_get_double(np15) * _sh_ljs_get_double(np10));
  np14 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np14)));
  np14 = _sh_ljs_double(_sh_ljs_get_double(np17) + _sh_ljs_get_double(np14));
  np14 = _sh_ljs_double((double)_sh_to_int32_double(_sh_ljs_get_double(np14)));
  np14 = _sh_ljs_double(_sh_ljs_get_double(np14) + _sh_ljs_get_double(np8));
  np16 = _sh_ljs_bit_and_rjs_inline(shr, &np14, &np9);
  np14 = _sh_ljs_double(_sh_ljs_get_double(np16) * _sh_ljs_get_double(np7));
  np3 = _sh_ljs_double(_sh_ljs_get_double(np3) + _sh_ljs_get_double(np14));
  np15 = _sh_ljs_double(_sh_ljs_get_double(np15) + _sh_ljs_get_double(np12));
  np14 = _sh_ljs_bool(_sh_ljs_get_double(np15) < _sh_ljs_get_double(np6));
  if(_sh_ljs_get_bool(np14)) goto L10;
  goto L11;

L11:
  ;
  np1 = _sh_ljs_double(_sh_ljs_get_double(np1) + _sh_ljs_get_double(np3));
  np4 = _sh_ljs_double(_sh_ljs_get_double(np4) + _sh_ljs_get_double(np12));
  np3 = _sh_ljs_bool(_sh_ljs_get_double(np4) < _sh_ljs_get_double(np5));
  if(_sh_ljs_get_bool(np3)) goto L9;
  goto L12;

L12:
  ;
  locals.t1 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t2, get_symbols(shUnit)[9] /*print*/, get_read_prop_cache(shUnit) + 7);
  locals.t0 = _sh_ljs_new_object_with_buffer(shr, shUnit, 1, 36);
  _sh_prstore_object(shr, &locals.t0, 0, &locals.t4);
  _sh_prstore(shr, &locals.t0, 1, &np2);
  _sh_prstore(shr, &locals.t0, 2, &np1);
  locals.t4 = _sh_ljs_try_get_by_id_rjs(shr,&locals.t2, get_symbols(shUnit)[7] /*Date*/, get_read_prop_cache(shUnit) + 8);
  frame[3] = _sh_ljs_get_by_id_rjs_inline(shr,&locals.t4,get_symbols(shUnit)[8] /*now*/, get_read_prop_cache(shUnit) + 9);
  frame[4] = _sh_ljs_undefined();
  frame[2] = locals.t4;
  locals.t2 = _sh_ljs_call(shr, frame, 0);
  locals.t2 = _sh_ljs_sub_rjs_inline(shr, &locals.t2, &locals.t3);
  _sh_prstore(shr, &locals.t0, 3, &locals.t2);
  // ImplicitMovInst
  // ImplicitMovInst
  // ImplicitMovInst
  frame[1] = locals.t0;
  frame[1] = _sh_ljs_call_builtin(shr, frame, 1, 7);
  frame[4] = _sh_ljs_undefined();
  frame[3] = locals.t1;
  frame[2] = _sh_ljs_undefined();
  locals.t0 = _sh_ljs_call(shr, frame, 1);
  _sh_leave(shr, &locals.head, frame);
  return np0;
}
static unsigned char s_literal_val_buffer[37] = {114,1,0,0,0,0,0,0,0,114,100,0,0,0,13,0,0,0,114,232,3,0,0,42,0,0,0,114,32,78,0,0,255,3,0,0,4,};
static unsigned char s_obj_key_buffer[9] = {84,0,0,1,0,2,0,3,0,};
static const SHShapeTableEntry s_obj_shape_table[] = {
  { .key_buffer_offset = 0, .num_props = 0 },
  { .key_buffer_offset = 0, .num_props = 4 },
};
static unsigned char s_regexp_storage[0] = {};
static const SHRegExpTableEntry s_regexp_table[] = {
};

static const SHSrcLoc s_source_locations[] = {
  { .filename_idx = 4, .line = 0, .column = 0 },
};

static SHNativeFuncInfo s_function_info_table[] = {
  { .name_index = 10, .arg_count = 0, .prohibit_invoke = 2, .kind = 0 },
};
static const char s_ascii_pool[] = {
  's', 'e', 'e', 'n', '\0',
  's', 'e', 'e', 'd', '\0',
  's', 'u', 'm', '\0',
  'm', 's', '\0',
  '\0',
  'l', 'e', 'n', 'g', 't', 'h', '\0',
  'p', 'u', 's', 'h', '\0',
  'D', 'a', 't', 'e', '\0',
  'n', 'o', 'w', '\0',
  'p', 'r', 'i', 'n', 't', '\0',
  'g', 'l', 'o', 'b', 'a', 'l', '\0',
};
static const char16_t s_u16_pool[] = {
};
static const uint32_t s_strings[] = {0,4,1002569343,5,4,1002543045,10,3,3122771808,14,2,114644627,17,0,0,18,6,363462486,25,4,1059174534,30,4,3442766438,35,3,2643923550,39,5,2794059355,45,6,615793799,};
#define CREATE_THIS_UNIT sh_export_this_unit
struct UnitData {
  SHUnit unit;
  SHSymbolID symbol_data[11];
  SHWritePropertyCacheEntry write_prop_cache_data[0];
  SHReadPropertyCacheEntry read_prop_cache_data[10];
  SHPrivateNameCacheEntry private_name_cache_data[0];
  SHCompressedPointer object_literal_class_cache[2];
};
SHUnit *CREATE_THIS_UNIT(void) {
  struct UnitData *unit_data = calloc(sizeof(struct UnitData), 1);
  *unit_data = (struct UnitData){.unit = {.index = &unit_index,.num_symbols =11, .num_write_prop_cache_entries = 0, .num_read_prop_cache_entries = 10, .ascii_pool = s_ascii_pool, .u16_pool = s_u16_pool,.strings = s_strings, .symbols = unit_data->symbol_data,.write_prop_cache = unit_data->write_prop_cache_data,.read_prop_cache = unit_data->read_prop_cache_data, .private_name_cache = unit_data->private_name_cache_data, .obj_key_buffer = s_obj_key_buffer, .obj_key_buffer_size = 9, .literal_val_buffer = s_literal_val_buffer, .literal_val_buffer_size = 37, .obj_shape_table = s_obj_shape_table, .obj_shape_table_count = 2, .object_literal_class_cache = unit_data->object_literal_class_cache, .regexp_storage = s_regexp_storage, .regexp_table = s_regexp_table, .num_regexps = 0, .source_locations = s_source_locations, .source_locations_size = 1, .unit_main = _0_global, .unit_main_info = &s_function_info_table[0], .unit_name = "sh_compiled" }};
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
