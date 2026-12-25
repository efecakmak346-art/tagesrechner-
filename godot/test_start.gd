# Selbsttest der Aktualisierung (nur Linux, braucht python3):
#   TESTORDNER=<leerer ordner> godot --headless --path godot -s test_start.gd
# Baut eine eingebaute (1) und eine neue (2) Fassung, deren haupt.gd sich per print meldet,
# und startet die eingebaute gegen einen lokalen Server. user:// liegt im Testordner.
extends SceneTree

const PORT := "8765"
var ordner := OS.get_environment("TESTORDNER")
var ok := true


func _initialize() -> void:
	if ordner.is_empty():
		ordner = OS.get_temp_dir().path_join("ninja-starttest")
	var web := ordner.path_join("web")
	var daten := ordner.path_join("daten")
	DirAccess.make_dir_recursive_absolute(web)
	OS.set_environment("XDG_DATA_HOME", daten)
	var alt := _baue(1, "EINGEBAUT")
	var neu := _baue(2, "NEUE-FASSUNG")
	DirAccess.copy_absolute(neu, web.path_join("spiel-2.pck"))
	var user := daten.path_join("godot/app_userdata/Ninja-Spiel")
	DirAccess.make_dir_recursive_absolute(user)
	for f in ["spiel.pck", "fassung.json", "neu.pck"]:
		DirAccess.remove_absolute(user.path_join(f))
	var v := Engine.get_version_info()
	var info := {"nummer": 2, "godot": "%d.%d" % [v.major, v.minor], "datei": "spiel-2.pck", "sha256": FileAccess.get_sha256(neu)}
	var server := OS.create_process("python3", ["-m", "http.server", PORT, "--bind", "127.0.0.1", "--directory", web])
	OS.delay_msec(1000)

	_fall("kaputtes JSON", web, "{kaputt", alt, "EINGEBAUT")
	_fall("falsche Typen", web, '{"nummer": "2", "godot": 4, "sha256": 1}', alt, "EINGEBAUT")
	_fall("falsche Prüfsumme", web, JSON.stringify(info.merged({"sha256": "00"}, true)), alt, "EINGEBAUT")
	_fall("böser Dateiname", web, JSON.stringify(info.merged({"datei": "../spiel-2.pck"}, true)), alt, "EINGEBAUT")
	_fall("404", web, JSON.stringify(info.merged({"datei": "spiel-9.pck"}, true)), alt, "EINGEBAUT")
	_fall("anderes Godot", web, JSON.stringify(info.merged({"godot": "3.0"}, true)), alt, "EINGEBAUT")
	ok = ok and not FileAccess.file_exists(user.path_join("spiel.pck"))
	_fall("neue Fassung", web, JSON.stringify(info), alt, "NEUE-FASSUNG")
	OS.kill(server)
	_fall("ohne Server, gespeichert", web, "", alt, "NEUE-FASSUNG")
	FileAccess.open(user.path_join("spiel.pck"), FileAccess.WRITE).store_string("Müll")
	_fall("ohne Server, gespeicherte Datei defekt", web, "", alt, "EINGEBAUT")
	print("PASS" if ok else "FAIL")
	quit(0 if ok else 1)


# Kopie des Projekts mit Fassungsnummer und Meldung exportieren
func _baue(nummer: int, meldung: String) -> String:
	var kopie := ordner.path_join("projekt%d" % nummer)
	DirAccess.make_dir_recursive_absolute(kopie.path_join("grafik"))
	for unter in ["", "grafik"]:
		for f in DirAccess.get_files_at("res://".path_join(unter)):
			DirAccess.copy_absolute("res://".path_join(unter).path_join(f), kopie.path_join(unter).path_join(f))
	var p := FileAccess.get_file_as_string("res://project.godot")
	var muster := RegEx.create_from_string('config/version="[0-9]+"')
	FileAccess.open(kopie.path_join("project.godot"), FileAccess.WRITE).store_string(muster.sub(p, 'config/version="%d"' % nummer))
	var haupt := FileAccess.get_file_as_string("res://haupt.gd") + '\n\nfunc _init() -> void:\n\tprint("%s")\n' % meldung
	FileAccess.open(kopie.path_join("haupt.gd"), FileAccess.WRITE).store_string(haupt)
	var pck := ordner.path_join("fassung%d.pck" % nummer)
	DirAccess.remove_absolute(pck)
	for args in [["--import"], ["--export-pack", "Windows", pck]]:
		OS.execute(OS.get_executable_path(), ["--headless", "--path", kopie] + args)
	ok = ok and FileAccess.file_exists(pck)
	return pck


func _fall(name: String, web: String, json: String, pck: String, erwartet: String) -> void:
	FileAccess.open(web.path_join("fassung.json"), FileAccess.WRITE).store_string(json)
	var aus: Array = []
	var code := OS.execute(OS.get_executable_path(), ["--headless", "--main-pack", pck, "--max-fps", "30",
		"--quit-after", "240", "--", "--quelle=http://127.0.0.1:%s/" % PORT], aus, true)
	var gut: bool = code == 0 and aus[0].contains(erwartet) and not aus[0].contains("SCRIPT ERROR")
	ok = ok and gut
	print("%s  %s -> %s" % ["ok  " if gut else "FEHL", name, erwartet])
	if not gut:
		print(aus[0])
