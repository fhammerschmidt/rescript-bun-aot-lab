PORF_CC jsval p_1y6ynew_mix_m1y6ynew(jsval tnewtarget, jsval tthis, jsval v_x, jsval v_i) {
  jsval t61 = JV_UNDEFINED;
  jsval t62 = JV_UNDEFINED;
  jsval t63 = JV_UNDEFINED;
  jsval t64 = JV_UNDEFINED;
	if (porf_jv_type(v_x) == 4) {
		t61 = p_builtins___Porffor_bigint_binop(2, v_x, porf_box_num(33.0));
	} else {
		t61 = porf_box_num((porf_jv_is_num(v_x) ? (v_x.val) : (p_builtins___ecma262_ToNumeric(v_x).val)) * 33.0);
	}
	t62 = porf_box_num((f64)((i32)porf_to_uint32((t61.val)) | 0));
	if (porf_jv_type(v_i) == 4) {
		t63 = p_builtins___Porffor_bigint_binop(2, v_i, porf_box_num(17.0));
	} else {
		t63 = porf_box_num((porf_jv_is_num(v_i) ? (v_i.val) : (p_builtins___ecma262_ToNumeric(v_i).val)) * 17.0);
	}
	t64 = porf_box_num((f64)((i32)((u32)((i32)porf_to_uint32((t62.val) + (f64)((i32)porf_to_uint32((t63.val)) | 0)) | 0) + 7u) & 1023));
	if (porf_jv_type(tnewtarget) != 0) {
		return porf_ctor_ret(t64, tthis);
	}
	return t64;
}
