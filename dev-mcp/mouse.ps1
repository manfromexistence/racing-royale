param(
  [Parameter(Mandatory=$true)][int]$StartX,
  [Parameter(Mandatory=$true)][int]$StartY,
  [Parameter(Mandatory=$true)][int]$EndX,
  [Parameter(Mandatory=$true)][int]$EndY,
  [Parameter(Mandatory=$true)][int]$ViewportWidth,
  [Parameter(Mandatory=$true)][int]$ViewportHeight
)
$env:LIB = (($env:LIB -split ';' | Where-Object { $_ -and (Test-Path -LiteralPath $_) }) -join ';')
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class DragMouse2 {
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint dx, uint dy, uint d, int e);
  public struct POINT { public int X; public int Y; }
  public struct RECT { public int L, T, R, B; }
}
"@
# Match WebView2's per-monitor coordinates instead of PowerShell's virtualized view.
[DragMouse2]::SetProcessDpiAwarenessContext([IntPtr](-4)) | Out-Null
$proc = Get-Process multiverse-tauri -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $proc) { throw 'multiverse-tauri is not running' }
$origin = New-Object DragMouse2+POINT
if (-not [DragMouse2]::ClientToScreen($proc.MainWindowHandle, [ref]$origin)) { throw 'ClientToScreen failed' }
$client = New-Object DragMouse2+RECT
if (-not [DragMouse2]::GetClientRect($proc.MainWindowHandle, [ref]$client)) { throw 'GetClientRect failed' }
$scaleX = ($client.R - $client.L) / $ViewportWidth
$scaleY = ($client.B - $client.T) / $ViewportHeight
if ($scaleX -le 0 -or $scaleY -le 0) { throw 'invalid viewport' }
$StartX = [int]($origin.X + $StartX * $scaleX)
$StartY = [int]($origin.Y + $StartY * $scaleY)
$EndX = [int]($origin.X + $EndX * $scaleX)
$EndY = [int]($origin.Y + $EndY * $scaleY)
[DragMouse2]::SetWindowPos($proc.MainWindowHandle, [IntPtr](-1), 0, 0, 0, 0, 0x0043) | Out-Null
[DragMouse2]::SetForegroundWindow($proc.MainWindowHandle) | Out-Null
Start-Sleep -Milliseconds 500
try {
  [DragMouse2]::SetCursorPos($StartX, $StartY) | Out-Null
  Start-Sleep -Milliseconds 150
  [DragMouse2]::mouse_event(0x0002, 0, 0, 0, 0)
  $steps = 24
  for ($i = 1; $i -le $steps; $i++) {
    $x = [int]($StartX + ($EndX - $StartX) * $i / $steps)
    $y = [int]($StartY + ($EndY - $StartY) * $i / $steps)
    [DragMouse2]::SetCursorPos($x, $y) | Out-Null
    Start-Sleep -Milliseconds 35
  }
} finally {
  [DragMouse2]::mouse_event(0x0004, 0, 0, 0, 0)
  [DragMouse2]::SetWindowPos($proc.MainWindowHandle, [IntPtr](-2), 0, 0, 0, 0, 0x0043) | Out-Null
}
