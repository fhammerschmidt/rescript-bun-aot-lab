PORF_CC jsval p_1y6ynew_numeric_m1y6ynew(jsval tnewtarget, jsval tthis, jsval v_n, jsval v_seed) {
  jsval v_x = JV_UNDEFINED;
  f64 v_f = 0;
  f64 v_i_0 = 0;
  jsval t61 = JV_UNDEFINED;
  i32 t21 = 0;
  jsval t62 = JV_UNDEFINED;
  jsval t63 = JV_UNDEFINED;
	v_x = v_seed;
	v_f = 0.0;
	v_i_0 = 0.0;
	for (; ; v_i_0 = v_i_0 + 1.0) {
		t61 = porf_box_num(v_i_0);
		t21 = porf_cmp(t61, v_n);
		if (t21 == 3) {
			t21 = p_builtins___Porffor_compare(t61, v_n);
		}
		if (!(t21 == -1)) {
			break;
		}
		t62 = porf_box_num(v_i_0);
		v_x = p_1y6ynew_mix_m1y6ynew(porf_box((f64)0u, 0), porf_box((f64)0u, 0), v_x, t62);
		t62 = porf_box_num(v_f);
		if (porf_jv_type(v_x) == 4) {
			t63 = p_builtins___Porffor_bigint_binop(2, v_x, porf_box_num(porf_bits_to_f64(0x3fc0000000000000ull)));
		} else {
			t63 = porf_box_num((porf_jv_is_num(v_x) ? (v_x.val) : (p_builtins___ecma262_ToNumeric(v_x).val)) * porf_bits_to_f64(0x3fc0000000000000ull));
		}
		v_f = (t62.val) + (t63.val);
	}
	t61 = porf_box_num(v_f);
	if (porf_jv_type(tnewtarget) != 0) {
		return porf_ctor_ret(t61, tthis);
	}
	return t61;
}
