PORF_CC jsval p_1y6ynew_mix_m1y6ynew(jsval tnewtarget, jsval tthis, jsval v_x, jsval v_i) {
  jsval t61 = JV_UNDEFINED;
  jsval t62 = JV_UNDEFINED;
	t61 = porf_box_num((f64)((i32)porf_to_uint32((v_x.val) * 33.0) | 0));
	t62 = porf_box_num((f64)((i32)((u32)((i32)porf_to_uint32((t61.val) + (f64)((i32)porf_to_uint32((v_i.val) * 17.0) | 0)) | 0) + 7u) & 1023));
	if (porf_jv_type(tnewtarget) != 0) {
		return porf_ctor_ret(t62, tthis);
	}
	return t62;
}
