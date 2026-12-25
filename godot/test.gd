# Selbsttest: godot --path godot -s test.gd   (mit Fenster speichert er zwei Bilder nach user://)
extends SceneTree


func _initialize() -> void:
	_lauf()


func _lauf() -> void:
	var spiel: Node2D = load("res://haupt.tscn").instantiate()
	root.add_child(spiel)
	await _warte(5)
	var ok: bool = spiel.lauf_bild(0.0, "unten") == 0 and spiel.lauf_bild(16.0, "seite") == 1 and spiel.lauf_bild(61.9, "unten") == 11
	# frei(): Wasser, Klippe, Haus, Baumstamm, außerhalb gesperrt; Brücke, Treppe, Weg offen
	for p in [Vector2(28.5, 12), Vector2(5, 5.5), Vector2(6, 14), Vector2(18, 11.9), Vector2(-1, 10), Vector2(10, 31)]:
		ok = ok and not spiel.frei(p * 48)
	for p in [Vector2(28.5, 19), Vector2(12, 5.5), Vector2(10, 19)]:
		ok = ok and spiel.frei(p * 48)
	# per Taste nach Osten (im Bild rechts unten) auf das Flussufer zu: bleibt davor stehen
	_setze(spiel, Vector2(27 * 48 - 40, 12 * 48))
	_taste(KEY_D, true)
	_taste(KEY_S, true)
	await create_timer(1.0).timeout
	_taste(KEY_D, false)
	_taste(KEY_S, false)
	ok = ok and spiel.held_welt.x > 27 * 48 - 40 and spiel.held_welt.x <= 27 * 48 - 14 and spiel.frei(spiel.held_welt)
	_setze(spiel, Vector2(600, 900)) # freies Stück auf dem Hauptweg
	await _warte(5)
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
	# Wegsuche: um das Haus herum, über die Brücke, Klick aufs Wasser; jeder Schritt frei()
	ok = _laufe(spiel, Vector2(288, 880), Vector2(288, 540)) and ok
	ok = ok and spiel.held_welt.distance_to(Vector2(288, 540)) < 1.0
	ok = _laufe(spiel, Vector2(600, 900), Vector2(1600, 500)) and ok
	ok = ok and spiel.held_welt.distance_to(Vector2(1600, 500)) < 1.0
	ok = _laufe(spiel, Vector2(1200, 576), Vector2(28, 12) * 48) and ok
	ok = ok and spiel.weg.is_empty() and spiel.held_welt.distance_to(Vector2(28, 12) * 48) < 70.0
	var laengste := 0
	for von in [Vector2(288, 540), Vector2(600, 900), Vector2(1600, 500), Vector2(576, 96), Vector2(1800, 1400)]:
		_setze(spiel, von)
		for y in range(24, 1440, 96):
			for x in range(24, 1920, 96):
				var t := Time.get_ticks_usec()
				spiel._suche(Vector2(x, y))
				laengste = maxi(laengste, Time.get_ticks_usec() - t)
	print("laengste Wegsuche: %.1f ms" % (laengste / 1000.0))
	ok = ok and laengste < 16000
	# durchsichtig hinter Haus, Laubbaum und Tanne, davor deckend
	for f in [["haus", Vector2(288, 540), Vector2(288, 880)], ["baum", Vector2(864, 520), Vector2(864, 640)], ["tanne", Vector2(1608, 435), Vector2(1608, 540)]]:
		_setze(spiel, f[1])
		await create_timer(0.5).timeout
		ok = ok and _blasseste(spiel) < 0.46
		_bild("hinter_" + f[0])
		_setze(spiel, f[2])
		await create_timer(0.5).timeout
		ok = ok and _blasseste(spiel) == 1.0
	# Halten über unerreichbarem Boden, Zeiger ruht: direkt steuern, nie umkehren
	spiel.set_process(false)
	_setze(spiel, Vector2(1527, 820))
	await _bild_weiter(spiel)
	_maus(Vector2(1473.892, 247.8433), true)
	var letzte := Vector2.ZERO
	for i in 900:
		var vorher: Vector2 = spiel.held_welt
		await _bild_weiter(spiel)
		var s: Vector2 = spiel.held_welt - vorher
		ok = ok and spiel.frei(spiel.held_welt)
		if i > 30 and s != Vector2.ZERO: # ab hier wird gesteuert
			ok = ok and s.dot(letzte) >= 0.0
			letzte = s
	ok = ok and spiel.weg.is_empty() and spiel.held_welt.distance_to(Vector2(1527, 820)) > 100.0 # er wurde wirklich gesteuert
	print("Halten: ", spiel.held_welt)
	_maus(Vector2(1473.892, 247.8433), false)
	await _bild_weiter(spiel)
	# Maus während WASD losgelassen: danach läuft er nicht von selbst los
	_setze(spiel, Vector2(600, 900))
	_maus(Vector2(1500, 800), true)
	for i in 20:
		await _bild_weiter(spiel)
	var taste := InputEventKey.new()
	taste.physical_keycode = KEY_A
	taste.pressed = true
	Input.parse_input_event(taste)
	await _bild_weiter(spiel)
	_maus(Vector2(1500, 800), false)
	await _bild_weiter(spiel)
	taste = taste.duplicate()
	taste.pressed = false
	Input.parse_input_event(taste)
	await _bild_weiter(spiel)
	await _bild_weiter(spiel)
	ok = ok and spiel.weg.is_empty()
	# kurzer Klick: weiter per Wegsuche ums Haus
	_setze(spiel, Vector2(288, 880))
	await _bild_weiter(spiel)
	var punkt: Vector2 = root.get_canvas_transform() * (spiel.SCHRAEG * Vector2(288, 540))
	var k := InputEventMouseButton.new()
	k.button_index = MOUSE_BUTTON_LEFT
	k.position = punkt
	k.pressed = true
	root.push_input(k, true)
	k = k.duplicate()
	k.pressed = false
	root.push_input(k, true)
	for i in 600:
		await _bild_weiter(spiel)
	ok = ok and spiel.held_welt.distance_to(Vector2(288, 540)) < 2.0
	# an Ecken nicht bremsen: bis zum letzten Wegpunkt jedes Bild die volle Schrittweite
	_setze(spiel, Vector2(234, 1434))
	spiel._suche(Vector2(58.24, 961.74))
	while not spiel.weg.is_empty():
		var vorher: Vector2 = spiel.held_welt
		spiel._process(1.0 / 60)
		if not spiel.weg.is_empty():
			ok = ok and vorher.distance_to(spiel.held_welt) > 2.5 # ein Knick kürzt die Sehne nur wenig
	print("PASS" if ok else "FAIL")
	quit(0 if ok else 1)


func _bild_weiter(spiel: Node2D) -> void:
	spiel._process(1.0 / 60)
	await process_frame


func _maus(p: Vector2, unten: bool) -> void:
	Input.warp_mouse(p)
	var m := InputEventMouseMotion.new()
	m.position = p
	m.global_position = p
	Input.parse_input_event(m)
	var k := InputEventMouseButton.new()
	k.button_index = MOUSE_BUTTON_LEFT
	k.pressed = unten
	k.position = p
	k.global_position = p
	Input.parse_input_event(k)
	Input.flush_buffered_events()


func _setze(spiel: Node2D, p: Vector2) -> void:
	spiel.held_welt = p
	spiel.weg.clear()


func _laufe(spiel: Node2D, von: Vector2, nach: Vector2) -> bool:
	_setze(spiel, von)
	spiel._suche(nach)
	var ok: bool = spiel.frei(von)
	for i in 2000:
		if spiel.weg.is_empty():
			break
		spiel._process(0.033)
		ok = ok and spiel.frei(spiel.held_welt)
	return ok and spiel.weg.is_empty()


func _blasseste(spiel: Node2D) -> float:
	var a := 1.0
	for v in spiel.verdecker:
		for s in v.teile:
			assert(s.modulate.a == v.teile[0].modulate.a) # Streifen blenden gemeinsam
			a = minf(a, s.modulate.a)
	return a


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
