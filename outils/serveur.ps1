# LE SERMENT DES CENDRES — petit serveur local (aucune installation, pas besoin d'être administrateur)
# Sert le dossier du jeu sur http://localhost:<port>/ : la manette, le son et les vidéos y marchent comme sur un vrai site.
param([int]$Port = 8765)
$racine = Split-Path -Parent $PSScriptRoot
$types = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json; charset=utf-8'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.png'='image/png';
  '.webp'='image/webp'; '.svg'='image/svg+xml'; '.mp3'='audio/mpeg'; '.wav'='audio/wav'; '.ogg'='audio/ogg';
  '.mp4'='video/mp4'; '.webm'='video/webm'; '.ico'='image/x-icon'; '.txt'='text/plain; charset=utf-8'; '.md'='text/plain; charset=utf-8'
}
$ecoute = $null
for ($p = $Port; $p -lt $Port + 20; $p++) {
  try { $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$p/"); $l.Start(); $ecoute = $l; $Port = $p; break } catch { }
}
if (-not $ecoute) { Write-Host "Impossible d'ouvrir un port local."; Read-Host "Entrée pour fermer"; exit 1 }
Set-Content -Path (Join-Path $env:TEMP 'serment_port.txt') -Value $Port
Write-Host "Le Serment des Cendres : http://localhost:$Port/  (fermez cette fenêtre pour arrêter le jeu)"
# Le jeu envoie un signe de vie toutes les 15 s. Sans nouvelles pendant 3 minutes (fenêtre fermée), on s'arrête.
$dernierSigne = Get-Date
$attente = $null
while ($ecoute.IsListening) {
  if (-not $attente) { $attente = $ecoute.BeginGetContext($null, $null) }
  if (-not $attente.AsyncWaitHandle.WaitOne(1000)) {
    if (((Get-Date) - $dernierSigne).TotalSeconds -gt 180) { break }
    continue
  }
  try { $ctx = $ecoute.EndGetContext($attente) } catch { break } finally { $attente = $null }
  $dernierSigne = Get-Date
  $req = $ctx.Request; $rep = $ctx.Response
  try {
    $chemin = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath.TrimStart('/'))
    if ($chemin -eq '__vie') { $rep.StatusCode = 204; $rep.Close(); continue }
    if ($chemin -eq '__quitter') { $rep.StatusCode = 204; $rep.Close(); break }
    if ($chemin -eq '') { $chemin = 'index.html' }
    $fichier = [System.IO.Path]::GetFullPath((Join-Path $racine $chemin))
    if (-not $fichier.StartsWith($racine) -or -not (Test-Path -LiteralPath $fichier -PathType Leaf)) {
      $rep.StatusCode = 404; $rep.Close(); continue
    }
    $ext = [System.IO.Path]::GetExtension($fichier).ToLower()
    $rep.ContentType = $(if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' })
    $rep.Headers.Add('Accept-Ranges', 'bytes')
    $rep.Headers.Add('Cache-Control', 'no-cache')
    $fs = [System.IO.File]::OpenRead($fichier)
    try {
      $taille = $fs.Length; $debut = 0; $fin = $taille - 1
      $plage = $req.Headers['Range']
      if ($plage -and $plage -match 'bytes=(\d*)-(\d*)') {
        if ($matches[1] -ne '') { $debut = [int64]$matches[1] }
        if ($matches[2] -ne '') { $fin = [Math]::Min([int64]$matches[2], $taille - 1) }
        elseif ($matches[1] -eq '') { $debut = [Math]::Max(0, $taille - [int64]$matches[2]) }
        $rep.StatusCode = 206
        $rep.Headers.Add('Content-Range', "bytes $debut-$fin/$taille")
      }
      $n = $fin - $debut + 1
      $rep.ContentLength64 = $n
      if ($req.HttpMethod -ne 'HEAD') {
        $fs.Seek($debut, 'Begin') | Out-Null
        $tampon = New-Object byte[] 65536
        while ($n -gt 0) {
          $lu = $fs.Read($tampon, 0, [Math]::Min($tampon.Length, $n))
          if ($lu -le 0) { break }
          $rep.OutputStream.Write($tampon, 0, $lu); $n -= $lu
        }
      }
    } finally { $fs.Close() }
  } catch { } finally { try { $rep.Close() } catch { } }
}

try { $ecoute.Stop(); $ecoute.Close() } catch { }
Remove-Item -Path (Join-Path $env:TEMP 'serment_port.txt') -ErrorAction SilentlyContinue
exit 0
