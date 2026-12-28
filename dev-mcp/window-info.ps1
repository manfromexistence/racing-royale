param([switch]$Release)
$env:LIB = (($env:LIB -split ';' | Where-Object { $_ -and (Test-Path -LiteralPath $_) }) -join ';')
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WindowInfo {
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  public struct POINT { public int X; public int Y; }
  public struct RECT { public int L, T, R, B; }
}
"@
[WindowInfo]::SetProcessDpiAwarenessContext([IntPtr](-4)) | Out-Null
$procs = @(Get-Process multiverse-tauri -ErrorAction SilentlyContinue)
if ($procs.Count -ne 1) { throw "expected one multiverse-tauri process, found $($procs.Count)" }
$proc = $procs[0]
$hwnd = $proc.MainWindowHandle
if (-not [WindowInfo]::IsWindowVisible($hwnd) -or [WindowInfo]::IsIconic($hwnd)) { throw 'Multiverse window is hidden or minimized' }
$client = New-Object WindowInfo+RECT
$origin = New-Object WindowInfo+POINT
if (-not [WindowInfo]::GetClientRect($hwnd, [ref]$client)) { throw 'GetClientRect failed' }
if (-not [WindowInfo]::ClientToScreen($hwnd, [ref]$origin)) { throw 'ClientToScreen failed' }
if ($Release) {
  [WindowInfo]::SetWindowPos($hwnd, [IntPtr](-2), 0, 0, 0, 0, 0x0043) | Out-Null
} else {
  [WindowInfo]::SetWindowPos($hwnd, [IntPtr](-1), 0, 0, 0, 0, 0x0043) | Out-Null
  [WindowInfo]::SetForegroundWindow($hwnd) | Out-Null
  Start-Sleep -Milliseconds 350
}
[pscustomobject]@{
  pid = $proc.Id
  hwnd = $hwnd.ToInt64()
  x = $origin.X
  y = $origin.Y
  width = $client.R - $client.L
  height = $client.B - $client.T
} | ConvertTo-Json -Compress
