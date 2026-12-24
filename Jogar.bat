@echo off
rem Volante de Ouro: dois cliques aqui abrem o jogo no navegador, com o 3D e os sons.
rem O navegador nao deixa uma pagina aberta direto da pasta ler as texturas e os sons; por isso este
rem atalho liga um servidor so nesta maquina (http://localhost:4338). Nada sai do computador.
rem Para encerrar, feche esta janela.
title Volante de Ouro
cd /d "%~dp0"
powershell -NoProfile -Command ^
 "$raiz = (Get-Location).Path.TrimEnd('\') + '\';" ^
 "$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.svg'='image/svg+xml'; '.webp'='image/webp'; '.avif'='image/avif'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.ico'='image/x-icon'; '.woff2'='font/woff2'; '.woff'='font/woff'; '.mp3'='audio/mpeg' };" ^
 "$s = $null; $url = '';" ^
 "foreach($porta in 4338..4342){ $url = 'http://localhost:' + $porta + '/'; try { $s = New-Object Net.HttpListener; $s.Prefixes.Add($url); $s.Start(); break } catch { $s = $null; $ja = ''; try { $ja = (New-Object Net.WebClient).DownloadString($url) } catch {}; if($ja -match 'Volante de Ouro'){ Write-Host ('  O jogo ja esta aberto em ' + $url); Start-Process $url; Start-Sleep 3; exit } } };" ^
 "if(-not $s){ Write-Host '  Nao consegui ligar o jogo: as portas 4338 a 4342 estao ocupadas.'; Start-Sleep 20; exit };" ^
 "Write-Host ''; Write-Host ('  Volante de Ouro aberto em ' + $url); Write-Host '  Deixe esta janela aberta enquanto joga. Para encerrar, feche-a.'; Start-Process $url;" ^
 "while($s.IsListening){ $c = $s.GetContext(); $r = $c.Response; try { $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/').Replace('/', '\'); if($p -eq '' -or $p.EndsWith('\')){ $p += 'index.html' }; $f = [IO.Path]::GetFullPath($raiz + $p); if($f.StartsWith($raiz) -and [IO.File]::Exists($f)){ $b = [IO.File]::ReadAllBytes($f); $t = $tipos[[IO.Path]::GetExtension($f).ToLower()]; if(-not $t){ $t = 'application/octet-stream' }; $r.ContentType = $t; $r.Headers.Add('Cache-Control', 'no-cache'); $r.ContentLength64 = $b.Length; if($c.Request.HttpMethod -ne 'HEAD'){ $r.OutputStream.Write($b, 0, $b.Length) } } else { $r.StatusCode = 404 } } catch {} finally { try { $r.Close() } catch {} } }"
