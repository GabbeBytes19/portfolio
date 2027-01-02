// The small part of SFML 2 that The Fight of Corson uses, drawn on a browser canvas.
// The game's own C++ files are compiled unchanged against this header.
#pragma once
#include <cmath>
#include <cstdint>
#include <map>
#include <stdexcept>
#include <string>

namespace sf {
using Uint8 = std::uint8_t;
using Uint32 = std::uint32_t;

template <typename T> struct Vector2 {
    T x{}, y{};
    Vector2() = default;
    Vector2(T x_, T y_) : x(x_), y(y_) {}
    template <typename U> explicit Vector2(const Vector2<U>& o) : x(static_cast<T>(o.x)), y(static_cast<T>(o.y)) {}
};
template <typename T> Vector2<T> operator*(Vector2<T> v, T k) { return {v.x * k, v.y * k}; }
using Vector2f = Vector2<float>;
using Vector2u = Vector2<unsigned int>;

template <typename T> struct Rect {
    T left{}, top{}, width{}, height{};
    bool intersects(const Rect& o) const {
        return std::max(left, o.left) < std::min(left + width, o.left + o.width) &&
               std::max(top, o.top) < std::min(top + height, o.top + o.height);
    }
};
using FloatRect = Rect<float>;

struct Color {
    Uint8 r{}, g{}, b{}, a{255};
    Color() = default;
    Color(int r_, int g_, int b_, int a_ = 255) : r(r_), g(g_), b(b_), a(a_) {}
    Uint32 rgba() const { return Uint32(r) << 24 | Uint32(g) << 16 | Uint32(b) << 8 | a; }
    static const Color Black, White, Red, Blue, Yellow, Transparent;
};

class Time {
public:
    explicit Time(float s = 0.f) : seconds(s) {}
    float asSeconds() const { return seconds; }
private:
    float seconds;
};
class Clock {
public:
    Clock();
    Time restart();
private:
    double last;
};

struct Matrix { float a, b, c, d, e, f; };
class Transformable {
public:
    void setPosition(float x, float y) { pos = {x, y}; }
    void setPosition(Vector2f p) { pos = p; }
    Vector2f getPosition() const { return pos; }
    void move(float x, float y) { pos.x += x; pos.y += y; }
    void move(Vector2f d) { move(d.x, d.y); }
    void setOrigin(float x, float y) { origin = {x, y}; }
    void setScale(float x, float y) { scale = {x, y}; }
    void setRotation(float deg) { rotation = std::fmod(deg, 360.f); if (rotation < 0) rotation += 360.f; }
    void rotate(float deg) { setRotation(rotation + deg); }
    virtual ~Transformable() = default;
protected:
    Matrix matrix() const;
    FloatRect transform(const FloatRect& r) const;
    Vector2f pos, origin, scale{1.f, 1.f};
    float rotation{};
};

class RenderWindow;
class Drawable {
public:
    virtual ~Drawable() = default;
    virtual void paint() const = 0;
};

class Texture {
public:
    bool loadFromFile(const std::string& path);
    Vector2u getSize() const { return size; }
    int id{-1};
private:
    Vector2u size;
};
class Sprite : public Transformable, public Drawable {
public:
    void setTexture(const Texture& t);
    FloatRect getLocalBounds() const { return {0, 0, size.x, size.y}; }
    FloatRect getGlobalBounds() const { return transform(getLocalBounds()); }
    void paint() const override;
private:
    const Texture* texture{};
    Vector2f size;
};

class Shape : public Transformable, public Drawable {
public:
    void setFillColor(Color c) { fill = c; }
    void setOutlineColor(Color c) { outline = c; }
    void setOutlineThickness(float t) { thickness = t; }
    FloatRect getGlobalBounds() const {
        return transform({-thickness, -thickness, size.x + 2 * thickness, size.y + 2 * thickness});
    }
protected:
    Vector2f size;
    Color fill{255, 255, 255}, outline{255, 255, 255};
    float thickness{};
};
class RectangleShape : public Shape {
public:
    void setSize(Vector2f s) { size = s; }
    void paint() const override;
};
class CircleShape : public Shape {
public:
    explicit CircleShape(float r = 0) { size = {2 * r, 2 * r}; }
    void paint() const override;
};

class Font {
public:
    bool loadFromFile(const std::string& path);
    int id{};
};
class Text : public Transformable, public Drawable {
public:
    void setFont(const Font& f) { font = f.id; }
    void setString(const std::string& s) { string = s; }
    void setCharacterSize(unsigned int s) { size = s; }
    void setFillColor(Color c) { fill = c; }
    void setOutlineColor(Color c) { outline = c; }
    void setOutlineThickness(float t) { thickness = t; }
    FloatRect getLocalBounds() const;
    void paint() const override;
private:
    std::string string;
    int font{};
    unsigned int size{30};
    Color fill{255, 255, 255}, outline{0, 0, 0};
    float thickness{};
};

class Keyboard {
public:
    enum Key { Unknown = -1, A = 0, D = 3, K = 10, Q = 16, R = 17, Escape = 36, Space = 57, Enter = 58, Backspace = 59,
               Left = 71, Right = 72, Up = 73, Down = 74 };
    static bool isKeyPressed(Key key);
};
struct Event {
    enum EventType { Closed, Resized, TextEntered, KeyPressed };
    struct KeyEvent { Keyboard::Key code; };
    struct TextEvent { Uint32 unicode; };
    EventType type;
    union { KeyEvent key; TextEvent text; };
};

struct VideoMode { unsigned int width, height; VideoMode(unsigned int w, unsigned int h) : width(w), height(h) {} };
class RenderWindow {
public:
    RenderWindow(VideoMode mode, const std::string& title);
    bool isOpen() const { return open; }
    void close();
    Vector2u getSize() const { return size; }
    bool pollEvent(Event& event);
    void clear(Color c = Color(0, 0, 0));
    void draw(const Drawable& d);
    void display();
private:
    Vector2u size;
    bool open{true};
};

// The web version is silent.
class Music {
public:
    bool openFromFile(const std::string&) { return true; }
    void play() {}
    void stop() {}
    void setLoop(bool) {}
    void setVolume(float) {}
};
}
