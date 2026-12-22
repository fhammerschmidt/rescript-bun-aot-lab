PORF_CC jsval p_1y6ynew_numeric_m1y6ynew(jsval tnewtarget, jsval tthis, jsval v_n, jsval v_seed) {
  jsval v_x = JV_UNDEFINED;
  f64 v_f = 0;
  f64 v_i_0 = 0;
  jsval t61 = JV_UNDEFINED;
	v_x = v_seed;
	v_f = 0.0;
	v_i_0 = 0.0;
	for (; v_i_0 < (v_n.val); v_i_0 = v_i_0 + 1.0) {
		t61 = porf_box_num(v_i_0);
		v_x = p_1y6ynew_mix_m1y6ynew(porf_box((f64)0u, 0), porf_box((f64)0u, 0), v_x, t61);
		t61 = porf_box_num(v_f);
		v_f = (t61.val) + (v_x.val) * porf_bits_to_f64(0x3fc0000000000000ull);
	}
	t61 = porf_box_num(v_f);
	if (porf_jv_type(tnewtarget) != 0) {
		return porf_ctor_ret(t61, tthis);
	}
	return t61;
}
