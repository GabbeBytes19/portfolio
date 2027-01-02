#include "sfml_web.h"
#include <algorithm>
#include <emscripten.h>

// The browser side. Corson is set up in index.html: pictures, canvas context, keys and events.
EM_JS(void, js_open, (int w, int h), { Corson.open(w, h); });
EM_JS(int, js_texture, (const char* path, float* size), {
  const t = Corson.textures[UTF8ToString(path)];
  if (!t) return -1;
  HEAPF32[size >> 2] = t.w; HEAPF32[(size >> 2) + 1] = t.h;
  return t.id;
});
EM_JS(int, js_font, (const char* path), { return Corson.fontId(UTF8ToString(path)); });
EM_JS(void, js_clear, (unsigned rgba), { Corson.clear(rgba >>> 0); });
EM_JS(void, js_image, (int id, float a, float b, float c, float d, float e, float f), { Corson.image(id, a, b, c, d, e, f); });
EM_JS(void, js_shape, (int round, float a, float b, float c, float d, float e, float f, float w, float h, unsigned fill, unsigned line, float thick), {
  Corson.shape(round, [a, b, c, d, e, f], w, h, fill >>> 0, line >>> 0, thick);
});
EM_JS(void, js_text, (const char* s, int font, int size, float a, float b, float c, float d, float e, float f, unsigned fill, unsigned line, float thick), {
  Corson.text(UTF8ToString(s), font, size, [a, b, c, d, e, f], fill >>> 0, line >>> 0, thick);
});
EM_JS(void, js_measure, (const char* s, int font, int size, float thick, float* out), {
  HEAPF32.set(Corson.measure(UTF8ToString(s), font, size, thick), out >> 2);
});
EM_JS(int, js_event, (int* value), {
  const e = Corson.events.shift();
  if (!e) return 0;
  HEAP32[value >> 2] = e[1];
  return e[0];
});
EM_JS(void, js_restart, (), { location.reload(); });
EM_JS(int, js_key, (int code), { return Corson.down.has(code) ? 1 : 0; });
EM_ASYNC_JS(void, js_next_frame, (), { await Corson.nextFrame(); });
EM_JS(double, js_frame_seconds, (), { return Corson.frameSeconds; });

namespace {
// The game moves its aim a fixed step per loop and was written for an uncapped desktop window.
// So the loop runs several times per browser frame, at a steady rate, and only the last one is drawn.
constexpr double STEPS_PER_SECOND = 300.0;
double now = 0.0;
double step_seconds = 1.0 / STEPS_PER_SECOND;
int steps_left = 1;
bool drew = false;
bool visible() { return steps_left <= 1; }
}

namespace sf {
const Color Color::Black(0, 0, 0), Color::White(255, 255, 255), Color::Red(255, 0, 0), Color::Blue(0, 0, 255),
    Color::Yellow(255, 255, 0), Color::Transparent(0, 0, 0, 0);

Clock::Clock() : last(now) {}
Time Clock::restart() {
    Time t(static_cast<float>(now - last));
    last = now;
    return t;
}

Matrix Transformable::matrix() const {
    const float r = rotation * 3.14159265f / 180.f, cs = std::cos(r), sn = std::sin(r);
    const float a = cs * scale.x, b = sn * scale.x, c = -sn * scale.y, d = cs * scale.y;
    return {a, b, c, d, pos.x - a * origin.x - c * origin.y, pos.y - b * origin.x - d * origin.y};
}
FloatRect Transformable::transform(const FloatRect& r) const {
    const Matrix m = matrix();
    float x0 = INFINITY, y0 = INFINITY, x1 = -INFINITY, y1 = -INFINITY;
    for (float x : {r.left, r.left + r.width})
        for (float y : {r.top, r.top + r.height}) {
            const float px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
            x0 = std::min(x0, px); x1 = std::max(x1, px);
            y0 = std::min(y0, py); y1 = std::max(y1, py);
        }
    return {x0, y0, x1 - x0, y1 - y0};
}

bool Texture::loadFromFile(const std::string& path) {
    float s[2] = {0, 0};
    id = js_texture(path.c_str(), s);
    size = Vector2u(static_cast<unsigned>(s[0]), static_cast<unsigned>(s[1]));
    return id >= 0;
}
void Sprite::setTexture(const Texture& t) {
    // As in SFML: the first texture decides the size, later ones keep it.
    if (!texture && size.x == 0 && size.y == 0) size = Vector2f(t.getSize());
    texture = &t;
}
void Sprite::paint() const {
    if (!texture || texture->id < 0) return;
    const Matrix m = matrix();
    js_image(texture->id, m.a, m.b, m.c, m.d, m.e, m.f);
}
void RectangleShape::paint() const {
    const Matrix m = matrix();
    js_shape(0, m.a, m.b, m.c, m.d, m.e, m.f, size.x, size.y, fill.rgba(), outline.rgba(), thickness);
}
void CircleShape::paint() const {
    const Matrix m = matrix();
    js_shape(1, m.a, m.b, m.c, m.d, m.e, m.f, size.x, size.y, fill.rgba(), outline.rgba(), thickness);
}

bool Font::loadFromFile(const std::string& path) { id = js_font(path.c_str()); return true; }
FloatRect Text::getLocalBounds() const {
    float r[4];
    js_measure(string.c_str(), font, size, thickness, r);
    return {r[0], r[1], r[2], r[3]};
}
void Text::paint() const {
    const Matrix m = matrix();
    js_text(string.c_str(), font, size, m.a, m.b, m.c, m.d, m.e, m.f, fill.rgba(), outline.rgba(), thickness);
}

bool Keyboard::isKeyPressed(Key key) { return js_key(key); }

RenderWindow::RenderWindow(VideoMode mode, const std::string&) : size(mode.width, mode.height) { js_open(mode.width, mode.height); }
// Quit in the menu: start over instead of leaving a dead page.
void RenderWindow::close() { open = false; js_restart(); }
bool RenderWindow::pollEvent(Event& event) {
    int value = 0;
    const int type = js_event(&value);
    if (!type) return false;
    if (type == 1) { event.type = Event::KeyPressed; event.key.code = static_cast<Keyboard::Key>(value); }
    else { event.type = Event::TextEntered; event.text.unicode = value; }
    return true;
}
void RenderWindow::clear(Color c) { if (visible()) js_clear(c.rgba()); }
void RenderWindow::draw(const Drawable& d) {
    drew = true;
    if (visible()) d.paint();
}
void RenderWindow::display() {
    // The settings screen calls display() itself, which leaves an empty frame behind. Skip those.
    if (!drew) return;
    drew = false;
    if (--steps_left <= 0) {
        js_next_frame();
        const double frame = js_frame_seconds();
        steps_left = std::max(1, static_cast<int>(std::lround(frame * STEPS_PER_SECOND)));
        step_seconds = frame / steps_left;
    }
    now += step_seconds;
}
}
