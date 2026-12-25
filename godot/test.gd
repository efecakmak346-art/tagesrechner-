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
	ok = ok and spiel.held.position.x > start.x and spiel.blick == "rechts"
	_bild("laufen")
	_taste(KEY_D, false)
	await _warte(10)
	ok = ok and spiel.strecke == 0.0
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
