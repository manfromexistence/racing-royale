param([Parameter(Mandatory=$true)][string]$Output)
$env:LIB = (($env:LIB -split ';' | Where-Object { $_ -and (Test-Path -LiteralPath $_) }) -join ';')
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class CaptureWin {
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  public struct RECT { public int L,T,R,B; }
}
"@
Add-Type -AssemblyName System.Drawing
$p = Get-Process multiverse-tauri -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $p) { throw 'multiverse-tauri is not running' }
$r = New-Object CaptureWin+RECT
[CaptureWin]::GetWindowRect($p.MainWindowHandle, [ref]$r) | Out-Null
$w = $r.R - $r.L
$h = $r.B - $r.T
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$hdc = $g.GetHdc()
[CaptureWin]::PrintWindow($p.MainWindowHandle, $hdc, 2) | Out-Null
$g.ReleaseHdc($hdc)
$g.Dispose()
$bmp.Save($Output, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
