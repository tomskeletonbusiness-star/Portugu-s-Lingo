Set WshShell = CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
strAppDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)

Set oShortcut = WshShell.CreateShortcut(strDesktop & "\Portugues Autodidata.lnk")
oShortcut.TargetPath = strAppDir & "\Iniciar.bat"
oShortcut.WorkingDirectory = strAppDir
oShortcut.Description = "Plataforma local para aprender portugues brasileno"
oShortcut.WindowStyle = 7
oShortcut.Save

MsgBox "Acceso directo creado en tu Escritorio: 'Portugues Autodidata'.", vbInformation, "Portugues Autodidata"
