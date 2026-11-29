Option Explicit

Dim fso, shell, scriptDir, projectDir, logDir
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
projectDir = fso.GetParentFolderName(fso.GetParentFolderName(scriptDir))
logDir = projectDir & "\logs"

If Not fso.FolderExists(logDir) Then fso.CreateFolder logDir

shell.CurrentDirectory = projectDir
shell.Run "cmd /c npm start > """ & logDir & "\vitrine.log"" 2>&1", 0, False
