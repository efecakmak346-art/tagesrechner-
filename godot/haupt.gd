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
const FEST := "KW" # Klippe und Wasser
const STREIFEN := 16
const RASTER := 12 # Feldgröße der Wegsuche, wie spiel/pfad.js

var held := Sprite2D.new()
var kamera := Camera2D.new()
var welt: Dictionary = load("res://welt.json").data
var held_welt := Vector2(welt.start[0], welt.start[1])
var weg: Array[Vector2] = [] # Wegpunkte nach einem Klick
var gedrueckt := 0.0 # so lange ist die linke Taste schon unten
var astar := AStarGrid2D.new()
var verdecker: Array = [] # Haus und Bäume: {teile, ecke, deckt}
var sperren: Array = [] # je Kachel die gesperrten Bereiche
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
	var dinge := Node2D.new() # Ninja und Dinge, nach dem Fußpunkt sortiert
	dinge.y_sort_enabled = true
	add_child(dinge)
	for d in welt.dinge:
		_stelle(dinge, d)
	held.region_enabled = true
	held.scale = Vector2(0.5, 0.5) # die Bilder sind doppelt so groß gezeichnet
	held.offset = Vector2(0, -136) # Füße auf die Position setzen
	held.position = SCHRAEG * held_welt
	dinge.add_child(held)
	held.add_child(kamera)
	_baue_sperren()
	_baue_gitter()
	_zeige(false)


func _stelle(eltern: Node2D, d: Dictionary) -> void:
	var bild: Texture2D = load("res://grafik/%s.png" % d.bild)
	var fuss: Array = welt.bilder[d.bild]
	var oben_links := (SCHRAEG * Vector2(d.x, d.y) - Vector2(fuss[0], fuss[1])).round()
	var breite := bild.get_width()
	# Haus, Zaun und Hecke sind für einen Sortierpunkt zu lang: in senkrechte Streifen teilen
	var lang: bool = ["haus", "zaun", "hecke"].any(func(a): return d.bild.begins_with("ding_" + a))
	var schritt := STREIFEN if lang else breite
	var a: Array = d.abdruck
	var von := Vector2(d.x + a[0], d.y + a[1])
	var bis := Vector2(d.x + a[2], d.y + a[3])
	var teile: Array[Sprite2D] = []
	if ["haus", "baum", "tanne"].any(func(n): return d.bild.begins_with("ding_" + n)):
		var deckt := BitMap.new() # ohne den weichen Schatten und die leeren Bildecken
		deckt.create_from_image_alpha(bild.get_image(), 0.5)
		verdecker.append({"teile": teile, "ecke": oben_links, "deckt": deckt})
	for x0 in range(0, breite, schritt):
		var fuss_y: float = (d.x + d.y) / 2.0
		if lang: # vorderster Bodenpunkt des Grundrisses in dieser Bildspalte
			var spalte := clampf(oben_links.x + x0 + STREIFEN / 2.0, von.x - bis.y, bis.x - von.y)
			fuss_y = minf(bis.x, bis.y + spalte) - spalte / 2
		var s := Sprite2D.new()
		s.texture = bild
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(x0, 0, mini(schritt, breite - x0), bild.get_height())
		s.position = Vector2(oben_links.x + x0, roundf(fuss_y))
		s.offset = Vector2(0, oben_links.y - s.position.y)
		eltern.add_child(s)
		teile.append(s)


# Verdeckt das Ding den Körper (40 x 130 über den Füßen)? Nur Streifen zählen, die vor dem Ninja gezeichnet werden.
func _verdeckt(v: Dictionary) -> bool:
	var koerper := Rect2(held.position - Vector2(20, 130), Vector2(40, 130))
	for s: Sprite2D in v.teile:
		var bereich := koerper.intersection(Rect2(s.position + s.offset, s.region_rect.size))
		if s.position.y <= held.position.y or not bereich.has_area():
			continue
		var von := Vector2i(bereich.position - v.ecke)
		for y in range(von.y, von.y + int(bereich.size.y), 4):
			for x in range(von.x, von.x + int(bereich.size.x), 4):
				if v.deckt.get_bit(x, y):
					return true
	return false


func _blende(delta: float) -> void:
	for v in verdecker:
		var a := move_toward(v.teile[0].modulate.a, 0.45 if _verdeckt(v) else 1.0, delta * 0.55 / 0.15)
		for s: Sprite2D in v.teile:
			s.modulate.a = a


func _baue_gitter() -> void:
	astar.region = Rect2i(0, 0, welt.karte[0].length() * 48 / RASTER, welt.karte.size() * 48 / RASTER)
	astar.cell_size = Vector2(RASTER, RASTER)
	astar.offset = astar.cell_size / 2 # Punkte in der Feldmitte
	astar.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES # keine Ecken schneiden
	astar.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	astar.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	astar.update()
	for j in astar.region.size.y:
		for i in astar.region.size.x:
			astar.set_point_solid(Vector2i(i, j), not frei(Vector2(i + 0.5, j + 0.5) * RASTER))


func _feld(p: Vector2) -> Vector2i:
	return Vector2i((p / RASTER).floor()).clamp(Vector2i.ZERO, astar.region.size - Vector2i.ONE)


func _freies_feld(p: Vector2) -> Vector2i:
	var mitte := _feld(p)
	var beste := mitte
	var d := INF if astar.is_point_solid(mitte) else 0.0
	var ring := 1
	while d > (ring - 1) * RASTER and ring < astar.region.size.x:
		for i in range(-ring, ring + 1):
			for k in [Vector2i(i, -ring), Vector2i(i, ring), Vector2i(-ring, i), Vector2i(ring, i)]:
				var f: Vector2i = mitte + k
				if astar.region.has_point(f) and not astar.is_point_solid(f) and p.distance_to(astar.get_point_position(f)) < d:
					d = p.distance_to(astar.get_point_position(f))
					beste = f
		ring += 1
	return beste


func _sichtfrei(a: Vector2, z: Vector2) -> bool:
	var n := ceili(a.distance_to(z) / 2)
	for i in range(1, n + 1):
		if not frei(a.lerp(z, float(i) / n)):
			return false
	return true


# wie findePfad() in spiel/pfad.js, die Suche selbst macht AStarGrid2D
func _suche(nach: Vector2) -> void:
	var start := _freies_feld(held_welt)
	if not _sichtfrei(held_welt, astar.get_point_position(start)): # nicht durch eine Ecke anlaufen
		for i in 9:
			var f := _feld(held_welt) + Vector2i(i % 3 - 1, i / 3 - 1)
			if astar.region.has_point(f) and not astar.is_point_solid(f) and _sichtfrei(held_welt, astar.get_point_position(f)):
				start = f
				break
	var felder := astar.get_id_path(start, _freies_feld(nach), true)
	var punkte: Array[Vector2] = []
	for i in felder.size(): # nur die Knicke: hält das Glätten schnell
		if i == 0 or i == felder.size() - 1 or felder[i] - felder[i - 1] != felder[i + 1] - felder[i]:
			punkte.append(astar.get_point_position(felder[i]))
	if not punkte.is_empty() and frei(nach) and _sichtfrei(punkte.back(), nach):
		punkte.append(nach)
	weg.clear()
	var da := held_welt
	var i := 0
	while i < punkte.size(): # glätten: so weit wie möglich geradeaus
		var j := punkte.size() - 1
		while j > i and not _sichtfrei(da, punkte[j]):
			j -= 1
		da = punkte[j]
		weg.append(da)
		i = j + 1


# Wasser, Klippe und Dinge als gesperrte Bereiche für den Fußpunkt, je Kachel gesammelt: so bleibt frei() schnell
func _baue_sperren() -> void:
	var b: int = welt.karte[0].length()
	var h: int = welt.karte.size()
	var alle: Array[Vector4] = []
	for j in h:
		for i in b:
			if welt.karte[j][i] in FEST:
				alle.append(Vector4(i * 48, j * 48, i * 48 + 48, j * 48 + 48))
	for d in welt.dinge:
		var a: Array = d.abdruck
		alle.append(Vector4(d.x + a[0], d.y + a[1], d.x + a[2], d.y + a[3]))
	sperren.resize(b * h)
	for i in sperren.size():
		sperren[i] = []
	for s in alle:
		var g := s + Vector4(-14, -2, 14, 14) # um die Füße erweitert
		for j in range(maxi(floori(g.y / 48), 0), mini(floori(g.w / 48) + 1, h)):
			for i in range(maxi(floori(g.x / 48), 0), mini(floori(g.z / 48) + 1, b)):
				sperren[j * b + i].append(g)


# wie frei() in spiel/welt.js: passt der Ninja mit den Füßen (28 x 16) bei p hin?
func frei(p: Vector2) -> bool:
	var b: int = welt.karte[0].length()
	if p.x < 14 or p.y < 14 or p.x > b * 48 - 14 or p.y > welt.karte.size() * 48 - 2:
		return false
	for s: Vector4 in sperren[int(p.y / 48) * b + int(p.x / 48)]:
		if p.x > s.x and p.y > s.y and p.x < s.z and p.y < s.w:
			return false
	return true


# ein Schritt; an Hindernissen entlanggleiten: erst nur u, dann nur v
func _gehe(nach: Vector2) -> void:
	for p in [nach, Vector2(nach.x, held_welt.y), Vector2(held_welt.x, nach.y)]:
		if p != held_welt and frei(p):
			held_welt = p
			return
	weg.clear()


# Tasten geben die Richtung im Bild vor, umgerechnet auf den flachen Boden
func _tasten() -> Vector2:
	var bild := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W)))
	return SCHRAEG.affine_inverse().basis_xform(bild).normalized()


func _boden(maus: Vector2) -> Vector2: # Punkt im Fenster -> Punkt auf dem flachen Boden
	var im_bild := get_viewport().get_canvas_transform().affine_inverse() * maus
	return (SCHRAEG.affine_inverse() * im_bild).clamp(Vector2.ZERO, WIESE.get_size())


func laufe_zu(maus: Vector2) -> void:
	_suche(_boden(maus))


func _process(delta: float) -> void:
	var vorher := held_welt
	var r := _tasten()
	var schrittweite := TEMPO * minf(delta, 0.05) # nach einem Ruckler nicht durch Zäune springen
	if r != Vector2.ZERO:
		_gehe(held_welt + r * schrittweite)
		weg.clear()
		gedrueckt = 0.0 # Maus während WASD losgelassen: danach nicht von selbst loslaufen
	else:
		# Halten: direkt zum Zeiger steuern. Neue Wegsuchen würden pendeln, weil die Kamera das Ziel mitzieht.
		if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
			gedrueckt += delta
			if gedrueckt > 0.2:
				weg.clear()
				var p := _boden(get_viewport().get_mouse_position())
				if held_welt.distance_to(p) >= 12:
					_gehe(held_welt + held_welt.direction_to(p) * schrittweite)
		else:
			if gedrueckt > 0.2: # ein langsamer Klick führt trotzdem ans Ziel
				laufe_zu(get_viewport().get_mouse_position())
			gedrueckt = 0.0
		var rest := schrittweite
		while rest > 0.001 and not weg.is_empty(): # Rest des Schritts geht am Wegpunkt weiter
			var nach := held_welt.move_toward(weg[0], rest)
			rest -= held_welt.distance_to(nach)
			if nach == weg[0]:
				weg.pop_front()
			if nach != held_welt:
				_gehe(nach)
	var gelaufen := held_welt.distance_to(vorher)
	if gelaufen > 0.1: # Winzschritte drehen den Blick nicht
		blick = richtung_von(SCHRAEG.basis_xform(held_welt - vorher))
		strecke += gelaufen
	else:
		strecke = 0.0
	held.position = SCHRAEG * held_welt
	zeit += delta
	_zeige(gelaufen > 0.1)
	_blende(delta)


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
