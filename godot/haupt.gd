# Test: Ninja läuft über die Wiese. Werte wie in der Browser-Fassung (spiel/held.js).
extends Node2D

const TEMPO := 170.0
const ZYKLUS_PX := 62.0
const STEH_BILD := 0.325
const LAUF_GEWICHT := [1.4, 1.0, 1.0, 1.3, 0.9, 0.7, 1.4, 1.0, 1.0, 1.3, 0.9, 0.7]
const ZOOMS := [0.5, 0.75, 1.0, 1.25, 1.5, 2.0]
const BILDER := {
	"unten": preload("res://grafik/ninja_lauf_unten.png"),
	"oben": preload("res://grafik/ninja_lauf_oben.png"),
	"seite": preload("res://grafik/ninja_lauf_seite.png"),
}
const WIESE := preload("res://grafik/wiese.png")

var held := Sprite2D.new()
var kamera := Camera2D.new()
var blick := "unten"
var strecke := 0.0
var zeit := 0.0
var zoom_stufe := 2


func _ready() -> void:
	var boden := Sprite2D.new()
	boden.texture = WIESE
	boden.centered = false
	add_child(boden)
	held.region_enabled = true
	held.scale = Vector2(0.5, 0.5) # die Bilder sind doppelt so groß gezeichnet
	held.offset = Vector2(0, -136) # Füße auf die Position setzen
	held.position = WIESE.get_size() / 2
	add_child(held)
	held.add_child(kamera)
	kamera.limit_right = int(WIESE.get_width())
	kamera.limit_bottom = int(WIESE.get_height())
	kamera.limit_left = 0
	kamera.limit_top = 0
	_zeige(false)


func _richtung() -> Vector2:
	var r := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W)))
	if r == Vector2.ZERO and Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		var zum_zeiger := get_global_mouse_position() - held.position
		if zum_zeiger.length() > 6:
			r = zum_zeiger
	return r.normalized()


func _process(delta: float) -> void:
	var r := _richtung()
	var vorher := held.position
	held.position = (held.position + r * TEMPO * delta).clamp(Vector2.ZERO, WIESE.get_size())
	var weg := held.position.distance_to(vorher)
	if weg > 0:
		if absf(r.x) > absf(r.y):
			blick = "rechts" if r.x > 0 else "links"
		else:
			blick = "unten" if r.y > 0 else "oben"
		strecke += weg
	else:
		strecke = 0.0
	zeit += delta
	_zeige(weg > 0)


func lauf_bild(weg: float, ansicht: String) -> int:
	if ansicht == "seite":
		return int(weg / (ZYKLUS_PX / 4)) % 4
	var p := fmod(weg + (ZYKLUS_PX / 2 if ansicht == "oben" else 0.0), ZYKLUS_PX) / ZYKLUS_PX * 12.6
	var i := 0
	while i < 11 and p >= LAUF_GEWICHT[i]:
		p -= LAUF_GEWICHT[i]
		i += 1
	return i


func _zeige(laeuft: bool) -> void:
	var ansicht := "seite" if blick == "links" or blick == "rechts" else blick
	var spalte := 4 + lauf_bild(strecke, ansicht) if laeuft else int(zeit / STEH_BILD) % 4
	held.texture = BILDER[ansicht]
	held.region_rect = Rect2(spalte * 192, 0, 192, 288)
	held.flip_h = blick == "links"


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoome(1)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoome(-1)
	elif e is InputEventKey and e.pressed and not e.echo:
		if e.keycode == KEY_ESCAPE:
			get_tree().quit()
		elif e.keycode == KEY_F11:
			var voll := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
			DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if voll else DisplayServer.WINDOW_MODE_FULLSCREEN)


func _zoome(neu: int) -> void:
	zoom_stufe = clampi(zoom_stufe + neu, 0, ZOOMS.size() - 1)
	kamera.zoom = Vector2.ONE * ZOOMS[zoom_stufe]
