#ifndef RENDER_LAB_H
#define RENDER_LAB_H
#include <stddef.h>
#include <stdint.h>
void render_open(int fps);
int render_should_close(void);
uint32_t render_frame(const int32_t *xy, size_t points);
void render_close(void);
#endif
