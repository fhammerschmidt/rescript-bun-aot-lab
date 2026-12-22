#include "renderer.h"
#include "raylib.h"
#include "rlgl.h"
#include <stdbool.h>
#include <stdlib.h>
#include <stdio.h>

static void diagnostic(const char *msg) { if (getenv("RENDER_DIAGNOSTICS")) { fprintf(stderr,"RENDER_DIAGNOSTIC %s\n",msg); fflush(stderr); } }

static int target_fps, frame_number;
static bool selected;
void render_open(int fps) {
    target_fps = fps;
    frame_number = 0;
    selected = false;
    SetTraceLogLevel(LOG_WARNING);
    diagnostic("before InitWindow");
    InitWindow(960, 540, "ReScript Render Lab");
    diagnostic("after InitWindow");
    SetTargetFPS(0); // First swap is not artificially frame-capped.
}
int render_should_close(void) { return WindowShouldClose(); }

uint32_t render_frame(const int32_t *xy, size_t points) {
    const bool input = IsKeyPressed(KEY_SPACE);
    if (input) selected = !selected;
    const Color colors[] = {{255, 87, 105, 255}, {81, 216, 173, 255},
                            {157, 184, 255, 255}, {247, 215, 128, 255}};
    uint32_t checksum = 0;
    if (frame_number==0) diagnostic("before BeginDrawing");
    BeginDrawing();
    ClearBackground(selected ? (Color){24, 53, 49, 255} : (Color){15, 17, 35, 255});
    for (size_t i = 0; i < points; ++i) {
        const int x = xy[2*i], y = xy[2*i+1];
        DrawRectangle(x, y, 3, 3, colors[i % 4]);
        checksum = (checksum + (uint32_t)(31*x+y)) & UINT32_C(0x7fffffff);
    }
    DrawText("ReScript | raylib particle field", 16, 8, 20, RAYWHITE);
    DrawText(selected ? "SPACE: active" : "SPACE: toggle", 750, 8, 20, colors[1]);
    const char *capture = getenv("RENDER_SCREENSHOT");
    if (frame_number == 0 && capture && *capture) {
        rlDrawRenderBatchActive();
        Image image = LoadImageFromScreen();
        ExportImage(image, capture);
        UnloadImage(image);
    }
    if (frame_number==0) diagnostic("before EndDrawing");
    EndDrawing(); // Return after swap/poll/pacing; not physical display scanout.
    if(frame_number==0) diagnostic("after EndDrawing");
    if (frame_number++ == 0) SetTargetFPS(target_fps);
    return checksum | (input ? UINT32_C(0x80000000) : 0);
}
void render_close(void) { CloseWindow(); }
