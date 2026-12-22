#include <node_api.h>
#include "renderer.h"
#include <stdint.h>
#define CHECK(call) do {if ((call)!=napi_ok) {napi_throw_error(env,NULL,#call " failed"); return NULL;}} while(0)

static napi_value open_window(napi_env env,napi_callback_info info) {
    napi_value args[1],out; size_t argc=1; int32_t fps;
    CHECK(napi_get_cb_info(env,info,&argc,args,NULL,NULL));
    if(argc!=1) {napi_throw_type_error(env,NULL,"expected fps");return NULL;}
    CHECK(napi_get_value_int32(env,args[0],&fps));render_open(fps);
    CHECK(napi_get_undefined(env,&out));return out;
}
static napi_value should_close(napi_env env,napi_callback_info info) {
    (void)info;napi_value out;CHECK(napi_get_boolean(env,render_should_close(),&out));return out;
}
static napi_value frame(napi_env env,napi_callback_info info) {
    napi_value args[1],out,buf;size_t argc=1,len,offset;void *data;napi_typedarray_type type;
    CHECK(napi_get_cb_info(env,info,&argc,args,NULL,NULL));
    if(argc!=1) {napi_throw_type_error(env,NULL,"expected particle buffer");return NULL;}
    CHECK(napi_get_typedarray_info(env,args[0],&type,&len,&data,&buf,&offset));
    if(type!=napi_int32_array || len<2 || len%2 || len>200000) {
        napi_throw_type_error(env,NULL,"expected even Int32Array");return NULL;
    }
    CHECK(napi_create_uint32(env,render_frame(data,len/2),&out));return out;
}
static napi_value close_window(napi_env env,napi_callback_info info) {
    (void)info;render_close();napi_value out;CHECK(napi_get_undefined(env,&out));return out;
}
static napi_value init(napi_env env,napi_value exports) {
    napi_property_descriptor p[]={
        {"open",NULL,open_window,NULL,NULL,NULL,napi_default,NULL},
        {"shouldClose",NULL,should_close,NULL,NULL,NULL,napi_default,NULL},
        {"frame",NULL,frame,NULL,NULL,NULL,napi_default,NULL},
        {"close",NULL,close_window,NULL,NULL,NULL,napi_default,NULL}
    };
    CHECK(napi_define_properties(env,exports,sizeof(p)/sizeof(p[0]),p));return exports;
}
NAPI_MODULE(NODE_GYP_MODULE_NAME,init)
