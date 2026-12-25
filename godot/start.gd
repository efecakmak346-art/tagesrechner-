# Holt vor dem Spiel die neueste Fassung (nur die .pck). Darf haupt.* nicht vor load_resource_pack anfassen.
extends Control

const QUELLE := "https://raw.githubusercontent.com/efecakmak346-art/tagesrechner-/spiel-stand/godot/fassung/"
const PCK := "user://spiel.pck"
const NEU := "user://neu.pck"
const INFO := "user://fassung.json"

var text := Label.new()


func _ready() -> void:
	text.set_anchors_preset(Control.PRESET_FULL_RECT)
	text.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	text.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	text.add_theme_font_size_override("font_size", 48)
	text.text = "Suche nach Updates …"
	add_child(text)
	await get_tree().process_frame # Szenenwechsel geht erst, wenn _ready durch ist
	await _aktualisiere()
	if _gespeicherte_nummer() > 0:
		ProjectSettings.load_resource_pack(PCK)
	get_tree().change_scene_to_file("res://haupt.tscn")


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and e.keycode == KEY_ESCAPE:
		get_tree().quit()


func _aktualisiere() -> void:
	var quelle := QUELLE
	if OS.is_debug_build(): # nur zum Testen
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--quelle=http://127.0.0.1:"):
				quelle = a.trim_prefix("--quelle=")
	var antwort := await _hole(quelle + "fassung.json", 5.0)
	if antwort.is_empty():
		return
	var info := _lies(antwort[0].get_string_from_utf8())
	var beste := maxi(int(ProjectSettings.get_setting("application/config/version")), _gespeicherte_nummer())
	if info.is_empty() or int(info.nummer) <= beste:
		return
	if info.godot != _godot():
		text.text = "Bitte die App einmal neu herunterladen."
		await get_tree().create_timer(4.0).timeout
		return
	var muster := RegEx.create_from_string("^spiel-[0-9]+\\.pck$")
	if not (info.get("datei") is String and muster.search(info.datei)):
		return
	text.text = "Lade neue Fassung …"
	if (await _hole(quelle + info.datei, 60.0, NEU)).is_empty() or FileAccess.get_sha256(NEU) != info.sha256:
		DirAccess.remove_absolute(NEU)
		return
	if DirAccess.rename_absolute(NEU, PCK) != OK:
		return
	var f := FileAccess.open(INFO, FileAccess.WRITE) # erst nach der .pck
	if f:
		f.store_string(JSON.stringify(info))
		f.close() # sonst liest _ready noch die leere Datei


# [Inhalt] bei Erfolg, sonst []
func _hole(url: String, frist: float, ziel := "") -> Array:
	var http := HTTPRequest.new()
	http.timeout = frist
	http.download_file = ziel
	add_child(http)
	var r: Array = [HTTPRequest.RESULT_REQUEST_FAILED, 0]
	if http.request(url) == OK:
		r = await http.request_completed
	http.queue_free()
	return [r[3]] if r[0] == HTTPRequest.RESULT_SUCCESS and r[1] == 200 else []


# geprüfter Inhalt einer fassung.json, sonst {}
func _lies(inhalt: String) -> Dictionary:
	var json := JSON.new()
	if json.parse(inhalt) != OK or not json.data is Dictionary:
		return {}
	var d: Dictionary = json.data
	if d.get("nummer") is float and d.get("godot") is String and d.get("sha256") is String:
		return d
	return {}


# Nummer der gültigen gespeicherten Fassung, sonst 0
func _gespeicherte_nummer() -> int:
	var d := _lies(FileAccess.get_file_as_string(INFO)) if FileAccess.file_exists(INFO) else {}
	if d.is_empty() or int(d.nummer) <= int(ProjectSettings.get_setting("application/config/version")):
		return 0
	if d.godot != _godot() or not FileAccess.file_exists(PCK) or FileAccess.get_sha256(PCK) != d.sha256:
		return 0
	return int(d.nummer)


func _godot() -> String:
	var v := Engine.get_version_info()
	return "%d.%d" % [v.major, v.minor]
