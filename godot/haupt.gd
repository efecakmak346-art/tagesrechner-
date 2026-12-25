# Blick über Eck (wie spiel/zeichnen/iso_vorschau_8.js): gerechnet wird flach (held_welt),
# gezeigt wird schräg: Bild = (u - v, (u + v) / 2). Werte wie in der Browser-Fassung (spiel/held.js).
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
	"schraeg_unten": preload("res://grafik/ninja_lauf_schraeg_unten.png"),
	"schraeg_oben": preload("res://grafik/ninja_lauf_schraeg_oben.png"),
}
# 8 Richtungen im Uhrzeigersinn ab "rechts": [Streifen, gespiegelt]
const RICHTUNGEN := {
	"rechts": ["seite", false], "unten_rechts": ["schraeg_unten", false], "unten": ["unten", false], "unten_links": ["schraeg_unten", true],
	"links": ["seite", true], "oben_links": ["schraeg_oben", true], "oben": ["oben", false], "oben_rechts": ["schraeg_oben", false],
}
const WIESE := preload("res://grafik/wiese.png")
const SCHRAEG := Transform2D(Vector2(1, 0.5), Vector2(-1, 0.5), Vector2.ZERO)

var held := Sprite2D.new()
var kamera := Camera2D.new()
var held_welt := WIESE.get_size() / 2
var ziel := held_welt # hierhin läuft der Ninja nach einem Klick
var blick := "unten"
var strecke := 0.0
var zeit := 0.0
var zoom_stufe := 2


func _ready() -> void:
	var boden := Sprite2D.new()
	boden.texture = WIESE
	boden.centered = false
	boden.transform = SCHRAEG
	add_child(boden)
	held.region_enabled = true
	held.scale = Vector2(0.5, 0.5) # die Bilder sind doppelt so groß gezeichnet
	held.offset = Vector2(0, -136) # Füße auf die Position setzen
	held.position = SCHRAEG * held_welt
	add_child(held)
	held.add_child(kamera)
	_zeige(false)


# Tasten geben die Richtung im Bild vor, umgerechnet auf den flachen Boden
func _tasten() -> Vector2:
	var bild := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W)))
	return SCHRAEG.affine_inverse().basis_xform(bild).normalized()


func laufe_zu(maus: Vector2) -> void: # maus: Punkt im Fenster
	var im_bild := get_viewport().get_canvas_transform().affine_inverse() * maus
	ziel = (SCHRAEG.affine_inverse() * im_bild).clamp(Vector2.ZERO, WIESE.get_size())


func _process(delta: float) -> void:
	var vorher := held_welt
	var r := _tasten()
	if r != Vector2.ZERO:
		held_welt = (held_welt + r * TEMPO * delta).clamp(Vector2.ZERO, WIESE.get_size())
		ziel = held_welt
	else:
		if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT): # gedrückt halten: dem Zeiger folgen
			laufe_zu(get_viewport().get_mouse_position())
		held_welt = held_welt.move_toward(ziel, TEMPO * delta)
	var weg := held_welt.distance_to(vorher)
	if weg > 0:
		var schritt := SCHRAEG.basis_xform(held_welt - vorher)
		blick = richtung_von(schritt)
		strecke += weg
	else:
		strecke = 0.0
	held.position = SCHRAEG * held_welt
	zeit += delta
	_zeige(weg > 0)


func richtung_von(schritt: Vector2) -> String: # schritt: Bewegung im Bild
	return RICHTUNGEN.keys()[wrapi(roundi(schritt.angle() / (PI / 4)), 0, 8)]


func lauf_bild(weg: float, ansicht: String) -> int:
	if ansicht == "seite":
		return int(weg / (ZYKLUS_PX / 4)) % 4
	var p := fmod(weg + (ZYKLUS_PX / 2 if ansicht.ends_with("oben") else 0.0), ZYKLUS_PX) / ZYKLUS_PX * 12.6
	var i := 0
	while i < 11 and p >= LAUF_GEWICHT[i]:
		p -= LAUF_GEWICHT[i]
		i += 1
	return i


func _zeige(laeuft: bool) -> void:
	var ansicht: String = RICHTUNGEN[blick][0]
	var spalte := 4 + lauf_bild(strecke, ansicht) if laeuft else int(zeit / STEH_BILD) % 4
	held.texture = BILDER[ansicht]
	held.region_rect = Rect2(spalte * 192, 0, 192, 288)
	held.flip_h = RICHTUNGEN[blick][1]
	# die schrägen Bilder stehen 7 Bildpunkte rechts der Mitte; ausgleichen, sonst springt es beim Spiegeln
	held.offset.x = (7 if held.flip_h else -7) if ansicht.begins_with("schraeg") else 0


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_LEFT:
			laufe_zu(e.position)
		elif e.button_index == MOUSE_BUTTON_WHEEL_UP:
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
