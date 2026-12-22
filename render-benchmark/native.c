#define _POSIX_C_SOURCE 200809L
#include "renderer.h"
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec*1000.0 + t.tv_nsec/1000000.0;
}
static void update(int32_t *xy, int count, int frame, int seed) {
    for (int i=0; i<count; ++i) {
        int a=(i*277+seed*19)&65535, b=(i*541+seed*31)&65535;
        xy[i*2]=6+(a+frame*(1+i%7))%948;
        xy[i*2+1]=30+(b+frame*(1+i%5))%492;
    }
}
int main(int argc, char **argv) {
    int count=argc>1?atoi(argv[1]):2000, frames=argc>2?atoi(argv[2]):120;
    int fps=argc>3?atoi(argv[3]):60, seed=argc>4?atoi(argv[4]):42;
    if (count<1 || count>100000 || frames<1 || frames>100000 || fps<0 || fps>240 || seed<0 || seed>1023) return 2;
    int32_t *xy=calloc((size_t)count*2,sizeof(*xy));
    double *times=calloc((size_t)frames,sizeof(*times));
    if (!xy || !times) return 2;
    render_open(fps);
    uint32_t first=0,last=0;
    int frame=0, input=0;
    for (;frame<frames && !render_should_close();++frame) {
        double t=now();
        update(xy,count,frame,seed);
        uint32_t r=render_frame(xy,(size_t)count);
        times[frame]=now()-t; last=r&UINT32_C(0x7fffffff);
        if (frame==0) {first=last; printf("FIRST %u\n",first); fflush(stdout);}
        if (r>>31 && !input) {input=1; puts("INPUT_RENDERED"); fflush(stdout);}
    }
    render_close();
    printf("RESULT {\"frames\":%d,\"first\":%u,\"last\":%u,\"input\":%s,\"frameMs\":[",frame,first,last,input?"true":"false");
    for(int i=0;i<frame;i++)printf("%s%.6f",i?",":"",times[i]);
    puts("]}");
    free(times);free(xy);
    return frame==frames?0:1;
}
