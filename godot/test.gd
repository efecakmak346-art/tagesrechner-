# Selbsttest: godot --path godot -s test.gd   (mit Fenster speichert er zwei Bilder nach user://)
extends SceneTree


func _initialize() -> void:
	_lauf()


func _lauf() -> void:
	var spiel: Node2D = load("res://haupt.tscn").instantiate()
	root.add_child(spiel)
	await _warte(5)
	var ok: bool = spiel.lauf_bild(0.0, "unten") == 0 and spiel.lauf_bild(16.0, "seite") == 1 and spiel.lauf_bild(61.9, "unten") == 11
	var start: Vector2 = spiel.held.position
	_taste(KEY_D, true)
	await _warte(20)
	ok = ok and spiel.held.position.x > start.x and absf(spiel.held.position.y - start.y) < 1.0 and spiel.blick == "rechts"
	_taste(KEY_D, false)
	await _warte(10)
	ok = ok and spiel.strecke == 0.0
	# alle 8 Richtungen: Schritt im Bild -> Name; entlang der Rauten (26,6 Grad) gilt die schräge Ansicht
	var namen := ["rechts", "unten_rechts", "unten", "unten_links", "links", "oben_links", "oben", "oben_rechts"]
	for i in 8:
		ok = ok and spiel.richtung_von(Vector2.RIGHT.rotated(i * PI / 4) * 3) == namen[i]
	ok = ok and spiel.richtung_von(Vector2(2, 1)) == "unten_rechts" and spiel.richtung_von(Vector2(-2, -1)) == "oben_links"
	# echter Klick rechts unten: der Ninja muss genau dort ankommen
	var klick := InputEventMouseButton.new()
	klick.button_index = MOUSE_BUTTON_LEFT
	klick.position = root.get_canvas_transform() * (spiel.held.position + Vector2(200, 100))
	var wunsch: Vector2 = spiel.held.position + Vector2(200, 100)
	klick.pressed = true
	root.push_input(klick, true)
	klick = klick.duplicate()
	klick.pressed = false
	root.push_input(klick, true)
	await _warte(10)
	_bild("laufen")
	await create_timer(2.5).timeout
	ok = ok and spiel.held.position.distance_to(wunsch) < 2.0 and spiel.strecke == 0.0
	_bild("stehen")
	print("PASS" if ok else "FAIL")
	quit(0 if ok else 1)


func _warte(n: int) -> void:
	for i in n:
		await process_frame


func _taste(k: Key, unten: bool) -> void:
	var e := InputEventKey.new()
	e.physical_keycode = k
	e.pressed = unten
	Input.parse_input_event(e)


func _bild(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		root.get_texture().get_image().save_png("user://%s.png" % name)
